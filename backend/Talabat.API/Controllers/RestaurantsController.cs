using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Talabat.API.Common;
using Talabat.API.DTOs.Common;
using Talabat.API.DTOs.Restaurants;
using Talabat.API.Extensions;
using Talabat.API.Services.Interfaces;

namespace Talabat.API.Controllers;

[ApiController]
[Route("api/restaurants")]
public class RestaurantsController : ControllerBase
{
    private readonly IRestaurantService _restaurantService;

    public RestaurantsController(IRestaurantService restaurantService)
    {
        _restaurantService = restaurantService;
    }

    // GET /api/restaurants?search=pizza&cuisine=Italian&maxDeliveryFee=20&minRating=4&page=1&pageSize=9
    [HttpGet]
    public async Task<ActionResult<PagedResult<RestaurantDto>>> GetRestaurants([FromQuery] RestaurantFilterDto filter)
    {
        return Ok(await _restaurantService.GetActiveAsync(filter));
    }

    // GET /api/admin/restaurants?search=pizza&page=1&pageSize=8
    // Management list, includes inactive restaurants. Admin: all, owner: only their own.
    [HttpGet("/api/admin/restaurants")]
    [Authorize(Roles = Roles.AdminOrOwner)]
    public async Task<ActionResult<PagedResult<RestaurantDto>>> GetManaged([FromQuery] SearchQueryDto query)
    {
        return Ok(await _restaurantService.GetManagedAsync(User.GetUserId(), User.IsAdmin(), query));
    }

    // GET /api/restaurants/3
    [HttpGet("{id:int}")]
    public async Task<ActionResult<RestaurantDto>> GetRestaurant(int id)
    {
        return Ok(await _restaurantService.GetByIdAsync(id));
    }

    // POST /api/restaurants
    [HttpPost]
    [Authorize(Roles = Roles.AdminOrOwner)]
    public async Task<ActionResult<RestaurantDto>> Create([FromBody] CreateRestaurantDto dto)
    {
        var restaurant = await _restaurantService.CreateAsync(User.GetUserId(), dto);
        return CreatedAtAction(nameof(GetRestaurant), new { id = restaurant.RestaurantId }, restaurant);
    }

    // PUT /api/restaurants/3
    [HttpPut("{id:int}")]
    [Authorize(Roles = Roles.AdminOrOwner)]
    public async Task<ActionResult<RestaurantDto>> Update(int id, [FromBody] UpdateRestaurantDto dto)
    {
        return Ok(await _restaurantService.UpdateAsync(id, User.GetUserId(), User.IsAdmin(), dto));
    }

    // PATCH /api/restaurants/3/active   body: { "isActive": false }
    [HttpPatch("{id:int}/active")]
    [Authorize(Roles = Roles.AdminOrOwner)]
    public async Task<ActionResult<RestaurantDto>> SetActive(int id, [FromBody] SetActiveDto dto)
    {
        return Ok(await _restaurantService.SetActiveAsync(id, User.GetUserId(), User.IsAdmin(), dto.IsActive!.Value));
    }

    // DELETE /api/restaurants/3
    [HttpDelete("{id:int}")]
    [Authorize(Roles = Roles.AdminOrOwner)]
    public async Task<IActionResult> Delete(int id)
    {
        await _restaurantService.DeleteAsync(id, User.GetUserId(), User.IsAdmin());
        return NoContent();
    }
}
