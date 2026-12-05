using StockGuard.Domain;
using System.ComponentModel.DataAnnotations;

public class OrderItem
{
    public int OrderItemId { get; set; }
    public int OrderId { get; set; } 
    public int ProductId { get; set; }
    [Range(1, int.MaxValue)]
    public int Quantity { get; set; }
    [Range(typeof(decimal), "0.01", "999999999.99")]
    public decimal UnitPrice { get; set; }

    public Order Order { get; set; } = null!;
    public Product Product { get; set; } = null!;
}
