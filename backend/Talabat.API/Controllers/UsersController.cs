using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Talabat.API.Common;
using Talabat.API.DTOs.Common;
using Talabat.API.DTOs.Users;
using Talabat.API.Extensions;
using Talabat.API.Services.Interfaces;

namespace Talabat.API.Controllers;

// Every endpoint here needs a valid token AND the Admin role:
// no token -> 401 Unauthorized, wrong role -> 403 Forbidden
[ApiController]
[Route("api/users")]
[Authorize(Roles = Roles.Admin)]
public class UsersController : ControllerBase
{
    private readonly IUserService _userService;

    public UsersController(IUserService userService)
    {
        _userService = userService;
    }

    // GET /api/users?search=ali&role=Customer&page=1&pageSize=10
    [HttpGet]
    public async Task<ActionResult<PagedResult<UserDto>>> GetUsers([FromQuery] UserQueryDto query)
    {
        return Ok(await _userService.GetUsersAsync(query));
    }

    // GET /api/users/5
    [HttpGet("{id:int}")]
    public async Task<ActionResult<UserDto>> GetUser(int id)
    {
        return Ok(await _userService.GetByIdAsync(id));
    }

    // PUT /api/users/5/role   body: { "role": "RestaurantOwner" }
    [HttpPut("{id:int}/role")]
    public async Task<ActionResult<UserDto>> UpdateRole(int id, [FromBody] UpdateRoleDto dto)
    {
        return Ok(await _userService.UpdateRoleAsync(id, dto.Role!.Value, User.GetUserId()));
    }
}
