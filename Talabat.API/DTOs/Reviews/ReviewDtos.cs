using System.ComponentModel.DataAnnotations;
using System.Linq.Expressions;
using Talabat.API.DTOs.Common;
using Talabat.API.Models.Entities;

namespace Talabat.API.DTOs.Reviews;

// Note: no customer id and no restaurant id. The server takes both from the token and the order.
public class CreateReviewDto
{
    [Range(1, 5)]
    public int Rating { get; set; }

    [StringLength(1000)]
    public string? Comment { get; set; }
}

// POST /api/reviews: same as above, with the order id in the body
public class CreateReviewForOrderDto : CreateReviewDto
{
    [Range(1, int.MaxValue)]
    public int OrderId { get; set; }
}

public class ReviewQueryDto
{
    [Range(1, int.MaxValue)]
    public int Page { get; set; } = 1;

    [Range(1, 100)]
    public int PageSize { get; set; } = 10;
}

public class ReviewDto
{
    public int ReviewId { get; set; }
    public int OrderId { get; set; }
    public int CustomerId { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public int RestaurantId { get; set; }
    public int Rating { get; set; }
    public string? Comment { get; set; }
    public DateTime CreatedAt { get; set; }

    public static readonly Expression<Func<Review, ReviewDto>> Projection = r => new ReviewDto
    {
        ReviewId = r.ReviewId,
        OrderId = r.OrderId,
        CustomerId = r.CustomerId,
        CustomerName = r.Customer.FullName,
        RestaurantId = r.RestaurantId,
        Rating = r.Rating,
        Comment = r.Comment,
        CreatedAt = r.CreatedAt
    };
}

// GET /api/restaurants/{id}/reviews returns the average plus one page of reviews
public class RestaurantReviewsDto
{
    public int RestaurantId { get; set; }
    public double AverageRating { get; set; }   // 0 when there are no reviews yet
    public int ReviewCount { get; set; }
    public PagedResult<ReviewDto> Reviews { get; set; } = null!;
}
