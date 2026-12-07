namespace PCBuilder.API.DTOs;

public class CheckoutDto
{
    public string ShippingAddress { get; set; } = string.Empty;
    public string? CouponCode { get; set; }
}

public class OrderDetailDto
{
    public int Id { get; set; }
    public int ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public string ProductImageUrl { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public decimal HistoricalPrice { get; set; }
    public decimal Subtotal => HistoricalPrice * Quantity;
}

public class ShipmentDto
{
    public int Id { get; set; }
    public string CarrierName { get; set; } = string.Empty;
    public string TrackingNumber { get; set; } = string.Empty;
    public string CurrentStatus { get; set; } = string.Empty;
    public DateTime UpdatedAt { get; set; }
}

public class OrderDto
{
    public int Id { get; set; }
    public string OrderFolio { get; set; } = string.Empty;
    public decimal Subtotal { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal TotalAmount { get; set; }
    public string ShippingAddress { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public string? CouponCode { get; set; }
    public List<OrderDetailDto> Details { get; set; } = new();
    public ShipmentDto? Shipment { get; set; }
}

public class UpdateShipmentStatusDto
{
    public string CurrentStatus { get; set; } = string.Empty;
}