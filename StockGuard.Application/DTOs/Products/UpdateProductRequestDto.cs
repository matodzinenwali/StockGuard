
using System.ComponentModel.DataAnnotations;

namespace StockGuard.Application.DTOs.Products;

public class UpdateProductRequestDto
{
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;
    [MaxLength(500)]
    public string? Description { get; set; }
    [Range(typeof(decimal), "0.01", "999999999.99")]
    public decimal Price { get; set; }
    [Range(0, int.MaxValue)]
    public int StockQuantity { get; set; }
}
