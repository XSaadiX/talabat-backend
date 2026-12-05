using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using Talabat.API.Models.Entities;

namespace Talabat.API.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<Restaurant> Restaurants => Set<Restaurant>();
    public DbSet<MenuItem> MenuItems => Set<MenuItem>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();
    public DbSet<Review> Reviews => Set<Review>();

    // SQL Server drops the "this is UTC" flag when it stores a DateTime. This marks every
    // date read back as UTC, so JSON dates end in "Z" and the frontend shows the right local time.
    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        configurationBuilder.Properties<DateTime>().HaveConversion<UtcDateTimeConverter>();
    }

    private class UtcDateTimeConverter : ValueConverter<DateTime, DateTime>
    {
        public UtcDateTimeConverter()
            : base(v => v.ToUniversalTime(), v => DateTime.SpecifyKind(v, DateTimeKind.Utc)) { }
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // ---------- Users ----------
        modelBuilder.Entity<User>(e =>
        {
            e.Property(u => u.FullName).HasMaxLength(100).IsRequired();
            e.Property(u => u.Email).HasMaxLength(256).IsRequired();
            e.HasIndex(u => u.Email).IsUnique();          // no two accounts with one email
            e.Property(u => u.PasswordHash).IsRequired();
            e.Property(u => u.PhoneNumber).HasMaxLength(20);
            e.Property(u => u.Role).HasConversion<string>().HasMaxLength(20); // stored as "Admin", not 2
        });

        // ---------- Restaurants ----------
        modelBuilder.Entity<Restaurant>(e =>
        {
            e.Property(r => r.Name).HasMaxLength(150).IsRequired();
            e.Property(r => r.CuisineCategory).HasMaxLength(50).IsRequired();
            e.Property(r => r.DeliveryFee).HasPrecision(10, 2);
            e.HasIndex(r => r.Name);
            e.HasIndex(r => r.CuisineCategory);

            e.HasOne(r => r.Owner)
             .WithMany(u => u.OwnedRestaurants)
             .HasForeignKey(r => r.OwnerId)
             .OnDelete(DeleteBehavior.Restrict);
        });

        // ---------- MenuItems ----------
        modelBuilder.Entity<MenuItem>(e =>
        {
            e.Property(m => m.Title).HasMaxLength(150).IsRequired();
            e.Property(m => m.Description).HasMaxLength(1000);
            e.Property(m => m.Price).HasPrecision(10, 2);
            e.Property(m => m.ImageUrl).HasMaxLength(500);

            e.HasOne(m => m.Restaurant)
             .WithMany(r => r.MenuItems)
             .HasForeignKey(m => m.RestaurantId)
             .OnDelete(DeleteBehavior.Cascade);
        });

        // ---------- Orders ----------
        modelBuilder.Entity<Order>(e =>
        {
            e.Property(o => o.TotalPrice).HasPrecision(10, 2);
            e.Property(o => o.DeliveryAddress).HasMaxLength(300).IsRequired();
            e.Property(o => o.Status).HasConversion<string>().HasMaxLength(20);

            // Restrict (not Cascade): SQL Server rejects two cascade paths to the same table
            e.HasOne(o => o.Customer)
             .WithMany(u => u.Orders)
             .HasForeignKey(o => o.CustomerId)
             .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(o => o.Restaurant)
             .WithMany(r => r.Orders)
             .HasForeignKey(o => o.RestaurantId)
             .OnDelete(DeleteBehavior.Restrict);
        });

        // ---------- OrderItems ----------
        modelBuilder.Entity<OrderItem>(e =>
        {
            e.Property(i => i.UnitPrice).HasPrecision(10, 2);
            e.ToTable(t => t.HasCheckConstraint("CK_OrderItem_Quantity", "[Quantity] > 0"));

            e.HasOne(i => i.Order)
             .WithMany(o => o.OrderItems)
             .HasForeignKey(i => i.OrderId)
             .OnDelete(DeleteBehavior.Cascade);

            e.HasOne(i => i.MenuItem)
             .WithMany()
             .HasForeignKey(i => i.MenuItemId)
             .OnDelete(DeleteBehavior.Restrict);
        });

        // ---------- Reviews ----------
        modelBuilder.Entity<Review>(e =>
        {
            e.Property(r => r.Comment).HasMaxLength(1000);
            e.ToTable(t => t.HasCheckConstraint("CK_Review_Rating", "[Rating] BETWEEN 1 AND 5"));

            // One review per order
            e.HasIndex(r => r.OrderId).IsUnique();
            e.HasOne(r => r.Order)
             .WithOne(o => o.Review)
             .HasForeignKey<Review>(r => r.OrderId)
             .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(r => r.Customer)
             .WithMany(u => u.Reviews)
             .HasForeignKey(r => r.CustomerId)
             .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(r => r.Restaurant)
             .WithMany(rest => rest.Reviews)
             .HasForeignKey(r => r.RestaurantId)
             .OnDelete(DeleteBehavior.Restrict);
        });
    }
}
