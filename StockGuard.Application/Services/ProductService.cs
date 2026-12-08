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

    public async Task<ProductResponseDto> CreateProductAsync(CreateProductRequestDto createProductRequestDto)
    {
        // 1. Convert request DTO into Product entity
        Product product = new Product
        {
            Name = createProductRequestDto.Name,
            Description = createProductRequestDto.Description,
            Price = createProductRequestDto.Price,
            StockQuantity = createProductRequestDto.StockQuantity
        };


        // 2. Pass Product entity to repository and save it
        await productRepository.AddProductAsync(product);
        await productRepository.SaveChangesAsync();

        // 3. Convert saved Product entity into ProductResponseDto and return
        ProductResponseDto productResponseDto = new ProductResponseDto 
        {
            ProductId = product.ProductId,
            Name = product.Name,
            Description = product.Description,
            Price = product.Price,
            StockQuantity = product.StockQuantity,
            IsActive = product.IsActive
        };

        return productResponseDto;
    }

    public async Task<ProductResponseDto?> UpdateProductAsync(
        int id,
        UpdateProductRequestDto updateProductRequestDto)
        {
            var product = await productRepository.GetProductByIdAsync(id);

            if (product == null)
                return null;

            // Update the tracked product entity
            product.Name = updateProductRequestDto.Name;
            product.Description = updateProductRequestDto.Description;
            product.Price = updateProductRequestDto.Price;
            product.StockQuantity = updateProductRequestDto.StockQuantity;

            // Persist changes to the database
            await productRepository.SaveChangesAsync();

            // Return the updated product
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

    public async Task<bool> DeactivateProductAsync(int id)
    {
        var product = await productRepository.GetProductByIdAsync(id);

        if (product == null)
            return false;
        
        product.IsActive = false;
        await productRepository.SaveChangesAsync();
        return true;
    }
}
