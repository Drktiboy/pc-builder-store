namespace PCBuilder.API.DTOs;

public class CouponDto
{
    public int Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public int DiscountPercent { get; set; }
    public int MaxUses { get; set; }
    public int CurrentUses { get; set; }
    public DateTime ExpiresAt { get; set; }
    public bool IsActive { get; set; }
    public bool IsExpired => DateTime.UtcNow > ExpiresAt;
    public bool IsMaxedOut => CurrentUses >= MaxUses;
    public bool IsValid => IsActive && !IsExpired && !IsMaxedOut;
}

public class CreateCouponDto
{
    public string Code { get; set; } = string.Empty;
    public int DiscountPercent { get; set; }
    public int MaxUses { get; set; }
    public DateTime ExpiresAt { get; set; }
    public bool IsActive { get; set; } = true;
}

public class UpdateCouponDto
{
    public string Code { get; set; } = string.Empty;
    public int DiscountPercent { get; set; }
    public int MaxUses { get; set; }
    public DateTime ExpiresAt { get; set; }
    public bool IsActive { get; set; }
}