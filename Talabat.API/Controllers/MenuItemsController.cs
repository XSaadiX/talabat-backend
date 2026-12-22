using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Talabat.API.Common;
using Talabat.API.DTOs.Common;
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

    // GET /api/restaurants/3/menu   (public)
    [HttpGet("api/restaurants/{restaurantId:int}/menu")]
    public async Task<ActionResult<List<MenuItemDto>>> GetMenu(int restaurantId)
    {
        return Ok(await _menuService.GetByRestaurantAsync(restaurantId));
    }

    // GET /api/admin/restaurants/3/menu-items?search=fries&page=1&pageSize=8
    // Management list, also works for an inactive restaurant.
    [HttpGet("api/admin/restaurants/{restaurantId:int}/menu-items")]
    [Authorize(Roles = Roles.AdminOrOwner)]
    public async Task<ActionResult<PagedResult<MenuItemDto>>> GetManaged(int restaurantId, [FromQuery] SearchQueryDto query)
    {
        return Ok(await _menuService.GetManagedAsync(restaurantId, User.GetUserId(), User.IsAdmin(), query));
    }

    // POST /api/restaurants/3/menu-items
    [HttpPost("api/restaurants/{restaurantId:int}/menu-items")]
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
