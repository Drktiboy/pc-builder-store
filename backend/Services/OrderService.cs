using Microsoft.EntityFrameworkCore;
using PCBuilder.API.Data;
using PCBuilder.API.DTOs;
using PCBuilder.API.Models;

namespace PCBuilder.API.Services;

public interface IOrderService
{
    Task<OrderDto> CheckoutAsync(int userId, CheckoutDto dto);
    Task<List<OrderDto>> GetMyOrdersAsync(int userId);
}

public class OrderService : IOrderService
{
    private readonly AppDbContext _context;
    private readonly IBuildCheckService _buildCheckService;

    public OrderService(AppDbContext context, IBuildCheckService buildCheckService)
    {
        _context = context;
        _buildCheckService = buildCheckService;
    }

    public async Task<OrderDto> CheckoutAsync(int userId, CheckoutDto dto)
    {
        using var transaction = await _context.Database.BeginTransactionAsync();

        try
        {
            // 1. Revalidate build compatibility
            var validation = await _buildCheckService.ValidateCartAsync(userId);
            if (!validation.IsCompatible)
            {
                throw new InvalidOperationException($"Build incompatible: {string.Join("; ", validation.Errors)}");
            }

            // 2. Get cart items with products
            var cartItems = await _context.CartItems
                .Where(ci => ci.UserId == userId)
                .Include(ci => ci.Product)
                .ThenInclude(p => p!.Category)
                .ToListAsync();

            if (!cartItems.Any())
            {
                throw new InvalidOperationException("El carrito está vacío");
            }

            // 3. Verify stock
            foreach (var item in cartItems)
            {
                if (item.Product == null || item.Product.Stock < item.Quantity)
                {
                    throw new InvalidOperationException($"Stock insuficiente para {item.Product?.Name ?? "producto desconocido"}");
                }
            }

            // 4. Calculate subtotal
            decimal subtotal = cartItems.Sum(ci => ci.Product!.Price * ci.Quantity);

            // 5. Apply coupon if provided
            Coupon? coupon = null;
            decimal discountAmount = 0;

            if (!string.IsNullOrEmpty(dto.CouponCode))
            {
                coupon = await _context.Coupons
                    .FirstOrDefaultAsync(c => c.Code == dto.CouponCode && c.IsActive);

                if (coupon == null)
                {
                    throw new InvalidOperationException("Cupón no encontrado");
                }

                if (coupon.ExpiresAt < DateTime.UtcNow)
                {
                    throw new InvalidOperationException("Cupón expirado");
                }

                if (coupon.CurrentUses >= coupon.MaxUses)
                {
                    throw new InvalidOperationException("Cupón agotado");
                }

                discountAmount = subtotal * (coupon.DiscountPercent / 100.0m);
                coupon.CurrentUses++;
            }

            decimal totalAmount = subtotal - discountAmount;

            // 6. Verify wallet balance
            var user = await _context.Users.FindAsync(userId);
            if (user == null)
            {
                throw new InvalidOperationException("Usuario no encontrado");
            }

            if (user.WalletBalance < totalAmount)
            {
                throw new InvalidOperationException($"Saldo insuficiente. Requerido: {totalAmount:C}, Disponible: {user.WalletBalance:C}");
            }

            // 7. Deduct wallet balance and stock
            user.WalletBalance -= totalAmount;

            foreach (var item in cartItems)
            {
                if (item.Product != null)
                {
                    item.Product.Stock -= item.Quantity;
                }
            }

            // 8. Create order
            var orderFolio = GenerateOrderFolio();
            var order = new Order
            {
                OrderFolio = orderFolio,
                UserId = userId,
                CouponId = coupon?.Id,
                Subtotal = subtotal,
                DiscountAmount = discountAmount,
                TotalAmount = totalAmount,
                ShippingAddress = dto.ShippingAddress,
                CreatedAt = DateTime.UtcNow
            };

            _context.Orders.Add(order);
            await _context.SaveChangesAsync(); // Save to get Order.Id

            // 9. Create order details with historical prices
            foreach (var item in cartItems)
            {
                if (item.Product != null)
                {
                    var detail = new OrderDetail
                    {
                        OrderId = order.Id,
                        ProductId = item.ProductId,
                        Quantity = item.Quantity,
                        HistoricalPrice = item.Product.Price
                    };
                    _context.OrderDetails.Add(detail);
                }
            }

            // 10. Create initial shipment
            var trackingNumber = GenerateTrackingNumber();
            var shipment = new Shipment
            {
                OrderId = order.Id,
                CarrierName = "Estafeta Express",
                TrackingNumber = trackingNumber,
                CurrentStatus = "Pedido Confirmado",
                UpdatedAt = DateTime.UtcNow
            };
            _context.Shipments.Add(shipment);

            // 11. Clear cart
            _context.CartItems.RemoveRange(cartItems);

            // 12. Audit log
            await LogAuditAsync(userId, "CHECKOUT", "Order", $"Pedido creado: {orderFolio}, Total: {totalAmount:C}");

            await _context.SaveChangesAsync();
            await transaction.CommitAsync();

            // Return order DTO
            return await GetOrderDtoAsync(order.Id);
        }
        catch
        {
            await transaction.RollbackAsync();
            throw;
        }
    }

    public async Task<List<OrderDto>> GetMyOrdersAsync(int userId)
    {
        var orders = await _context.Orders
            .Where(o => o.UserId == userId)
            .Include(o => o.Details)
            .ThenInclude(d => d.Product)
            .Include(o => o.Coupon)
            .Include(o => o.Shipment)
            .OrderByDescending(o => o.CreatedAt)
            .ToListAsync();

        return orders.Select(MapToOrderDto).ToList();
    }

    private async Task<OrderDto> GetOrderDtoAsync(int orderId)
    {
        var order = await _context.Orders
            .Where(o => o.Id == orderId)
            .Include(o => o.Details)
            .ThenInclude(d => d.Product)
            .Include(o => o.Coupon)
            .Include(o => o.Shipment)
            .FirstAsync();

        return MapToOrderDto(order);
    }

    private OrderDto MapToOrderDto(Order order)
    {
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
                ProductName = d.Product?.Name ?? "Producto eliminado",
                ProductImageUrl = d.Product?.ImageUrl ?? string.Empty,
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

    private string GenerateOrderFolio()
    {
        var year = DateTime.UtcNow.Year;
        var random = new Random().Next(100000, 999999);
        return $"PCB-{year}-{random}";
    }

    private string GenerateTrackingNumber()
    {
        var random = new Random();
        var chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        return "EST" + new string(Enumerable.Repeat(chars, 12).Select(s => s[random.Next(s.Length)]).ToArray());
    }

    private async Task LogAuditAsync(int? userId, string action, string entityName, string details)
    {
        var audit = new AuditLog
        {
            UserId = userId,
            Action = action,
            EntityName = entityName,
            Details = details,
            CreatedAt = DateTime.UtcNow
        };
        _context.AuditLogs.Add(audit);
        await _context.SaveChangesAsync();
    }
}