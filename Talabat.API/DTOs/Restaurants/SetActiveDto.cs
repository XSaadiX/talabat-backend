using System.ComponentModel.DataAnnotations;

namespace Talabat.API.DTOs.Restaurants;

public class SetActiveDto
{
    [Required]
    public bool? IsActive { get; set; }
}
