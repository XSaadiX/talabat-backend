namespace Talabat.API.Models.Entities;

public class OrderItem
{
    public int OrderItemId { get; set; }

    public int OrderId { get; set; }
    public Order Order { get; set; } = null!;

    public int MenuItemId { get; set; }
    public MenuItem MenuItem { get; set; } = null!;

    public int Quantity { get; set; }

    // Price at the moment of ordering, so later menu price changes don't alter old orders
    public decimal UnitPrice { get; set; }
}
