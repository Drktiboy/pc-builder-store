using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PCBuilder.API.DTOs;
using PCBuilder.API.Services;
using System.Security.Claims;

namespace PCBuilder.API.Controllers;

[ApiController]
[Route("api/cart")]
[Authorize]
public class CartController : ControllerBase
{
    private readonly ICartService _cartService;
    private readonly IBuildCheckService _buildCheckService;

    public CartController(ICartService cartService, IBuildCheckService buildCheckService)
    {
        _cartService = cartService;
        _buildCheckService = buildCheckService;
    }

    private int GetUserId() => int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

    [HttpGet]
    public async Task<ActionResult<List<CartItemDto>>> GetCart()
    {
        var userId = GetUserId();
        var cart = await _cartService.GetCartAsync(userId);
        return Ok(cart);
    }

    [HttpPost]
    public async Task<ActionResult<CartItemDto>> AddToCart([FromBody] AddToCartDto dto)
    {
        var userId = GetUserId();
        try
        {
            var item = await _cartService.AddToCartAsync(userId, dto);
            return Ok(item);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
    }

    [HttpPut("{cartItemId}")]
    public async Task<ActionResult<CartItemDto>> UpdateCartItem(int cartItemId, [FromBody] UpdateCartItemDto dto)
    {
        var userId = GetUserId();
        try
        {
            var item = await _cartService.UpdateCartItemAsync(userId, cartItemId, dto);
            if (item == null)
            {
                return NotFound(new { error = "Item no encontrado en el carrito" });
            }
            return Ok(item);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
    }

    [HttpDelete("{cartItemId}")]
    public async Task<ActionResult> RemoveFromCart(int cartItemId)
    {
        var userId = GetUserId();
        var result = await _cartService.RemoveFromCartAsync(userId, cartItemId);
        if (!result)
        {
            return NotFound(new { error = "Item no encontrado en el carrito" });
        }
        return NoContent();
    }

    [HttpGet("validate")]
    public async Task<ActionResult<BuildValidationResultDto>> ValidateBuild()
    {
        var userId = GetUserId();
        var result = await _buildCheckService.ValidateCartAsync(userId);
        return Ok(result);
    }
}