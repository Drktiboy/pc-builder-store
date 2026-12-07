using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PCBuilder.API.DTOs;
using PCBuilder.API.Services;

namespace PCBuilder.API.Controllers;

[ApiController]
[Route("api/admin")]
[Authorize(Policy = "AdminOnly")]
public class AdminController : ControllerBase
{
    private readonly IProductService _productService;
    private readonly ICouponService _couponService;
    private readonly IAdminService _adminService;

    public AdminController(IProductService productService, ICouponService couponService, IAdminService adminService)
    {
        _productService = productService;
        _couponService = couponService;
        _adminService = adminService;
    }

    // Products CRUD (delegated to ProductService)
    [HttpGet("products")]
    public async Task<ActionResult<List<ProductDto>>> GetAllProducts()
    {
        // Get all including inactive for admin
        var products = await _productService.GetProductsAsync();
        return Ok(products);
    }

    [HttpPost("products")]
    public async Task<ActionResult<ProductDto>> CreateProduct([FromBody] CreateProductDto dto)
    {
        try
        {
            var product = await _productService.CreateProductAsync(dto);
            return CreatedAtAction(nameof(GetAllProducts), new { id = product.Id }, product);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
    }

    [HttpPut("products/{id}")]
    public async Task<ActionResult<ProductDto>> UpdateProduct(int id, [FromBody] UpdateProductDto dto)
    {
        try
        {
            var product = await _productService.UpdateProductAsync(id, dto);
            if (product == null)
            {
                return NotFound(new { error = "Producto no encontrado" });
            }
            return Ok(product);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
    }

    [HttpDelete("products/{id}")]
    public async Task<ActionResult> DeleteProduct(int id)
    {
        var result = await _productService.DeleteProductAsync(id);
        if (!result)
        {
            return NotFound(new { error = "Producto no encontrado" });
        }
        return NoContent();
    }

    // Coupons CRUD
    [HttpGet("coupons")]
    public async Task<ActionResult<List<CouponDto>>> GetCoupons()
    {
        var coupons = await _couponService.GetAllCouponsAsync();
        return Ok(coupons);
    }

    [HttpPost("coupons")]
    public async Task<ActionResult<CouponDto>> CreateCoupon([FromBody] CreateCouponDto dto)
    {
        try
        {
            var coupon = await _couponService.CreateCouponAsync(dto);
            return CreatedAtAction(nameof(GetCoupons), new { id = coupon.Id }, coupon);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
    }

    [HttpPut("coupons/{id}")]
    public async Task<ActionResult<CouponDto>> UpdateCoupon(int id, [FromBody] UpdateCouponDto dto)
    {
        try
        {
            var coupon = await _couponService.UpdateCouponAsync(id, dto);
            if (coupon == null)
            {
                return NotFound(new { error = "Cupón no encontrado" });
            }
            return Ok(coupon);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
    }

    [HttpDelete("coupons/{id}")]
    public async Task<ActionResult> DeleteCoupon(int id)
    {
        var result = await _couponService.DeleteCouponAsync(id);
        if (!result)
        {
            return NotFound(new { error = "Cupón no encontrado" });
        }
        return NoContent();
    }

    // Metrics
    [HttpGet("metrics")]
    public async Task<ActionResult<AdminMetricsDto>> GetMetrics()
    {
        var metrics = await _adminService.GetMetricsAsync();
        return Ok(metrics);
    }

    // Orders (for logistics)
    [HttpGet("orders")]
    public async Task<ActionResult<List<OrderDto>>> GetAllOrders()
    {
        var orders = await _adminService.GetAllOrdersAsync();
        return Ok(orders);
    }
}