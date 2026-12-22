using Talabat.API.Common;
using Talabat.API.DTOs.Common;
using Talabat.API.DTOs.Orders;
using Talabat.API.Models.Enums;

namespace Talabat.API.Services.Interfaces;

public interface IOrderService
{
    Task<OrderDto> CreateAsync(int customerId, CreateOrderDto dto);
    Task<PagedResult<OrderDto>> GetMyOrdersAsync(int customerId, OrderQueryDto query);
    Task<OrderDto> GetByIdAsync(int orderId, int userId, bool isAdmin);
    Task<PagedResult<OrderDto>> GetIncomingAsync(int userId, bool isAdmin, OrderQueryDto query);
    Task<OrderDto> CancelAsync(int orderId, int customerId);
    Task<OrderDto> UpdateStatusAsync(int orderId, OrderStatus newStatus, int userId, bool isAdmin);
}