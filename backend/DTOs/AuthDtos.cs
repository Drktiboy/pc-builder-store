namespace PCBuilder.API.DTOs;

public class RegisterDto
{
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string? Role { get; set; } // Ignored, forced to "cliente"
}

public class LoginDto
{
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}

public class Verify2faDto
{
    public string Email { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
}

public class AuthResponseDto
{
    public string? Token { get; set; }
    public bool Requires2FA { get; set; }
    public string? Email { get; set; }
    public string? DevCodeHint { get; set; }
    public string? Role { get; set; }
    public string? FullName { get; set; }
    public decimal WalletBalance { get; set; }
}