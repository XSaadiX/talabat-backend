using System.ComponentModel.DataAnnotations;

namespace Talabat.API.DTOs.Restaurants;

public class RestaurantFilterDto
{
    public string? Search { get; set; }
    public string? Cuisine { get; set; }
    public decimal? MaxDeliveryFee { get; set; }
    public double? MinRating { get; set; }

    [Range(1, int.MaxValue)]
    public int Page { get; set; } = 1;

    [Range(1, 100)]
    public int PageSize { get; set; } = 9;
}
