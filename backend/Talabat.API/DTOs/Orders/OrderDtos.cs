using System.ComponentModel.DataAnnotations;
using System.Linq.Expressions;
using Talabat.API.Models.Entities;
using Talabat.API.Models.Enums;

namespace Talabat.API.DTOs.Orders;

// ---------- Requests ----------

public class CreateOrderItemDto
{
    [Range(1, int.MaxValue)]
    public int MenuItemId { get; set; }

    [Range(1, 50)]
    public int Quantity { get; set; }
}

// Note: no price and no customer id here. The server reads both itself.
public class CreateOrderDto
{
    [Range(1, int.MaxValue)]
    public int RestaurantId { get; set; }

    [Required, StringLength(300, MinimumLength = 5)]
    public string DeliveryAddress { get; set; } = string.Empty;

    [Required, MinLength(1, ErrorMessage = "An order needs at least one item.")]
    public List<CreateOrderItemDto> Items { get; set; } = new();
}

// GET /api/orders?status=Pending&restaurantId=1&page=1&pageSize=10
public class OrderQueryDto
{
    public OrderStatus? Status { get; set; }
    public int? RestaurantId { get; set; }

    [Range(1, int.MaxValue)]
    public int Page { get; set; } = 1;

    [Range(1, 100)]
    public int PageSize { get; set; } = 10;
}

public class UpdateOrderStatusDto
{
    [Required, EnumDataType(typeof(OrderStatus))]
    public OrderStatus? Status { get; set; }
}

// ---------- Responses ----------

public class OrderItemDto
{
    public int OrderItemId { get; set; }
    public int MenuItemId { get; set; }
    public string Title { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal LineTotal { get; set; }
}

// The customer's own review, shown on the order after it is submitted
public class OrderReviewDto
{
    public int Rating { get; set; }
    public string? Comment { get; set; }
}

public class OrderDto
{
    public int OrderId { get; set; }
    public int CustomerId { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public int RestaurantId { get; set; }
    public string RestaurantName { get; set; } = string.Empty;
    public decimal Subtotal { get; set; }
    public decimal DeliveryFee { get; set; }
    public decimal TotalPrice { get; set; }
    public string DeliveryAddress { get; set; } = string.Empty;
    public OrderStatus Status { get; set; }
    public DateTime CreatedAt { get; set; }
    public bool HasReview { get; set; }
    public OrderReviewDto? Review { get; set; }
    public List<OrderItemDto> Items { get; set; } = new();

    // An Expression (not a normal method) so EF Core turns it into SQL
    // and loads only these columns, in one query.
    public static readonly Expression<Func<Order, OrderDto>> Projection = o => new OrderDto
    {
        OrderId = o.OrderId,
        CustomerId = o.CustomerId,
        CustomerName = o.Customer.FullName,
        RestaurantId = o.RestaurantId,
        RestaurantName = o.Restaurant.Name,
        Subtotal = o.OrderItems.Sum(i => i.UnitPrice * i.Quantity),
        // The fee is not stored on Order, so derive it: total minus the items
        DeliveryFee = o.TotalPrice - o.OrderItems.Sum(i => i.UnitPrice * i.Quantity),
        TotalPrice = o.TotalPrice,
        DeliveryAddress = o.DeliveryAddress,
        Status = o.Status,
        CreatedAt = o.CreatedAt,
        HasReview = o.Review != null,
        Review = o.Review == null ? null : new OrderReviewDto { Rating = o.Review.Rating, Comment = o.Review.Comment },
        Items = o.OrderItems.Select(i => new OrderItemDto
        {
            OrderItemId = i.OrderItemId,
            MenuItemId = i.MenuItemId,
            Title = i.MenuItem.Title,
            Quantity = i.Quantity,
            UnitPrice = i.UnitPrice,
            LineTotal = i.UnitPrice * i.Quantity
        }).ToList()
    };
}
