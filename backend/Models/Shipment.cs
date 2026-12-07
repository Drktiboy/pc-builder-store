namespace PCBuilder.API.Models;

public class Shipment
{
    public int Id { get; set; }
    public int OrderId { get; set; }
    public Order? Order { get; set; }
    public string CarrierName { get; set; } = "Estafeta Express";
    public string TrackingNumber { get; set; } = string.Empty;
    public string CurrentStatus { get; set; } = "Pedido Confirmado";
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}