using Microsoft.EntityFrameworkCore;
using Talabat.API.Common;
using Talabat.API.Data;
using Talabat.API.DTOs.Common;
using Talabat.API.DTOs.Users;
using Talabat.API.Models.Enums;
using Talabat.API.Services.Interfaces;

namespace Talabat.API.Services;

// Admin-only user management: list users, view one, change a role
// (for example, promote a Customer to RestaurantOwner).
public class UserService : IUserService
{
    private readonly AppDbContext _db;

    public UserService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<PagedResult<UserDto>> GetUsersAsync(UserQueryDto query)
    {
        var users = _db.Users.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var term = query.Search.Trim().ToLower();
            users = users.Where(u => u.FullName.ToLower().Contains(term) || u.Email.Contains(term));
        }

        if (query.Role.HasValue)
            users = users.Where(u => u.Role == query.Role.Value);

        // Count first, then fetch one page: both run in SQL, not in memory
        var total = await users.CountAsync();
        var items = await users
            .OrderByDescending(u => u.CreatedAt)
            .Skip((query.Page - 1) * query.PageSize)
            .Take(query.PageSize)
            .Select(u => UserDto.FromEntity(u))
            .ToListAsync();

        return new PagedResult<UserDto>(items, query.Page, query.PageSize, total);
    }

    public async Task<UserDto> GetByIdAsync(int userId)
    {
        var user = await _db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.UserId == userId)
                   ?? throw new NotFoundException("User not found.");
        return UserDto.FromEntity(user);
    }

    public async Task<UserDto> UpdateRoleAsync(int userId, UserRole newRole, int currentAdminId)
    {
        // Stops an admin from removing their own admin rights and locking everyone out
        if (userId == currentAdminId && newRole != UserRole.Admin)
            throw new BadRequestException("You cannot remove your own Admin role.");

        var user = await _db.Users.FindAsync(userId) ?? throw new NotFoundException("User not found.");
        user.Role = newRole;
        await _db.SaveChangesAsync();

        // The user's old token still carries the old role until it expires;
        // they get the new role on their next login.
        return UserDto.FromEntity(user);
    }
}
