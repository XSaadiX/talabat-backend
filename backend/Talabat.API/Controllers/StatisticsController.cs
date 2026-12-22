using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Talabat.API.Common;
using Talabat.API.DTOs.Statistics;
using Talabat.API.Extensions;
using Talabat.API.Services.Interfaces;

namespace Talabat.API.Controllers;

[ApiController]
[Route("api/statistics")]
[Authorize(Roles = Roles.AdminOrOwner)]
public class StatisticsController : ControllerBase
{
    private readonly IStatisticsService _statisticsService;

    public StatisticsController(IStatisticsService statisticsService)
    {
        _statisticsService = statisticsService;
    }

    // GET /api/admin/stats   (route used by the admin frontend)
    [HttpGet("/api/admin/stats")]
    public async Task<ActionResult<DashboardStatsDto>> GetDashboard()
    {
        return Ok(await _statisticsService.GetDashboardAsync(User.GetUserId(), User.IsAdmin()));
    }

    // GET /api/statistics/revenue?restaurantId=1
    [HttpGet("revenue")]
    public async Task<ActionResult<RevenueStatsDto>> GetRevenue([FromQuery] int? restaurantId)
    {
        return Ok(await _statisticsService.GetRevenueAsync(User.GetUserId(), User.IsAdmin(), restaurantId));
    }

    // GET /api/statistics/orders?restaurantId=1
    [HttpGet("orders")]
    public async Task<ActionResult<OrderCountsDto>> GetOrderCounts([FromQuery] int? restaurantId)
    {
        return Ok(await _statisticsService.GetOrderCountsAsync(User.GetUserId(), User.IsAdmin(), restaurantId));
    }
}
