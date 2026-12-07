using Microsoft.EntityFrameworkCore;
using PCBuilder.API.Data;
using PCBuilder.API.DTOs;
using PCBuilder.API.Models;

namespace PCBuilder.API.Services;

public interface IAdminService
{
    Task<AdminMetricsDto> GetMetricsAsync();
    Task<List<OrderDto>> GetAllOrdersAsync();
    Task<OrderDto?> UpdateOrderStatusAsync(int orderId, UpdateOrderStatusDto dto);
}

public class AdminService : IAdminService
{
    private readonly AppDbContext _context;

    public AdminService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<AdminMetricsDto> GetMetricsAsync()
    {
        var metrics = new AdminMetricsDto();

        // 1. Conversion Rate = Orders / Unique Users with Cart
        var totalOrders = await _context.Orders.CountAsync();
        var usersWithCart = await _context.CartItems
            .Select(ci => ci.UserId)
            .Distinct()
            .CountAsync();

        metrics.ConversionRate = usersWithCart > 0
            ? Math.Round((decimal)totalOrders / usersWithCart * 100, 2)
            : 0;

        // 2. Cart Abandonment Rate = (Carts created - Orders) / Carts created
        var cartsCreated = await _context.CartItems
            .GroupBy(ci => ci.UserId)
            .CountAsync();

        metrics.CartAbandonmentRate = cartsCreated > 0
            ? Math.Round((decimal)(cartsCreated - totalOrders) / cartsCreated * 100, 2)
            : 0;

        // 3. Average Delivery Days (only delivered shipments)
        var deliveredShipments = await _context.Shipments
            .Where(s => s.CurrentStatus == "Entregado")
            .Include(s => s.Order)
            .ToListAsync();

        if (deliveredShipments.Any())
        {
            var totalDays = deliveredShipments.Sum(s =>
                (s.UpdatedAt - s.Order.CreatedAt).TotalDays);
            metrics.AverageDeliveryDays = Math.Round(totalDays / deliveredShipments.Count, 1);
        }

        // 4. Recent Audit Logs
        var auditLogs = await _context.AuditLogs
            .Include(al => al.User)
            .OrderByDescending(al => al.CreatedAt)
            .Take(50)
            .ToListAsync();

        metrics.RecentAuditLogs = auditLogs.Select(al => new AuditLogDto
        {
            Id = al.Id,
            UserEmail = al.User?.Email,
            Action = al.Action,
            EntityName = al.EntityName,
            Details = al.Details,
            CreatedAt = al.CreatedAt
        }).ToList();

        return metrics;
    }

    public async Task<List<OrderDto>> GetAllOrdersAsync()
    {
        var orders = await _context.Orders
            .Include(o => o.User)
            .Include(o => o.Coupon)
            .Include(o => o.Details)
                .ThenInclude(d => d.Product)
            .Include(o => o.Shipment)
            .OrderByDescending(o => o.CreatedAt)
            .ToListAsync();

        return orders.Select(o => new OrderDto
        {
            Id = o.Id,
            OrderFolio = o.OrderFolio,
            Subtotal = o.Subtotal,
            DiscountAmount = o.DiscountAmount,
            TotalAmount = o.TotalAmount,
            ShippingAddress = o.ShippingAddress,
            CreatedAt = o.CreatedAt,
            CouponCode = o.Coupon?.Code,
            Details = o.Details.Select(d => new OrderDetailDto
            {
                Id = d.Id,
                ProductId = d.ProductId,
                ProductName = d.Product?.Name ?? "",
                ProductImageUrl = d.Product?.ImageUrl ?? "",
                Quantity = d.Quantity,
                HistoricalPrice = d.HistoricalPrice
            }).ToList(),
            Shipment = o.Shipment != null ? new ShipmentDto
            {
                Id = o.Shipment.Id,
                CarrierName = o.Shipment.CarrierName,
                TrackingNumber = o.Shipment.TrackingNumber,
                CurrentStatus = o.Shipment.CurrentStatus,
                UpdatedAt = o.Shipment.UpdatedAt
            } : null
        }).ToList();
    }

    public async Task<OrderDto?> UpdateOrderStatusAsync(int orderId, UpdateOrderStatusDto dto)
    {
        var order = await _context.Orders
            .Include(o => o.User)
            .Include(o => o.Coupon)
            .Include(o => o.Details)
                .ThenInclude(d => d.Product)
            .Include(o => o.Shipment)
            .FirstOrDefaultAsync(o => o.Id == orderId);

        if (order == null || order.Shipment == null)
        {
            return null;
        }

        var validStatuses = new[] { "Preparando", "Enviado", "En ruta", "Entregado", "Cancelado" };
        if (!validStatuses.Contains(dto.Status))
        {
            throw new InvalidOperationException("Estado inválido");
        }

        order.Shipment.CurrentStatus = dto.Status;
        order.Shipment.UpdatedAt = DateTime.UtcNow;

        if (!string.IsNullOrWhiteSpace(dto.CarrierName))
        {
            order.Shipment.CarrierName = dto.CarrierName;
        }
        if (!string.IsNullOrWhiteSpace(dto.TrackingNumber))
        {
            order.Shipment.TrackingNumber = dto.TrackingNumber;
        }

        await _context.SaveChangesAsync();

        // Audit log
        var audit = new AuditLog
        {
            UserId = null,
            Action = "UPDATE_SHIPMENT_STATUS",
            EntityName = "Shipment",
            Details = $"Pedido {order.OrderFolio} actualizado a estado: {dto.Status}",
            CreatedAt = DateTime.UtcNow
        };
        _context.AuditLogs.Add(audit);
        await _context.SaveChangesAsync();

        return new OrderDto
        {
            Id = order.Id,
            OrderFolio = order.OrderFolio,
            Subtotal = order.Subtotal,
            DiscountAmount = order.DiscountAmount,
            TotalAmount = order.TotalAmount,
            ShippingAddress = order.ShippingAddress,
            CreatedAt = order.CreatedAt,
            CouponCode = order.Coupon?.Code,
            Details = order.Details.Select(d => new OrderDetailDto
            {
                Id = d.Id,
                ProductId = d.ProductId,
                ProductName = d.Product?.Name ?? "",
                ProductImageUrl = d.Product?.ImageUrl ?? "",
                Quantity = d.Quantity,
                HistoricalPrice = d.HistoricalPrice
            }).ToList(),
            Shipment = order.Shipment != null ? new ShipmentDto
            {
                Id = order.Shipment.Id,
                CarrierName = order.Shipment.CarrierName,
                TrackingNumber = order.Shipment.TrackingNumber,
                CurrentStatus = order.Shipment.CurrentStatus,
                UpdatedAt = order.Shipment.UpdatedAt
            } : null
        };
    }
}