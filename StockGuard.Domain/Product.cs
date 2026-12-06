using System.ComponentModel.DataAnnotations;

namespace StockGuard.Domain;
public class Product
{
	public int ProductId { get; set; }
	[MaxLength(150)]
	public string Name { get; set; } = string.Empty;
	[MaxLength(500)]
	public string? Description { get; set; }
	[Range(typeof(decimal), "0.01", "999999999.99")]
	public decimal Price { get; set; }
    [Range(0, int.MaxValue)]
    public int StockQuantity { get; set; }
	public byte[] RowVersion { get; set; } = [];
    public bool IsActive { get; set; } = true;
	public DateTime CreatedAt { get; set; } = DateTime.Now;

	public bool CanPurchase(int quantity)
	{
		return IsActive && quantity > 0 && quantity <= StockQuantity;
	}
}
