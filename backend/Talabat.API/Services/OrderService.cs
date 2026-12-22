using Microsoft.EntityFrameworkCore;
using Talabat.API.Common;
using Talabat.API.Data;
using Talabat.API.DTOs.Common;
using Talabat.API.DTOs.Orders;
using Talabat.API.Models.Entities;
using Talabat.API.Models.Enums;
using Talabat.API.Services.Interfaces;

namespace Talabat.API.Services;

public class OrderService : IOrderService
{
    private readonly AppDbContext _db;

    // The only legal moves for staff. Anything else is rejected.
    private static readonly Dictionary<OrderStatus, OrderStatus> NextStatus = new()
    {
        [OrderStatus.Pending] = OrderStatus.Preparing,
        [OrderStatus.Preparing] = OrderStatus.OutForDelivery,
        [OrderStatus.OutForDelivery] = OrderStatus.Delivered
    };

    public OrderService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<OrderDto> CreateAsync(int customerId, CreateOrderDto dto)
    {
        var restaurant = await _db.Restaurants.AsNoTracking()
                             .FirstOrDefaultAsync(r => r.RestaurantId == dto.RestaurantId)
                         ?? throw new NotFoundException("Restaurant not found.");

        if (!restaurant.IsActive)
            throw new BadRequestException("This restaurant is not accepting orders right now.");

        // If the same item is sent twice, merge it into one line
        var lines = dto.Items
            .GroupBy(i => i.MenuItemId)
            .Select(g => new { MenuItemId = g.Key, Quantity = g.Sum(x => x.Quantity) })
            .ToList();

        var ids = lines.Select(l => l.MenuItemId).ToList();
        var menuItems = await _db.MenuItems
            .Where(m => ids.Contains(m.MenuItemId))
            .ToDictionaryAsync(m => m.MenuItemId);

        var order = new Order
        {
            CustomerId = customerId,          // from the token, never from the body
            RestaurantId = restaurant.RestaurantId,
            DeliveryAddress = dto.DeliveryAddress.Trim(),
            Status = OrderStatus.Pending
        };

        decimal subtotal = 0;
        foreach (var line in lines)
        {
            if (!menuItems.TryGetValue(line.MenuItemId, out var menu))
                throw new NotFoundException($"Menu item {line.MenuItemId} not found.");

            if (menu.RestaurantId != restaurant.RestaurantId)
                throw new BadRequestException("All items must belong to the same restaurant.");

            if (!menu.IsAvailable)
                throw new BadRequestException($"'{menu.Title}' is not available right now.");

            // Price comes from the database, never from the client
            order.OrderItems.Add(new OrderItem
            {
                MenuItemId = menu.MenuItemId,
                Quantity = line.Quantity,
                UnitPrice = menu.Price
            });
            subtotal += menu.Price * line.Quantity;
        }

        order.TotalPrice = subtotal + restaurant.DeliveryFee;

        _db.Orders.Add(order);
        await _db.SaveChangesAsync();

        return await LoadDtoAsync(order.OrderId);
    }

    public async Task<PagedResult<OrderDto>> GetMyOrdersAsync(int customerId, OrderQueryDto query)
    {
        var orders = _db.Orders.AsNoTracking().Where(o => o.CustomerId == customerId);
        return await PageAsync(orders, query);
    }

    public async Task<OrderDto> GetByIdAsync(int orderId, int userId, bool isAdmin)
    {
        var access = await _db.Orders.AsNoTracking()
            .Where(o => o.OrderId == orderId)
            .Select(o => new { o.CustomerId, OwnerId = o.Restaurant.OwnerId })
            .FirstOrDefaultAsync()
            ?? throw new NotFoundException("Order not found.");

        // Allowed: the customer who placed it, the restaurant's owner, or an admin
        if (!isAdmin && access.CustomerId != userId && access.OwnerId != userId)
            throw new ForbiddenException("You cannot view this order.");

        return await LoadDtoAsync(orderId);
    }

    public async Task<PagedResult<OrderDto>> GetIncomingAsync(int userId, bool isAdmin, OrderQueryDto query)
    {
        var orders = _db.Orders.AsNoTracking().AsQueryable();

        // A restaurant owner only sees orders of their own restaurants
        if (!isAdmin)
            orders = orders.Where(o => o.Restaurant.OwnerId == userId);

        if (query.RestaurantId.HasValue)
            orders = orders.Where(o => o.RestaurantId == query.RestaurantId.Value);

        return await PageAsync(orders, query);
    }

    public async Task<OrderDto> CancelAsync(int orderId, int customerId)
    {
        var order = await _db.Orders.FirstOrDefaultAsync(o => o.OrderId == orderId && o.CustomerId == customerId)
                    ?? throw new NotFoundException("Order not found.");   // not yours = same answer as missing

        if (order.Status != OrderStatus.Pending)
            throw new BadRequestException("Only Pending orders can be cancelled.");

        await ChangeStatusAsync(order, OrderStatus.Cancelled);

        return await LoadDtoAsync(orderId);
    }

    public async Task<OrderDto> UpdateStatusAsync(int orderId, OrderStatus newStatus, int userId, bool isAdmin)
    {
        var order = await _db.Orders.Include(o => o.Restaurant)
                        .FirstOrDefaultAsync(o => o.OrderId == orderId)
                    ?? throw new NotFoundException("Order not found.");

        if (!isAdmin && order.Restaurant.OwnerId != userId)
            throw new ForbiddenException("You do not own this restaurant.");

        if (!NextStatus.TryGetValue(order.Status, out var allowed) || allowed != newStatus)
            throw new BadRequestException($"Cannot change an order from {order.Status} to {newStatus}.");

        await ChangeStatusAsync(order, newStatus);

        return await LoadDtoAsync(orderId);
    }

    // Updates only if the status is still the one we checked, so a customer cancelling and
    // a restaurant accepting at the same moment cannot both succeed
    private async Task ChangeStatusAsync(Order order, OrderStatus newStatus)
    {
        var changed = await _db.Orders
            .Where(o => o.OrderId == order.OrderId && o.Status == order.Status)
            .ExecuteUpdateAsync(s => s.SetProperty(o => o.Status, newStatus));

        if (changed == 0)
            throw new ConflictException("The order status has just changed. Refresh and try again.");
    }

    private async Task<OrderDto> LoadDtoAsync(int orderId)
    {
        return await _db.Orders.AsNoTracking()
            .Where(o => o.OrderId == orderId)
            .Select(OrderDto.Projection)
            .FirstAsync();
    }

    private static async Task<PagedResult<OrderDto>> PageAsync(IQueryable<Order> orders, OrderQueryDto query)
    {
        if (query.Status.HasValue)
            orders = orders.Where(o => o.Status == query.Status.Value);

        var total = await orders.CountAsync();
        var items = await orders
            .OrderByDescending(o => o.CreatedAt).ThenByDescending(o => o.OrderId)
            .Skip((query.Page - 1) * query.PageSize)
            .Take(query.PageSize)
            .Select(OrderDto.Projection)
            .ToListAsync();

        return new PagedResult<OrderDto>(items, query.Page, query.PageSize, total);
    }
}