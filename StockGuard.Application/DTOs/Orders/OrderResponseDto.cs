
using System.ComponentModel.DataAnnotations;

namespace StockGuard.Application.DTOs.Orders;

public class OrderResponseDto
{
    public int OrderId { get; set; }
    public DateTime CreatedAt { get; set; }
    public List<OrderItemResponseDto> OrderItems { get; set; } = [];
    [Range(typeof(decimal), "0.01", "999999999.99")]
    public decimal TotalAmount { get; set; }
}
