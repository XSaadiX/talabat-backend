using System.ComponentModel.DataAnnotations;

namespace Talabat.API.DTOs.Restaurants;

public class CreateRestaurantDto
{
    [Required, MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    [Required, MaxLength(50)]
    public string CuisineCategory { get; set; } = string.Empty;

    [Range(0, 1000)]
    public decimal DeliveryFee { get; set; }

    [Range(1, 300)]
    public int EstimatedDeliveryMinutes { get; set; }

    public bool IsActive { get; set; } = true;
}
