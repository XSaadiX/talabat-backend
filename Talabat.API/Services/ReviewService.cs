using Microsoft.EntityFrameworkCore;
using Talabat.API.Common;
using Talabat.API.Data;
using Talabat.API.DTOs.Common;
using Talabat.API.DTOs.Reviews;
using Talabat.API.Models.Entities;
using Talabat.API.Models.Enums;
using Talabat.API.Services.Interfaces;

namespace Talabat.API.Services;

public class ReviewService : IReviewService
{
    private readonly AppDbContext _db;

    public ReviewService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<ReviewDto> CreateAsync(int orderId, int customerId, CreateReviewDto dto)
    {
        // Not your order = same answer as a missing order
        var order = await _db.Orders.AsNoTracking()
                        .FirstOrDefaultAsync(o => o.OrderId == orderId && o.CustomerId == customerId)
                    ?? throw new NotFoundException("Order not found.");

        if (order.Status != OrderStatus.Delivered)
            throw new BadRequestException("You can only review an order after it has been delivered.");

        if (await _db.Reviews.AnyAsync(r => r.OrderId == orderId))
            throw new ConflictException("This order already has a review.");

        var review = new Review
        {
            OrderId = order.OrderId,
            CustomerId = customerId,
            RestaurantId = order.RestaurantId,   // from the order, never from the request
            Rating = dto.Rating,
            Comment = string.IsNullOrWhiteSpace(dto.Comment) ? null : dto.Comment.Trim()
        };

        _db.Reviews.Add(review);

        try
        {
            await _db.SaveChangesAsync();
        }
        catch (DbUpdateException)
        {
            // Two requests at the same moment: the unique index on OrderId stopped the second one
            throw new ConflictException("This order already has a review.");
        }

        return await _db.Reviews.AsNoTracking()
            .Where(r => r.ReviewId == review.ReviewId)
            .Select(ReviewDto.Projection)
            .FirstAsync();
    }

    public async Task<RestaurantReviewsDto> GetRestaurantReviewsAsync(int restaurantId, ReviewQueryDto query)
    {
        if (!await _db.Restaurants.AnyAsync(r => r.RestaurantId == restaurantId))
            throw new NotFoundException("Restaurant not found.");

        var reviews = _db.Reviews.AsNoTracking().Where(r => r.RestaurantId == restaurantId);

        var count = await reviews.CountAsync();

        // Average of Review.Rating for this restaurant. Person 2 should use the same definition.
        var average = await reviews.AverageAsync(r => (double?)r.Rating) ?? 0;

        var items = await reviews
            .OrderByDescending(r => r.CreatedAt)
            .Skip((query.Page - 1) * query.PageSize)
            .Take(query.PageSize)
            .Select(ReviewDto.Projection)
            .ToListAsync();

        return new RestaurantReviewsDto
        {
            RestaurantId = restaurantId,
            AverageRating = Math.Round(average, 1),
            ReviewCount = count,
            Reviews = new PagedResult<ReviewDto>(items, query.Page, query.PageSize, count)
        };
    }
}
