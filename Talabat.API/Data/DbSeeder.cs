using Microsoft.EntityFrameworkCore;
using Talabat.API.Models.Entities;
using Talabat.API.Models.Enums;

namespace Talabat.API.Data;

// Creates one account per role on an empty database, so the team can log in
// straight away. Runs only when "Seed:DefaultPassword" is set (Development).
public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext db, IConfiguration config)
    {
        var password = config["Seed:DefaultPassword"];
        if (string.IsNullOrWhiteSpace(password) || await db.Users.AnyAsync())
            return;

        var hash = BCrypt.Net.BCrypt.HashPassword(password);

        db.Users.AddRange(
            new User { FullName = "System Admin", Email = "admin@talabat.test", PasswordHash = hash, Role = UserRole.Admin },
            new User { FullName = "Demo Owner", Email = "owner@talabat.test", PasswordHash = hash, Role = UserRole.RestaurantOwner },
            new User { FullName = "Demo Customer", Email = "customer@talabat.test", PasswordHash = hash, Role = UserRole.Customer }
        );

        await db.SaveChangesAsync();
    }
}
