using Talabat.API.DTOs.MenuItems;

namespace Talabat.API.Services.Interfaces;

public interface IMenuService
{
    Task<List<MenuItemDto>> GetByRestaurantAsync(int restaurantId);
    Task<MenuItemDto> CreateAsync(int restaurantId, int userId, bool isAdmin, CreateMenuItemDto dto);
    Task<MenuItemDto> UpdateAsync(int menuItemId, int userId, bool isAdmin, UpdateMenuItemDto dto);
    Task DeleteAsync(int menuItemId, int userId, bool isAdmin);
}