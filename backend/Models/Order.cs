namespace PCBuilder.API.Models;

public class Order
{
    public int Id { get; set; }
    public string OrderFolio { get; set; } = string.Empty;
    public int UserId { get; set; }
    public User? User { get; set; }
    public int? CouponId { get; set; }
    public Coupon? Coupon { get; set; }
    public decimal Subtotal { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal TotalAmount { get; set; }
    public string ShippingAddress { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public List<OrderDetail> Details { get; set; } = new();
    public Shipment? Shipment { get; set; }
}