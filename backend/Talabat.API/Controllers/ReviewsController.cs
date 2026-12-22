using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Talabat.API.Common;
using Talabat.API.DTOs.Reviews;
using Talabat.API.Extensions;
using Talabat.API.Services.Interfaces;

namespace Talabat.API.Controllers;

// No route on the class: the two routes below live under different prefixes
[ApiController]
public class ReviewsController : ControllerBase
{
    private readonly IReviewService _reviewService;

    public ReviewsController(IReviewService reviewService)
    {
        _reviewService = reviewService;
    }

    // POST /api/orders/5/reviews   body: { "rating": 5, "comment": "Great food" }
    [HttpPost("api/orders/{orderId:int}/reviews")]
    [Authorize(Roles = Roles.Customer)]
    public async Task<ActionResult<ReviewDto>> CreateReview(int orderId, [FromBody] CreateReviewDto dto)
    {
        var review = await _reviewService.CreateAsync(orderId, User.GetUserId(), dto);
        return StatusCode(StatusCodes.Status201Created, review);
    }

    // POST /api/reviews   body: { "orderId": 5, "rating": 5, "comment": "Great food" }
    // Used by the customer frontend. Same rules as the route above.
    [HttpPost("api/reviews")]
    [Authorize(Roles = Roles.Customer)]
    public async Task<ActionResult<ReviewDto>> CreateReviewFromBody([FromBody] CreateReviewForOrderDto dto)
    {
        var review = await _reviewService.CreateAsync(dto.OrderId, User.GetUserId(), dto);
        return StatusCode(StatusCodes.Status201Created, review);
    }

    // GET /api/restaurants/1/reviews?page=1&pageSize=10   (public)
    [HttpGet("api/restaurants/{restaurantId:int}/reviews")]
    [AllowAnonymous]
    public async Task<ActionResult<RestaurantReviewsDto>> GetRestaurantReviews(
        int restaurantId, [FromQuery] ReviewQueryDto query)
    {
        return Ok(await _reviewService.GetRestaurantReviewsAsync(restaurantId, query));
    }
}
