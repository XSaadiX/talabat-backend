using System.ComponentModel.DataAnnotations;
using Talabat.API.Models.Entities;
using Talabat.API.Models.Enums;

namespace Talabat.API.DTOs.Users;

// What the API sends back about a user. PasswordHash is never included.
public class UserDto
{
    public int UserId { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public UserRole Role { get; set; }
    public string? PhoneNumber { get; set; }
    public DateTime CreatedAt { get; set; }

    public static UserDto FromEntity(User user) => new()
    {
        UserId = user.UserId,
        FullName = user.FullName,
        Email = user.Email,
        Role = user.Role,
        PhoneNumber = user.PhoneNumber,
        CreatedAt = user.CreatedAt
    };
}

// Query string for GET /api/users?search=ali&role=Customer&page=1&pageSize=10
public class UserQueryDto
{
    public string? Search { get; set; }
    public UserRole? Role { get; set; }

    [Range(1, int.MaxValue)]
    public int Page { get; set; } = 1;

    [Range(1, 100)]
    public int PageSize { get; set; } = 10;
}

public class UpdateRoleDto
{
    [Required, EnumDataType(typeof(UserRole))]
    public UserRole? Role { get; set; }
}
