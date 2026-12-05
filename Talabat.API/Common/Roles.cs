using Talabat.API.Models.Enums;

namespace Talabat.API.Common;

// Role names for [Authorize(Roles = ...)]. Use these instead of typing strings,
// so a typo becomes a compile error instead of a silent 403.
//
//   [Authorize(Roles = Roles.Admin)]
//   [Authorize(Roles = Roles.AdminOrOwner)]
public static class Roles
{
    public const string Customer = nameof(UserRole.Customer);
    public const string RestaurantOwner = nameof(UserRole.RestaurantOwner);
    public const string Admin = nameof(UserRole.Admin);

    // A comma means "any of these roles"
    public const string AdminOrOwner = Admin + "," + RestaurantOwner;
}
