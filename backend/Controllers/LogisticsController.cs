using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PCBuilder.API.DTOs;
using PCBuilder.API.Services;

namespace PCBuilder.API.Controllers;

[ApiController]
[Route("api/logistics")]
[Authorize(Policy = "LogisticaOrAdmin")]
public class LogisticsController : ControllerBase
{
    private readonly IAdminService _adminService;

    public LogisticsController(IAdminService adminService)
    {
        _adminService = adminService;
    }

    [HttpGet("orders")]
    public async Task<ActionResult<List<OrderDto>>> GetAllOrders()
    {
        var orders = await _adminService.GetAllOrdersAsync();
        return Ok(orders);
    }

    [HttpPut("orders/{id}/status")]
    public async Task<ActionResult<OrderDto>> UpdateOrderStatus(int id, [FromBody] UpdateOrderStatusRequest data)
    {
        try
        {
            var order = await _adminService.UpdateOrderStatusAsync(id, data.Data);
            if (order == null)
            {
                return NotFound(new { error = "Pedido no encontrado" });
            }
            return Ok(order);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
    }
}