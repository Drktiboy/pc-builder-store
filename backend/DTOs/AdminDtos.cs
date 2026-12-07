namespace PCBuilder.API.DTOs;

public class AdminMetricsDto
{
    public decimal ConversionRate { get; set; }
    public decimal CartAbandonmentRate { get; set; }
    public double AverageDeliveryDays { get; set; }
    public List<AuditLogDto> RecentAuditLogs { get; set; } = new();
}

public class AuditLogDto
{
    public int Id { get; set; }
    public string? UserEmail { get; set; }
    public string Action { get; set; } = string.Empty;
    public string EntityName { get; set; } = string.Empty;
    public string Details { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}

public class UpdateOrderStatusDto
{
    public string Status { get; set; } = string.Empty;
    public string? CarrierName { get; set; }
    public string? TrackingNumber { get; set; }
}

public class UpdateOrderStatusRequest
{
    public UpdateOrderStatusDto Data { get; set; } = new();
}