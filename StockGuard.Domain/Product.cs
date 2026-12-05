using System.ComponentModel.DataAnnotations;
using System.Data;

namespace StockGuard.Domain;
public class Product
{
	public int ProductId { get; set; }
	public string Name { get; set; } = string.Empty;
	public string? Description { get; set; }
	[Range(typeof(decimal), "0.01", "999999999.99")]
	public decimal Price { get; set; }
    [Range(0, int.MaxValue)]
    public int StockQuantity { get; set; }
	[Timestamp]
	public byte[] RowVersion { get; set; } = [];
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; }

	public bool CanPurchase(int quantity)
	{
		return IsActive && quantity > 0 && quantity <= StockQuantity;
	}
}
