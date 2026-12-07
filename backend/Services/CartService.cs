using Microsoft.EntityFrameworkCore;
using PCBuilder.API.Data;
using PCBuilder.API.DTOs;
using PCBuilder.API.Models;

namespace PCBuilder.API.Services;

public interface ICartService
{
    Task<List<CartItemDto>> GetCartAsync(int userId);
    Task<CartItemDto> AddToCartAsync(int userId, AddToCartDto dto);
    Task<CartItemDto?> UpdateCartItemAsync(int userId, int cartItemId, UpdateCartItemDto dto);
    Task<bool> RemoveFromCartAsync(int userId, int cartItemId);
    Task ClearCartAsync(int userId);
}

public class CartService : ICartService
{
    private readonly AppDbContext _context;

    public CartService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<List<CartItemDto>> GetCartAsync(int userId)
    {
        var items = await _context.CartItems
            .Where(ci => ci.UserId == userId)
            .Include(ci => ci.Product)
            .ThenInclude(p => p!.Category)
            .ToListAsync();

        return items.Select(MapToDto).ToList();
    }

    public async Task<CartItemDto> AddToCartAsync(int userId, AddToCartDto dto)
    {
        var product = await _context.Products.FindAsync(dto.ProductId);
        if (product == null || !product.IsActive)
        {
            throw new InvalidOperationException("Producto no encontrado o no disponible");
        }

        if (product.Stock < dto.Quantity)
        {
            throw new InvalidOperationException("Stock insuficiente");
        }

        var existingItem = await _context.CartItems
            .FirstOrDefaultAsync(ci => ci.UserId == userId && ci.ProductId == dto.ProductId);

        CartItem cartItem;
        if (existingItem != null)
        {
            existingItem.Quantity += dto.Quantity;
            existingItem.UpdatedAt = DateTime.UtcNow;
            cartItem = existingItem;
        }
        else
        {
            cartItem = new CartItem
            {
                UserId = userId,
                ProductId = dto.ProductId,
                Quantity = dto.Quantity,
                UpdatedAt = DateTime.UtcNow
            };
            _context.CartItems.Add(cartItem);
        }

        await _context.SaveChangesAsync();

        // Reload with product
        await _context.Entry(cartItem).Reference(ci => ci.Product).LoadAsync();
        if (cartItem.Product != null)
        {
            await _context.Entry(cartItem.Product).Reference(p => p.Category).LoadAsync();
        }

        return MapToDto(cartItem);
    }

    public async Task<CartItemDto?> UpdateCartItemAsync(int userId, int cartItemId, UpdateCartItemDto dto)
    {
        var cartItem = await _context.CartItems
            .Include(ci => ci.Product)
            .ThenInclude(p => p!.Category)
            .FirstOrDefaultAsync(ci => ci.Id == cartItemId && ci.UserId == userId);

        if (cartItem == null) return null;

        if (cartItem.Product != null && cartItem.Product.Stock < dto.Quantity)
        {
            throw new InvalidOperationException("Stock insuficiente");
        }

        cartItem.Quantity = dto.Quantity;
        cartItem.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return MapToDto(cartItem);
    }

    public async Task<bool> RemoveFromCartAsync(int userId, int cartItemId)
    {
        var cartItem = await _context.CartItems
            .FirstOrDefaultAsync(ci => ci.Id == cartItemId && ci.UserId == userId);

        if (cartItem == null) return false;

        _context.CartItems.Remove(cartItem);
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task ClearCartAsync(int userId)
    {
        var items = await _context.CartItems.Where(ci => ci.UserId == userId).ToListAsync();
        _context.CartItems.RemoveRange(items);
        await _context.SaveChangesAsync();
    }

    private CartItemDto MapToDto(CartItem item)
    {
        return new CartItemDto
        {
            Id = item.Id,
            ProductId = item.ProductId,
            ProductName = item.Product?.Name ?? "Producto eliminado",
            ProductImageUrl = item.Product?.ImageUrl ?? string.Empty,
            ProductPrice = item.Product?.Price ?? 0,
            Quantity = item.Quantity,
            SocketType = item.Product?.SocketType,
            RamType = item.Product?.RamType,
            WattageDraw = item.Product?.WattageDraw ?? 0,
            WattageProvided = item.Product?.WattageProvided ?? 0
        };
    }
}