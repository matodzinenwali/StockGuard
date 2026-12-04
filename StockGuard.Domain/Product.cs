namespace StockGuard.Domain;
public class Product
{
	public string? Name { get; set; }
	public int AvailableStock { get; set; }
	public Product()
	{
	}

	public bool CanPurchase(int quantity)
	{
		return quantity > 0 && quantity <= AvailableStock;
	}
}
