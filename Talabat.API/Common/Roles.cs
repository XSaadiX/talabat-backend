using Talabat.API.Models.Enums;

namespace Talabat.API.Common;

public static class Roles
{
    public const string Customer = nameof(UserRole.Customer);
    public const string RestaurantOwner = nameof(UserRole.RestaurantOwner);
    public const string Admin = nameof(UserRole.Admin);

    public const string AdminOrOwner = Admin + "," + RestaurantOwner;
}
