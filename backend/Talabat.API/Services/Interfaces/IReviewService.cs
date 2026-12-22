using Talabat.API.DTOs.Reviews;

namespace Talabat.API.Services.Interfaces;

public interface IReviewService
{
    Task<ReviewDto> CreateAsync(int orderId, int customerId, CreateReviewDto dto);
    Task<RestaurantReviewsDto> GetRestaurantReviewsAsync(int restaurantId, ReviewQueryDto query);
}
