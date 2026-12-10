
using System.ComponentModel.DataAnnotations;

namespace StockGuard.Application.DTOs.Orders;

public class OrderItemResponseDto
{
    public int ProductId { get; set; }
    [Range(1, int.MaxValue)]
    public int Quantity { get; set; }
    [Range(typeof(decimal), "0.01", "999999999.99")]
    public decimal UnitPrice { get; set; }
    [Range(typeof(decimal), "0.01", "999999999.99")]
    public decimal Subtotal { get; set; }
}
