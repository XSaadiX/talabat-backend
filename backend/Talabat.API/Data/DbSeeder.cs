using Microsoft.EntityFrameworkCore;
using Talabat.API.Models.Entities;
using Talabat.API.Models.Enums;

namespace Talabat.API.Data;

// Demo data for Development, so every page has something to show after the first run.
// Runs only when "Seed:DefaultPassword" is set, and skips tables that already have rows.
public static class DbSeeder
{
    private const string Photos = "https://cdn.dummyjson.com/recipe-images/";

    public static async Task SeedAsync(AppDbContext db, IConfiguration config)
    {
        var password = config["Seed:DefaultPassword"];
        if (string.IsNullOrWhiteSpace(password))
            return;

        if (!await db.Users.AnyAsync())
            await SeedUsersAsync(db, password);

        if (!await db.Restaurants.AnyAsync())
            await SeedRestaurantsAsync(db, password);
    }

    // One account per role
    private static async Task SeedUsersAsync(AppDbContext db, string password)
    {
        var hash = BCrypt.Net.BCrypt.HashPassword(password);

        db.Users.AddRange(
            new User { FullName = "System Admin", Email = "admin@talabat.test", PasswordHash = hash, Role = UserRole.Admin },
            new User { FullName = "Demo Owner", Email = "owner@talabat.test", PasswordHash = hash, Role = UserRole.RestaurantOwner },
            new User { FullName = "Demo Customer", Email = "customer@talabat.test", PasswordHash = hash, Role = UserRole.Customer }
        );

        await db.SaveChangesAsync();
    }

    private static async Task SeedRestaurantsAsync(AppDbContext db, string password)
    {
        var hash = BCrypt.Net.BCrypt.HashPassword(password);
        var owner = await FindOrAddUserAsync(db, "owner@talabat.test", "Demo Owner", UserRole.RestaurantOwner, hash);
        var owner2 = await FindOrAddUserAsync(db, "owner2@talabat.test", "Second Owner", UserRole.RestaurantOwner, hash);
        var customer = await FindOrAddUserAsync(db, "customer@talabat.test", "Demo Customer", UserRole.Customer, hash);
        var customer2 = await FindOrAddUserAsync(db, "customer2@talabat.test", "Second Customer", UserRole.Customer, hash);

        var koshary = NewRestaurant(owner, "Koshary El Tahrir", "Egyptian", 15, 30,
            Item("Koshary Large", "Rice, lentils, pasta, crispy onions and tomato sauce", 45),
            Item("Koshary Medium", "The classic medium plate", 35),
            Item("Rice Pudding", "Creamy rice pudding with cinnamon", 20),
            Item("Hawawshi", "Baladi bread stuffed with spiced meat", 60, available: false));

        var pizza = NewRestaurant(owner, "Pizza Napoli", "Italian", 25, 40,
            Item("Margherita Pizza", "Tomato, mozzarella and fresh basil", 120, 1),
            Item("Chicken Alfredo Pasta", "Creamy white sauce with grilled chicken", 135, 4),
            Item("Shrimp Scampi Pasta", "Shrimp, garlic and lemon butter", 175, 10),
            Item("Tomato Basil Bruschetta", "Toasted bread, tomato, garlic and basil", 65, 7),
            Item("Tiramisu", "Coffee-soaked biscuits with mascarpone", 80, 23));

        var grill = NewRestaurant(owner, "Sultan Grill", "Middle Eastern", 10, 25,
            Item("Turkish Kebab", "Grilled minced meat with rice and salad", 150, 24),
            Item("Falafel Wrap", "Falafel, tahini and pickles", 45, 29),
            Item("Hummus Plate", "Hummus with olive oil and bread", 40),
            Item("Moroccan Couscous Salad", "Couscous, vegetables and lemon dressing", 70, 39));

        var asian = NewRestaurant(owner2, "Tokyo Bowl", "Asian", 40, 50,
            Item("Ramen", "Noodles in broth with egg and spring onion", 160, 16),
            Item("Bibimbap", "Rice bowl with vegetables, beef and egg", 170, 18),
            Item("Thai Green Curry", "Chicken in coconut green curry with rice", 155, 21),
            Item("Vietnamese Spring Rolls", "Fresh rolls with shrimp and herbs", 90, 32));

        var indian = NewRestaurant(owner2, "Bombay Kitchen", "Indian", 20, 45,
            Item("Chicken Biryani", "Spiced rice with chicken", 130, 11),
            Item("Butter Chicken", "Chicken in a creamy tomato sauce", 145, 20),
            Item("Masala Dosa", "Crispy crepe filled with spiced potato", 85, 28),
            Item("Mango Lassi", "Yoghurt drink with mango", 45, 22));

        var greek = NewRestaurant(owner2, "Athena", "Greek", 30, 35,
            Item("Moussaka", "Layers of aubergine, minced meat and white sauce", 140, 19),
            Item("Spanakopita", "Spinach and feta pastry", 75, 38));

        var closed = NewRestaurant(owner, "Old Grill House", "Egyptian", 30, 45);
        closed.IsActive = false;

        db.Restaurants.AddRange(koshary, pizza, grill, asian, indian, greek, closed);

        db.Orders.AddRange(
            NewOrder(customer, pizza, 6, OrderStatus.Delivered, [(0, 2), (4, 1)], 5, "Pizza arrived hot and on time."),
            NewOrder(customer2, pizza, 5, OrderStatus.Delivered, [(1, 1), (3, 1)], 4, "Good pasta, small portion."),
            NewOrder(customer, koshary, 5, OrderStatus.Delivered, [(0, 3)], 5, null),
            NewOrder(customer2, grill, 4, OrderStatus.Delivered, [(0, 1), (2, 1)], 3, "Food was good but the delivery was late."),
            NewOrder(customer, indian, 3, OrderStatus.Delivered, [(0, 2), (3, 2)], 4, "Nice biryani."),
            NewOrder(customer2, asian, 2, OrderStatus.Delivered, [(0, 1), (3, 1)], 5, "Best ramen in the area."),
            NewOrder(customer, grill, 2, OrderStatus.Delivered, [(1, 2)]),          // delivered, not reviewed yet
            NewOrder(customer2, indian, 1, OrderStatus.Cancelled, [(1, 1)]),
            NewOrder(customer2, koshary, 0, OrderStatus.Preparing, [(1, 2), (2, 2)]),
            NewOrder(customer2, pizza, 0, OrderStatus.Pending, [(0, 1)]));

        await db.SaveChangesAsync();
    }

