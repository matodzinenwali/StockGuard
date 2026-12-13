namespace StockGuard.Domain;

public class Order
{
    public int OrderId { get; set; }
    public DateTime CreatedAt { get; set; }
    public decimal TotalAmount { get; set; }


    public List<OrderItem> OrderItems { get; set; } = [];

}
