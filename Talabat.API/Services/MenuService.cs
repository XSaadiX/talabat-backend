using System.Linq.Expressions;
using Microsoft.EntityFrameworkCore;
using Talabat.API.Common;
using Talabat.API.Data;
using Talabat.API.DTOs.Common;
using Talabat.API.DTOs.MenuItems;
using Talabat.API.Models.Entities;
using Talabat.API.Services.Interfaces;

namespace Talabat.API.Services;

public class MenuService : IMenuService
{
    private readonly AppDbContext _db;

    public MenuService(AppDbContext db)
    {
        _db = db;
    }

    private static readonly Expression<Func<MenuItem, MenuItemDto>> ToDto = m => new MenuItemDto
    {
        MenuItemId = m.MenuItemId,
        RestaurantId = m.RestaurantId,
        Title = m.Title,
        Description = m.Description,
        Price = m.Price,
        ImageUrl = m.ImageUrl,
        IsAvailable = m.IsAvailable
    };

    public async Task<List<MenuItemDto>> GetByRestaurantAsync(int restaurantId)
    {
        var exists = await _db.Restaurants.AnyAsync(r => r.RestaurantId == restaurantId && r.IsActive);
        if (!exists)
            throw new NotFoundException("Restaurant not found.");

        return await _db.MenuItems
            .Where(m => m.RestaurantId == restaurantId)
            .OrderBy(m => m.Title)
            .Select(ToDto)
            .ToListAsync();
    }

    public async Task<PagedResult<MenuItemDto>> GetManagedAsync(int restaurantId, int userId, bool isAdmin, SearchQueryDto dto)
    {
        await CheckRestaurantAsync(restaurantId, userId, isAdmin);

        var query = _db.MenuItems.AsNoTracking().Where(m => m.RestaurantId == restaurantId);

        if (!string.IsNullOrWhiteSpace(dto.Search))
        {
            var text = dto.Search.Trim();
            query = query.Where(m => m.Title.Contains(text));
        }

        var total = await query.CountAsync();
        var items = await query
            .OrderBy(m => m.Title).ThenBy(m => m.MenuItemId)
            .Skip((dto.Page - 1) * dto.PageSize)
            .Take(dto.PageSize)
            .Select(ToDto)
            .ToListAsync();

        return new PagedResult<MenuItemDto>(items, dto.Page, dto.PageSize, total);
    }

    public async Task<MenuItemDto> CreateAsync(int restaurantId, int userId, bool isAdmin, CreateMenuItemDto dto)
    {
        await CheckRestaurantAsync(restaurantId, userId, isAdmin);

        var item = new MenuItem
        {
            RestaurantId = restaurantId,
            Title = dto.Title.Trim(),
            Description = dto.Description?.Trim(),
            Price = dto.Price,
            ImageUrl = dto.ImageUrl?.Trim(),
            IsAvailable = dto.IsAvailable
        };

        _db.MenuItems.Add(item);
        await _db.SaveChangesAsync();

        return await GetDtoAsync(item.MenuItemId);
    }

    public async Task<MenuItemDto> UpdateAsync(int menuItemId, int userId, bool isAdmin, UpdateMenuItemDto dto)
    {
        var item = await FindOwnedAsync(menuItemId, userId, isAdmin);

        item.Title = dto.Title.Trim();
        item.Description = dto.Description?.Trim();
        item.Price = dto.Price;
        item.ImageUrl = dto.ImageUrl?.Trim();
        item.IsAvailable = dto.IsAvailable;
        await _db.SaveChangesAsync();

        return await GetDtoAsync(menuItemId);
    }

    public async Task DeleteAsync(int menuItemId, int userId, bool isAdmin)
    {
        var item = await FindOwnedAsync(menuItemId, userId, isAdmin);

        _db.MenuItems.Remove(item);

        try
        {
            await _db.SaveChangesAsync();
        }
        catch (DbUpdateException)
        {
            throw new ConflictException("This item is used in existing orders. Mark it as unavailable instead.");
        }
    }

    private async Task CheckRestaurantAsync(int restaurantId, int userId, bool isAdmin)
    {
        var restaurant = await _db.Restaurants.FindAsync(restaurantId)
            ?? throw new NotFoundException("Restaurant not found.");

        if (!isAdmin && restaurant.OwnerId != userId)
            throw new ForbiddenException("You can only manage your own restaurant.");
    }

    private async Task<MenuItem> FindOwnedAsync(int menuItemId, int userId, bool isAdmin)
    {
        var item = await _db.MenuItems
            .Include(m => m.Restaurant)
            .FirstOrDefaultAsync(m => m.MenuItemId == menuItemId)
            ?? throw new NotFoundException("Menu item not found.");

        if (!isAdmin && item.Restaurant.OwnerId != userId)
            throw new ForbiddenException("You can only manage your own restaurant.");

        return item;
    }

    private async Task<MenuItemDto> GetDtoAsync(int menuItemId)
    {
        return await _db.MenuItems
            .Where(m => m.MenuItemId == menuItemId)
            .Select(ToDto)
            .FirstAsync();
    }
}
