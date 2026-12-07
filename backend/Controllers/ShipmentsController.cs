using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PCBuilder.API.DTOs;
using PCBuilder.API.Services;

namespace PCBuilder.API.Controllers;

[ApiController]
[Route("api/shipments")]
[Authorize(Roles = "logistica,admin")]
public class ShipmentsController : ControllerBase
{
    private readonly IShipmentService _shipmentService;

    public ShipmentsController(IShipmentService shipmentService)
    {
        _shipmentService = shipmentService;
    }

    [HttpGet]
    public async Task<ActionResult<List<ShipmentDto>>> GetShipments()
    {
        var shipments = await _shipmentService.GetAllShipmentsAsync();
        return Ok(shipments);
    }

    [HttpPatch("{id}/status")]
    public async Task<ActionResult<ShipmentDto>> UpdateStatus(int id, [FromBody] UpdateShipmentStatusDto dto)
    {
        try
        {
            var shipment = await _shipmentService.UpdateShipmentStatusAsync(id, dto);
            if (shipment == null)
            {
                return NotFound(new { error = "Envío no encontrado" });
            }
            return Ok(shipment);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
    }
}