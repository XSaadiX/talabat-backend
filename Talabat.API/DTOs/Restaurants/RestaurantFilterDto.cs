namespace Talabat.API.DTOs.Restaurants;

public class RestaurantFilterDto
{
    public string? Search { get; set; }
    public string? Cuisine { get; set; }
    public decimal? MaxDeliveryFee { get; set; }
    public double? MinRating { get; set; }
}