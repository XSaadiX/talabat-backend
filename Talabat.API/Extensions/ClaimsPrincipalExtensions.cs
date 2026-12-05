using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Talabat.API.Common;

namespace Talabat.API.Extensions;

// Read the logged-in user from the JWT inside any controller:
//
//   var userId = User.GetUserId();
//   if (User.IsAdmin()) { ... }
//
// Never take the user id from the request body or URL for "my" data:
// always use User.GetUserId(), which comes from the signed token.
public static class ClaimsPrincipalExtensions
{
    public static int GetUserId(this ClaimsPrincipal user)
    {
        var value = user.FindFirst(JwtRegisteredClaimNames.Sub)?.Value;
        return int.TryParse(value, out var id)
            ? id
            : throw new UnauthorizedException("Invalid token: user id is missing.");
    }

    public static bool IsAdmin(this ClaimsPrincipal user) => user.IsInRole(Roles.Admin);
    public static bool IsRestaurantOwner(this ClaimsPrincipal user) => user.IsInRole(Roles.RestaurantOwner);
    public static bool IsCustomer(this ClaimsPrincipal user) => user.IsInRole(Roles.Customer);
}
