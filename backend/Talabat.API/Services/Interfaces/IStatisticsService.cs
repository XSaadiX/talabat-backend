using Talabat.API.DTOs.Statistics;

namespace Talabat.API.Services.Interfaces;

public interface IStatisticsService
{
    Task<RevenueStatsDto> GetRevenueAsync(int userId, bool isAdmin, int? restaurantId);
    Task<OrderCountsDto> GetOrderCountsAsync(int userId, bool isAdmin, int? restaurantId);
    Task<DashboardStatsDto> GetDashboardAsync(int userId, bool isAdmin);
}
