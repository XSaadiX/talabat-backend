using Talabat.API.DTOs.Common;
using Talabat.API.DTOs.Restaurants;

namespace Talabat.API.Services.Interfaces;

public interface IRestaurantService
{
    Task<PagedResult<RestaurantDto>> GetActiveAsync(RestaurantFilterDto filter);
    Task<PagedResult<RestaurantDto>> GetManagedAsync(int userId, bool isAdmin, SearchQueryDto dto);
    Task<RestaurantDto> GetByIdAsync(int id);
    Task<RestaurantDto> CreateAsync(int ownerId, CreateRestaurantDto dto);
    Task<RestaurantDto> UpdateAsync(int id, int userId, bool isAdmin, UpdateRestaurantDto dto);
    Task<RestaurantDto> SetActiveAsync(int id, int userId, bool isAdmin, bool isActive);
    Task DeleteAsync(int id, int userId, bool isAdmin);
}
