using Talabat.API.DTOs.Restaurants;

namespace Talabat.API.Services.Interfaces;

public interface IRestaurantService
{
    Task<List<RestaurantDto>> GetActiveAsync(RestaurantFilterDto filter);
    Task<List<RestaurantDto>> GetMineAsync(int ownerId);
    Task<RestaurantDto> GetByIdAsync(int id);
    Task<RestaurantDto> CreateAsync(int ownerId, CreateRestaurantDto dto);
    Task<RestaurantDto> UpdateAsync(int id, int userId, bool isAdmin, UpdateRestaurantDto dto);
    Task DeleteAsync(int id, int userId, bool isAdmin);
}