    // ---------- helpers ----------

    private static async Task<User> FindOrAddUserAsync(AppDbContext db, string email, string name, UserRole role, string hash)
    {
        var user = await db.Users.FirstOrDefaultAsync(u => u.Email == email);
        if (user is null)
        {
            user = new User { FullName = name, Email = email, PasswordHash = hash, Role = role };
            db.Users.Add(user);
        }
        return user;
    }

    private static MenuItem Item(string title, string description, decimal price, int? photo = null, bool available = true) => new()
    {
        Title = title,
        Description = description,
        Price = price,
        ImageUrl = photo is null ? null : $"{Photos}{photo}.webp",
        IsAvailable = available
    };

    private static Restaurant NewRestaurant(User owner, string name, string cuisine, decimal fee, int minutes, params MenuItem[] menu) => new()
    {
        Owner = owner,
        Name = name,
        CuisineCategory = cuisine,
        DeliveryFee = fee,
        EstimatedDeliveryMinutes = minutes,
        MenuItems = menu.ToList()
    };

    private static Order NewOrder(User customer, Restaurant restaurant, int daysAgo, OrderStatus status,
        (int Item, int Quantity)[] lines, int? rating = null, string? comment = null)
    {
        var menu = restaurant.MenuItems.ToList();
        var items = lines
            .Select(l => new OrderItem { MenuItem = menu[l.Item], Quantity = l.Quantity, UnitPrice = menu[l.Item].Price })
            .ToList();
        var createdAt = DateTime.UtcNow.AddDays(-daysAgo).AddMinutes(-20);

        return new Order
        {
            Customer = customer,
            Restaurant = restaurant,
            DeliveryAddress = "12 Tahrir St, Building 4, Floor 3, Dokki, Giza",
            Status = status,
            CreatedAt = createdAt,
            OrderItems = items,
            TotalPrice = items.Sum(i => i.UnitPrice * i.Quantity) + restaurant.DeliveryFee,
            Review = rating is null ? null : new Review
            {
                Customer = customer,
                Restaurant = restaurant,
                Rating = rating.Value,
                Comment = comment,
                CreatedAt = createdAt.AddHours(1)
            }
        };
    }
}
