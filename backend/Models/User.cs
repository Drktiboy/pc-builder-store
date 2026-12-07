namespace PCBuilder.API.Models;

public class User
{
    public int Id { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public decimal WalletBalance { get; set; } = 25000.00m;
    public string Role { get; set; } = "cliente"; // "cliente", "admin", "logistica"
    public string? TwoFactorCode { get; set; }
    public DateTime? TwoFactorExpiry { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}