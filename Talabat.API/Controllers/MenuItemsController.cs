using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Talabat.API.Common;
using Talabat.API.DTOs.MenuItems;
using Talabat.API.Extensions;
using Talabat.API.Services.Interfaces;

namespace Talabat.API.Controllers;

[ApiController]
public class MenuItemsController : ControllerBase
{
    private readonly IMenuService _menuService;

    public MenuItemsController(IMenuService menuService)
    {
        _menuService = menuService;
    }

    // GET /api/restaurants/3/menu
    [HttpGet("api/restaurants/{restaurantId:int}/menu")]
    public async Task<ActionResult<List<MenuItemDto>>> GetMenu(int restaurantId)
    {
        return Ok(await _menuService.GetByRestaurantAsync(restaurantId));
    }

    // POST /api/restaurants/3/menu
    [HttpPost("api/restaurants/{restaurantId:int}/menu")]
    [Authorize(Roles = Roles.AdminOrOwner)]
    public async Task<ActionResult<MenuItemDto>> Create(int restaurantId, [FromBody] CreateMenuItemDto dto)
    {
        var item = await _menuService.CreateAsync(restaurantId, User.GetUserId(), User.IsAdmin(), dto);
        return Created($"/api/menu-items/{item.MenuItemId}", item);
    }

    // PUT /api/menu-items/7
    [HttpPut("api/menu-items/{id:int}")]
    [Authorize(Roles = Roles.AdminOrOwner)]
    public async Task<ActionResult<MenuItemDto>> Update(int id, [FromBody] UpdateMenuItemDto dto)
    {
        return Ok(await _menuService.UpdateAsync(id, User.GetUserId(), User.IsAdmin(), dto));
    }

    // DELETE /api/menu-items/7
    [HttpDelete("api/menu-items/{id:int}")]
    [Authorize(Roles = Roles.AdminOrOwner)]
    public async Task<IActionResult> Delete(int id)
    {
        await _menuService.DeleteAsync(id, User.GetUserId(), User.IsAdmin());
        return NoContent();
    }
}