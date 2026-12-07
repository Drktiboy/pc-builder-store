using Microsoft.EntityFrameworkCore;
using PCBuilder.API.Data;
using PCBuilder.API.DTOs;
using PCBuilder.API.Models;

namespace PCBuilder.API.Services;

public interface IBuildCheckService
{
    Task<BuildValidationResultDto> ValidateCartAsync(int userId);
}

public class BuildCheckService : IBuildCheckService
{
    private readonly AppDbContext _context;

    public BuildCheckService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<BuildValidationResultDto> ValidateCartAsync(int userId)
    {
        var cartItems = await _context.CartItems
            .Where(ci => ci.UserId == userId)
            .Include(ci => ci.Product)
            .ToListAsync();

        var result = new BuildValidationResultDto();

        if (!cartItems.Any())
        {
            result.IsCompatible = true;
            return result;
        }

        var cpu = cartItems.FirstOrDefault(ci => ci.Product?.Category?.Slug == "procesadores")?.Product;
        var motherboard = cartItems.FirstOrDefault(ci => ci.Product?.Category?.Slug == "tarjetas-madre")?.Product;
        var ram = cartItems.FirstOrDefault(ci => ci.Product?.Category?.Slug == "memoria-ram")?.Product;
        var psu = cartItems.FirstOrDefault(ci => ci.Product?.Category?.Slug == "fuentes-de-poder")?.Product;

        // 1. Check CPU and Motherboard socket compatibility
        if (cpu != null && motherboard != null)
        {
            if (!string.IsNullOrEmpty(cpu.SocketType) && !string.IsNullOrEmpty(motherboard.SocketType))
            {
                if (cpu.SocketType != motherboard.SocketType)
                {
                    result.Errors.Add($"Socket incompatible: CPU usa {cpu.SocketType} pero Motherboard usa {motherboard.SocketType}");
                }
            }
        }

        // 2. Check RAM and Motherboard RAM type compatibility
        if (ram != null && motherboard != null)
        {
            if (!string.IsNullOrEmpty(ram.RamType) && !string.IsNullOrEmpty(motherboard.RamType))
            {
                if (ram.RamType != motherboard.RamType)
                {
                    result.Errors.Add($"Tipo de RAM incompatible: RAM es {ram.RamType} pero Motherboard soporta {motherboard.RamType}");
                }
            }
        }

        // 3. Calculate total power draw
        int totalWatts = 0;
        foreach (var item in cartItems)
        {
            if (item.Product != null)
            {
                totalWatts += item.Product.WattageDraw * item.Quantity;
            }
        }
        result.TotalEstimatedWatts = totalWatts;

        // 4. Check PSU capacity
        if (psu != null)
        {
            if (totalWatts > psu.WattageProvided)
            {
                result.Errors.Add($"Fuente de poder insuficiente: Consumo estimado {totalWatts}W supera los {psu.WattageProvided}W de la PSU");
                result.RecommendedPsuWatts = (int)Math.Ceiling(totalWatts * 1.2); // 20% headroom
            }
            else
            {
                result.RecommendedPsuWatts = psu.WattageProvided;
            }
        }
        else if (totalWatts > 0)
        {
            result.RecommendedPsuWatts = (int)Math.Ceiling(totalWatts * 1.2); // 20% headroom
        }

        result.IsCompatible = result.Errors.Count == 0;
        return result;
    }
}