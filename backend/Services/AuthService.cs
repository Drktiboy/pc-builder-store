using BCrypt.Net;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using PCBuilder.API.Data;
using PCBuilder.API.DTOs;
using PCBuilder.API.Models;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace PCBuilder.API.Services;

public interface IAuthService
{
    Task<AuthResponseDto> RegisterAsync(RegisterDto dto);
    Task<AuthResponseDto> LoginAsync(LoginDto dto);
    Task<AuthResponseDto> Verify2faAsync(Verify2faDto dto);
}

public class AuthService : IAuthService
{
    private readonly AppDbContext _context;
    private readonly IConfiguration _configuration;

    public AuthService(AppDbContext context, IConfiguration configuration)
    {
        _context = context;
        _configuration = configuration;
    }

    public async Task<AuthResponseDto> RegisterAsync(RegisterDto dto)
    {
        // Check if email exists
        if (await _context.Users.AnyAsync(u => u.Email == dto.Email))
        {
            throw new InvalidOperationException("El email ya está registrado");
        }

        var user = new User
        {
            FullName = dto.FullName,
            Email = dto.Email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
            Role = "cliente", // Force to cliente
            WalletBalance = 25000.00m,
            CreatedAt = DateTime.UtcNow
        };

        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        // Audit log
        await LogAuditAsync(user.Id, "REGISTER", "User", $"Usuario registrado: {user.Email}");

        return GenerateTokenResponse(user);
    }

    public async Task<AuthResponseDto> LoginAsync(LoginDto dto)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == dto.Email);
        if (user == null || !BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
        {
            throw new UnauthorizedAccessException("Credenciales inválidas");
        }

        // If admin, require 2FA
        if (user.Role == "admin")
        {
            var code = new Random().Next(100000, 999999).ToString();
            user.TwoFactorCode = code;
            user.TwoFactorExpiry = DateTime.UtcNow.AddMinutes(5);
            await _context.SaveChangesAsync();

            Console.WriteLine($"[2FA CODE for {user.Email}]: {code}"); // For testing

            return new AuthResponseDto
            {
                Requires2FA = true,
                Email = user.Email,
                DevCodeHint = code
            };
        }

        await LogAuditAsync(user.Id, "LOGIN", "User", $"Inicio de sesión: {user.Email}");

        return GenerateTokenResponse(user);
    }

    public async Task<AuthResponseDto> Verify2faAsync(Verify2faDto dto)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == dto.Email);
        if (user == null)
        {
            throw new UnauthorizedAccessException("Usuario no encontrado");
        }

        if (user.TwoFactorCode != dto.Code || user.TwoFactorExpiry == null || user.TwoFactorExpiry < DateTime.UtcNow)
        {
            throw new UnauthorizedAccessException("Código 2FA inválido o expirado");
        }

        // Clear 2FA
        user.TwoFactorCode = null;
        user.TwoFactorExpiry = null;
        await _context.SaveChangesAsync();

        await LogAuditAsync(user.Id, "LOGIN_2FA", "User", $"Inicio de sesión con 2FA: {user.Email}");

        return GenerateTokenResponse(user);
    }

    private AuthResponseDto GenerateTokenResponse(User user)
    {
        var token = GenerateJwtToken(user);
        return new AuthResponseDto
        {
            Token = token,
            Role = user.Role,
            FullName = user.FullName,
            Email = user.Email,
            WalletBalance = user.WalletBalance
        };
    }

    private string GenerateJwtToken(User user)
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["Jwt:Key"] ?? "PCBuilderSecretKey2026SuperSecureLongKey123!"));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Name, user.FullName),
            new Claim("role", user.Role)
        };

        var token = new JwtSecurityToken(
            issuer: _configuration["Jwt:Issuer"] ?? "PCBuilder",
            audience: _configuration["Jwt:Audience"] ?? "PCBuilderUsers",
            claims: claims,
            expires: DateTime.UtcNow.AddHours(24),
            signingCredentials: creds
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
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