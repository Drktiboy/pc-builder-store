using Microsoft.EntityFrameworkCore;
using PCBuilder.API.Data;
using PCBuilder.API.DTOs;
using PCBuilder.API.Models;

namespace PCBuilder.API.Services;

public interface ICouponService
{
    Task<List<CouponDto>> GetAllCouponsAsync();
    Task<CouponDto?> GetCouponByCodeAsync(string code);
    Task<CouponDto> CreateCouponAsync(CreateCouponDto dto);
    Task<CouponDto?> UpdateCouponAsync(int id, UpdateCouponDto dto);
    Task<bool> DeleteCouponAsync(int id);
    Task<CouponDto?> ValidateCouponAsync(string code);
}

public class CouponService : ICouponService
{
    private readonly AppDbContext _context;

    public CouponService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<List<CouponDto>> GetAllCouponsAsync()
    {
        var coupons = await _context.Coupons.OrderByDescending(c => c.Id).ToListAsync();
        return coupons.Select(MapToDto).ToList();
    }

    public async Task<CouponDto?> GetCouponByCodeAsync(string code)
    {
        var coupon = await _context.Coupons
            .FirstOrDefaultAsync(c => c.Code == code);
        return coupon != null ? MapToDto(coupon) : null;
    }

    public async Task<CouponDto> CreateCouponAsync(CreateCouponDto dto)
    {
        if (await _context.Coupons.AnyAsync(c => c.Code == dto.Code))
        {
            throw new InvalidOperationException("El código de cupón ya existe");
        }

        var coupon = new Coupon
        {
            Code = dto.Code,
            DiscountPercent = dto.DiscountPercent,
            MaxUses = dto.MaxUses,
            CurrentUses = 0,
            ExpiresAt = dto.ExpiresAt,
            IsActive = dto.IsActive
        };

        _context.Coupons.Add(coupon);
        await _context.SaveChangesAsync();

        return MapToDto(coupon);
    }

    public async Task<CouponDto?> UpdateCouponAsync(int id, UpdateCouponDto dto)
    {
        var coupon = await _context.Coupons.FindAsync(id);
        if (coupon == null) return null;

        if (await _context.Coupons.AnyAsync(c => c.Code == dto.Code && c.Id != id))
        {
            throw new InvalidOperationException("El código de cupón ya existe");
        }

        coupon.Code = dto.Code;
        coupon.DiscountPercent = dto.DiscountPercent;
        coupon.MaxUses = dto.MaxUses;
        coupon.ExpiresAt = dto.ExpiresAt;
        coupon.IsActive = dto.IsActive;

        await _context.SaveChangesAsync();

        return MapToDto(coupon);
    }

    public async Task<bool> DeleteCouponAsync(int id)
    {
        var coupon = await _context.Coupons.FindAsync(id);
        if (coupon == null) return false;

        _context.Coupons.Remove(coupon);
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<CouponDto?> ValidateCouponAsync(string code)
    {
        var coupon = await _context.Coupons
            .FirstOrDefaultAsync(c => c.Code == code);

        if (coupon == null) return null;

        var dto = MapToDto(coupon);
        // The IsValid property in DTO checks expiration and usage
        return dto;
    }

    private CouponDto MapToDto(Coupon coupon)
    {
        return new CouponDto
        {
            Id = coupon.Id,
            Code = coupon.Code,
            DiscountPercent = coupon.DiscountPercent,
            MaxUses = coupon.MaxUses,
            CurrentUses = coupon.CurrentUses,
            ExpiresAt = coupon.ExpiresAt,
            IsActive = coupon.IsActive
        };
    }
}