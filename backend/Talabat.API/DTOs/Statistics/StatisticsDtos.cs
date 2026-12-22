using Talabat.API.Models.Enums;

namespace Talabat.API.DTOs.Statistics;

public class RestaurantRevenueDto
{
    public int RestaurantId { get; set; }
    public string RestaurantName { get; set; } = string.Empty;
    public int DeliveredOrders { get; set; }
    public decimal Revenue { get; set; }
}

public class RevenueStatsDto
{
    public decimal TotalRevenue { get; set; }
    public int DeliveredOrders { get; set; }
    public List<RestaurantRevenueDto> PerRestaurant { get; set; } = new();
}

public class StatusCountDto
{
    public OrderStatus Status { get; set; }
    public int Count { get; set; }
}

public class OrderCountsDto
{
    public int TotalOrders { get; set; }
    public List<StatusCountDto> ByStatus { get; set; } = new();
}

// GET /api/admin/stats: everything the admin dashboard needs in one call
public class DashboardStatsDto
{
    public decimal TotalRevenue { get; set; }
    public int TotalOrders { get; set; }
    public int PendingOrders { get; set; }
    public int ActiveRestaurants { get; set; }
    public Dictionary<string, int> OrdersByStatus { get; set; } = new();
    public List<DashboardRevenueDto> RevenueByRestaurant { get; set; } = new();
}

public class DashboardRevenueDto
{
    public int RestaurantId { get; set; }
    public string Name { get; set; } = string.Empty;
    public decimal Revenue { get; set; }
}
