using System.Linq.Expressions;
using Microsoft.EntityFrameworkCore;
using Talabat.API.Common;
using Talabat.API.Data;
using Talabat.API.DTOs.Common;
using Talabat.API.DTOs.Restaurants;
using Talabat.API.Models.Entities;
using Talabat.API.Services.Interfaces;

namespace Talabat.API.Services;

public class RestaurantService : IRestaurantService
{
    private readonly AppDbContext _db;

    public RestaurantService(AppDbContext db)
    {
        _db = db;
    }

    private static readonly Expression<Func<Restaurant, RestaurantDto>> ToDto = r => new RestaurantDto
    {
        RestaurantId = r.RestaurantId,
        OwnerId = r.OwnerId,
        Name = r.Name,
        CuisineCategory = r.CuisineCategory,
        DeliveryFee = r.DeliveryFee,
        EstimatedDeliveryMinutes = r.EstimatedDeliveryMinutes,
        IsActive = r.IsActive,
        AverageRating = r.Reviews.Any() ? Math.Round(r.Reviews.Average(x => (double)x.Rating), 1) : 0,
        ReviewsCount = r.Reviews.Count,
        CoverImageUrl = r.MenuItems
            .Where(m => m.ImageUrl != null && m.ImageUrl != "")
            .OrderBy(m => m.MenuItemId)
            .Select(m => m.ImageUrl)
            .FirstOrDefault()
    };

    public async Task<PagedResult<RestaurantDto>> GetActiveAsync(RestaurantFilterDto filter)
    {
        var query = _db.Restaurants.AsNoTracking().Where(r => r.IsActive);

        if (!string.IsNullOrWhiteSpace(filter.Search))
        {
            var text = filter.Search.Trim();
            query = query.Where(r => r.Name.Contains(text) || r.CuisineCategory.Contains(text));
        }

        if (!string.IsNullOrWhiteSpace(filter.Cuisine))
        {
            var cuisine = filter.Cuisine.Trim();
            query = query.Where(r => r.CuisineCategory == cuisine);
        }

        if (filter.MaxDeliveryFee.HasValue)
        {
            var maxFee = filter.MaxDeliveryFee.Value;
            query = query.Where(r => r.DeliveryFee <= maxFee);
        }

        if (filter.MinRating.HasValue)
        {
            var minRating = filter.MinRating.Value;
            query = query.Where(r => r.Reviews.Any() && r.Reviews.Average(x => (double)x.Rating) >= minRating);
        }

        return await PageAsync(query, filter.Page, filter.PageSize);
    }

    public async Task<PagedResult<RestaurantDto>> GetManagedAsync(int userId, bool isAdmin, SearchQueryDto dto)
    {
        var query = _db.Restaurants.AsNoTracking().AsQueryable();

        // An owner only manages their own restaurants
        if (!isAdmin)
            query = query.Where(r => r.OwnerId == userId);

        if (!string.IsNullOrWhiteSpace(dto.Search))
        {
            var text = dto.Search.Trim();
            query = query.Where(r => r.Name.Contains(text) || r.CuisineCategory.Contains(text));
        }

        return await PageAsync(query, dto.Page, dto.PageSize);
    }

    public async Task<RestaurantDto> GetByIdAsync(int id)
    {
        var restaurant = await _db.Restaurants
            .Where(r => r.RestaurantId == id && r.IsActive)
            .Select(ToDto)
            .FirstOrDefaultAsync();

        return restaurant ?? throw new NotFoundException("Restaurant not found.");
    }

    public async Task<RestaurantDto> CreateAsync(int ownerId, CreateRestaurantDto dto)
    {
        var restaurant = new Restaurant
        {
            OwnerId = ownerId,
            Name = dto.Name.Trim(),
            CuisineCategory = dto.CuisineCategory.Trim(),
            DeliveryFee = dto.DeliveryFee,
            EstimatedDeliveryMinutes = dto.EstimatedDeliveryMinutes,
            IsActive = dto.IsActive
        };

        _db.Restaurants.Add(restaurant);
        await _db.SaveChangesAsync();

        return await GetDtoAsync(restaurant.RestaurantId);
    }

    public async Task<RestaurantDto> UpdateAsync(int id, int userId, bool isAdmin, UpdateRestaurantDto dto)
    {
        var restaurant = await FindOwnedAsync(id, userId, isAdmin);

        restaurant.Name = dto.Name.Trim();
        restaurant.CuisineCategory = dto.CuisineCategory.Trim();
        restaurant.DeliveryFee = dto.DeliveryFee;
        restaurant.EstimatedDeliveryMinutes = dto.EstimatedDeliveryMinutes;
        restaurant.IsActive = dto.IsActive;
        await _db.SaveChangesAsync();

        return await GetDtoAsync(id);
    }

    public async Task<RestaurantDto> SetActiveAsync(int id, int userId, bool isAdmin, bool isActive)
    {
        var restaurant = await FindOwnedAsync(id, userId, isAdmin);

        restaurant.IsActive = isActive;
        await _db.SaveChangesAsync();

        return await GetDtoAsync(id);
    }

    public async Task DeleteAsync(int id, int userId, bool isAdmin)
    {
        var restaurant = await FindOwnedAsync(id, userId, isAdmin);

        // soft delete, orders and reviews still point to this restaurant
        restaurant.IsActive = false;
        await _db.SaveChangesAsync();
    }

    private static async Task<PagedResult<RestaurantDto>> PageAsync(IQueryable<Restaurant> query, int page, int pageSize)
    {
        var total = await query.CountAsync();
        var items = await query
            .OrderBy(r => r.Name).ThenBy(r => r.RestaurantId)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(ToDto)
            .ToListAsync();

        return new PagedResult<RestaurantDto>(items, page, pageSize, total);
    }

    private async Task<Restaurant> FindOwnedAsync(int id, int userId, bool isAdmin)
    {
        var restaurant = await _db.Restaurants.FindAsync(id)
            ?? throw new NotFoundException("Restaurant not found.");

        if (!isAdmin && restaurant.OwnerId != userId)
            throw new ForbiddenException("You can only manage your own restaurant.");

        return restaurant;
    }

    private async Task<RestaurantDto> GetDtoAsync(int id)
    {
        return await _db.Restaurants
            .Where(r => r.RestaurantId == id)
            .Select(ToDto)
            .FirstAsync();
    }
}
