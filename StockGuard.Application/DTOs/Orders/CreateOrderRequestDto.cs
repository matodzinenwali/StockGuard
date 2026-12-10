
namespace StockGuard.Application.DTOs.Orders;

public class CreateOrderRequestDto
{
    public List<CreateOrderItemRequestDto> OrderItems { get; set; } = [];
}
