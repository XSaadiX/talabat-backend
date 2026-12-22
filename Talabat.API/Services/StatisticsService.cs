using Microsoft.EntityFrameworkCore;
using Talabat.API.Data;
using Talabat.API.DTOs.Statistics;
using Talabat.API.Models.Entities;
using Talabat.API.Models.Enums;
using Talabat.API.Services.Interfaces;

namespace Talabat.API.Services;

public class StatisticsService : IStatisticsService
{
    private readonly AppDbContext _db;

    public StatisticsService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<RevenueStatsDto> GetRevenueAsync(int userId, bool isAdmin, int? restaurantId)
    {
        // Revenue counts Delivered orders only (cancelled or unfinished orders earn nothing)
        var delivered = Scope(userId, isAdmin, restaurantId)
            .Where(o => o.Status == OrderStatus.Delivered);

        var total = await delivered.SumAsync(o => (decimal?)o.TotalPrice) ?? 0;
        var count = await delivered.CountAsync();

        var perRestaurant = await delivered
            .GroupBy(o => new { o.RestaurantId, o.Restaurant.Name })
            .Select(g => new RestaurantRevenueDto
            {
                RestaurantId = g.Key.RestaurantId,
                RestaurantName = g.Key.Name,
                DeliveredOrders = g.Count(),
                Revenue = g.Sum(o => o.TotalPrice)
            })
            .OrderByDescending(x => x.Revenue)
            .ToListAsync();

        return new RevenueStatsDto
        {
            TotalRevenue = total,
            DeliveredOrders = count,
            PerRestaurant = perRestaurant
        };
    }

    public async Task<OrderCountsDto> GetOrderCountsAsync(int userId, bool isAdmin, int? restaurantId)
    {
        var grouped = await Scope(userId, isAdmin, restaurantId)
            .GroupBy(o => o.Status)
            .Select(g => new { Status = g.Key, Count = g.Count() })
            .ToListAsync();

        // Always list every status, even the ones with 0 orders, so the frontend chart is stable
        var byStatus = Enum.GetValues<OrderStatus>()
            .Select(s => new StatusCountDto
            {
                Status = s,
                Count = grouped.FirstOrDefault(x => x.Status == s)?.Count ?? 0
            })
            .ToList();

        return new OrderCountsDto
        {
            TotalOrders = byStatus.Sum(x => x.Count),
            ByStatus = byStatus
        };
    }

    public async Task<DashboardStatsDto> GetDashboardAsync(int userId, bool isAdmin)
    {
        var revenue = await GetRevenueAsync(userId, isAdmin, null);
        var counts = await GetOrderCountsAsync(userId, isAdmin, null);

        var active = await _db.Restaurants.AsNoTracking()
            .CountAsync(r => r.IsActive && (isAdmin || r.OwnerId == userId));

        return new DashboardStatsDto
        {
            TotalRevenue = revenue.TotalRevenue,
            TotalOrders = counts.TotalOrders,
            PendingOrders = counts.ByStatus.First(x => x.Status == OrderStatus.Pending).Count,
            ActiveRestaurants = active,
            OrdersByStatus = counts.ByStatus.ToDictionary(x => x.Status.ToString(), x => x.Count),
            RevenueByRestaurant = revenue.PerRestaurant
                .Select(r => new DashboardRevenueDto
                {
                    RestaurantId = r.RestaurantId,
                    Name = r.RestaurantName,
                    Revenue = r.Revenue
                })
                .ToList()
        };
    }

    // Admin sees everything. A restaurant owner only sees their own restaurants.
    private IQueryable<Order> Scope(int userId, bool isAdmin, int? restaurantId)
    {
        var orders = _db.Orders.AsNoTracking().AsQueryable();

        if (!isAdmin)
            orders = orders.Where(o => o.Restaurant.OwnerId == userId);

        if (restaurantId.HasValue)
            orders = orders.Where(o => o.RestaurantId == restaurantId.Value);

        return orders;
    }
}
