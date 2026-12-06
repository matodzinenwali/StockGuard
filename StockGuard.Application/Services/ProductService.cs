using StockGuard.Application.DTOs.Products;
using StockGuard.Application.Interfaces;
using StockGuard.Domain;

namespace StockGuard.Application.Services;

public class ProductService(IProductRepository productRepository) : IProductService
{
    public async Task<IReadOnlyList<ProductResponseDto>> GetAllProductsAsync()
    {
        var products = await productRepository.GetAllProductsAsync();

        var productDtos = products.Select(product => new ProductResponseDto
        {
            ProductId = product.ProductId,
            Name = product.Name,
            Description = product.Description,
            Price = product.Price,
            StockQuantity = product.StockQuantity,
            IsActive = product.IsActive
        }).ToList();

        return productDtos;
    }

    public async Task<ProductResponseDto?> GetProductByIdAsync(int id)
    {
        var product = await productRepository.GetProductByIdAsync(id);

        if (product == null)
            return null;

        return new ProductResponseDto
        {
            ProductId = product.ProductId,
            Name = product.Name,
            Description = product.Description,
            Price = product.Price,
            StockQuantity = product.StockQuantity,
            IsActive = product.IsActive
        };
    }
}
