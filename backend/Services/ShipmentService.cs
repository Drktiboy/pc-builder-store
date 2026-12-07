using Microsoft.EntityFrameworkCore;
using PCBuilder.API.Data;
using PCBuilder.API.DTOs;
using PCBuilder.API.Models;

namespace PCBuilder.API.Services;

public interface IShipmentService
{
    Task<List<ShipmentDto>> GetAllShipmentsAsync();
    Task<ShipmentDto?> UpdateShipmentStatusAsync(int id, UpdateShipmentStatusDto dto);
}

public class ShipmentService : IShipmentService
{
    private readonly AppDbContext _context;

    public ShipmentService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<List<ShipmentDto>> GetAllShipmentsAsync()
    {
        var shipments = await _context.Shipments
            .Include(s => s.Order)
            .ThenInclude(o => o.User)
            .OrderByDescending(s => s.UpdatedAt)
            .ToListAsync();

        return shipments.Select(MapToDto).ToList();
    }

    public async Task<ShipmentDto?> UpdateShipmentStatusAsync(int id, UpdateShipmentStatusDto dto)
    {
        var validStatuses = new[] { "Pedido Confirmado", "Preparación", "Empaque", "Enviado", "Entregado" };
        if (!validStatuses.Contains(dto.CurrentStatus))
        {
            throw new InvalidOperationException("Estado inválido");
        }

        var shipment = await _context.Shipments.FindAsync(id);
        if (shipment == null) return null;

        shipment.CurrentStatus = dto.CurrentStatus;
        shipment.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        // Reload with order and user
        await _context.Entry(shipment).Reference(s => s.Order).LoadAsync();
        if (shipment.Order != null)
        {
            await _context.Entry(shipment.Order).Reference(o => o.User).LoadAsync();
        }

        return MapToDto(shipment);
    }

    private ShipmentDto MapToDto(Shipment shipment)
    {
        return new ShipmentDto
        {
            Id = shipment.Id,
            CarrierName = shipment.CarrierName,
            TrackingNumber = shipment.TrackingNumber,
            CurrentStatus = shipment.CurrentStatus,
            UpdatedAt = shipment.UpdatedAt
        };
    }
}