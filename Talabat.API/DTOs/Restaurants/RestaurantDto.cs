namespace Talabat.API.DTOs.Restaurants;

public class RestaurantDto
{
    public int RestaurantId { get; set; }
    public int OwnerId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string CuisineCategory { get; set; } = string.Empty;
    public decimal DeliveryFee { get; set; }
    public int EstimatedDeliveryMinutes { get; set; }
    public bool IsActive { get; set; }
    public double AverageRating { get; set; }
    public int ReviewsCount { get; set; }

    // Photo of the first menu item that has one, used on the restaurant card
    public string? CoverImageUrl { get; set; }
}
