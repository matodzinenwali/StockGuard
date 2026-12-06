using Moq;
using StockGuard.Application.DTOs.Products;
using StockGuard.Application.Interfaces;
using StockGuard.Application.Services;
using StockGuard.Domain;
using Xunit;

namespace StockGuard.Tests.Services;

public class ProductServiceTests
{
    private readonly Mock<IProductRepository> _mockProductRepository;
    private readonly ProductService _productService;

    public ProductServiceTests()
    {
        _mockProductRepository = new Mock<IProductRepository>();

        _productService = new ProductService(
            _mockProductRepository.Object);
    }

    [Fact]
    public async Task GetAllProductsAsync_ShouldReturnMappedProducts()
    {
        var products = new List<Product>
        {
            new Product
            {
                Name = "Laptop",
                Description = "Gaming laptop",
                Price = 15000,
                StockQuantity = 10
            },
            new Product
            {
                Name = "Keyboard",
                Description = "Mechanical keyboard",
                Price = 1200,
                StockQuantity = 20
            }
        };

        _mockProductRepository
        .Setup(repo => repo.GetAllProductsAsync())
        .ReturnsAsync(products);

       var result = await _productService.GetAllProductsAsync();

        Assert.Equal(2, result.Count);
        Assert.Equal("Laptop", result[0].Name);
        Assert.Equal("Gaming laptop", result[0].Description);
        Assert.IsType<ProductResponseDto>(result[0]);
        Assert.Equal("Keyboard", result[1].Name);
        Assert.Equal(1200, result[1].Price);
    }

    [Fact]
    public async Task GetAllProductsAsync_ShouldReturnEmptyList_WhenNoProductsExist()
    {
        var products = new List<Product>();

        _mockProductRepository
        .Setup(repo => repo.GetAllProductsAsync())
        .ReturnsAsync(products);

        var result = await _productService.GetAllProductsAsync();

        Assert.Empty(result);
    }

    [Fact]
    public async Task GetProductByIdAsync_ShouldReturnMappedProduct_WhenProductExists()
    {
        var product = new Product
        {
            ProductId = 1,
            Name = "Laptop",
            Description = "Gaming laptop",
            Price = 15000,
            StockQuantity = 15
        };

        _mockProductRepository
        .Setup(repo => repo.GetProductByIdAsync(1))
        .ReturnsAsync(product);

        var result = await _productService.GetProductByIdAsync(1);

        Assert.NotNull(result);
        Assert.Equal(1, result.ProductId);
        Assert.Equal("Laptop", result.Name);
        Assert.Equal("Gaming laptop", result.Description);
        Assert.Equal(15000, result.Price);
        Assert.Equal(15, result.StockQuantity);
        Assert.IsType<ProductResponseDto>(result);
    }

    [Fact]
    public async Task GetProductByIdAsync_ShouldReturnNull_WhenNoProductExists()
    {
        _mockProductRepository
            .Setup(repo => repo.GetProductByIdAsync(0))
            .ReturnsAsync((Product?)null);

        var result = await _productService.GetProductByIdAsync(0);

        Assert.Null(result);
    }
}
