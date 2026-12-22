using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Talabat.API.Common;
using Talabat.API.DTOs.Common;
using Talabat.API.DTOs.Orders;
using Talabat.API.Extensions;
using Talabat.API.Services.Interfaces;

namespace Talabat.API.Controllers;

[ApiController]
[Route("api/orders")]
[Authorize]
public class OrdersController : ControllerBase
{
    private readonly IOrderService _orderService;

    public OrdersController(IOrderService orderService)
    {
        _orderService = orderService;
    }

    // POST /api/orders
    [HttpPost]
    [Authorize(Roles = Roles.Customer)]
    public async Task<ActionResult<OrderDto>> CreateOrder([FromBody] CreateOrderDto dto)
    {
        var order = await _orderService.CreateAsync(User.GetUserId(), dto);
        return CreatedAtAction(nameof(GetOrder), new { id = order.OrderId }, order);
    }

    // GET /api/orders/my?status=Pending&page=1&pageSize=10
    [HttpGet("my")]
    [Authorize(Roles = Roles.Customer)]
    public async Task<ActionResult<PagedResult<OrderDto>>> GetMyOrders([FromQuery] OrderQueryDto query)
    {
        return Ok(await _orderService.GetMyOrdersAsync(User.GetUserId(), query));
    }

    // GET /api/orders/5
    [HttpGet("{id:int}")]
    public async Task<ActionResult<OrderDto>> GetOrder(int id)
    {
        return Ok(await _orderService.GetByIdAsync(id, User.GetUserId(), User.IsAdmin()));
    }

    // GET /api/orders?status=Pending&restaurantId=1&page=1&pageSize=10   (incoming orders)
    [HttpGet]
    [HttpGet("/api/admin/orders")]   // same list, route used by the admin frontend
    [Authorize(Roles = Roles.AdminOrOwner)]
    public async Task<ActionResult<PagedResult<OrderDto>>> GetIncomingOrders([FromQuery] OrderQueryDto query)
    {
        return Ok(await _orderService.GetIncomingAsync(User.GetUserId(), User.IsAdmin(), query));
    }

    // PUT /api/orders/5/cancel
    [HttpPut("{id:int}/cancel")]
    [HttpPost("{id:int}/cancel")]    // used by the customer frontend
    [Authorize(Roles = Roles.Customer)]
    public async Task<ActionResult<OrderDto>> CancelOrder(int id)
    {
        return Ok(await _orderService.CancelAsync(id, User.GetUserId()));
    }

    // PUT /api/orders/5/status   body: { "status": "Preparing" }
    [HttpPut("{id:int}/status")]
    [HttpPatch("{id:int}/status")]   // used by the admin frontend
    [Authorize(Roles = Roles.AdminOrOwner)]
    public async Task<ActionResult<OrderDto>> UpdateStatus(int id, [FromBody] UpdateOrderStatusDto dto)
    {
        return Ok(await _orderService.UpdateStatusAsync(id, dto.Status!.Value, User.GetUserId(), User.IsAdmin()));
    }
}