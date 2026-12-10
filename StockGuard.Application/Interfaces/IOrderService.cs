
using StockGuard.Application.DTOs.Orders;

namespace StockGuard.Application.Interfaces;

 public interface IOrderService
{
    Task<OrderResponseDto> CreateOrderAsync(CreateOrderRequestDto request);
}
