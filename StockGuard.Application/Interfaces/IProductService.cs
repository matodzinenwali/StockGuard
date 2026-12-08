
using StockGuard.Application.DTOs.Products;

namespace StockGuard.Application.Interfaces;

public interface IProductService
{
    Task<IReadOnlyList<ProductResponseDto>> GetAllProductsAsync();
    Task<ProductResponseDto?> GetProductByIdAsync(int id);
    Task<ProductResponseDto> CreateProductAsync(CreateProductRequestDto createProductRequestDto);
    Task<ProductResponseDto?> UpdateProductAsync(
    int id,
    UpdateProductRequestDto updateProductRequestDto);
    Task<bool> DeactivateProductAsync(int id);
}
