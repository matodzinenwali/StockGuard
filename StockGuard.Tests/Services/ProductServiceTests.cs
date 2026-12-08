using Moq;
using StockGuard.Application.DTOs.Products;
using StockGuard.Application.Interfaces;
using StockGuard.Application.Services;
using StockGuard.Domain;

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

    [Fact]
    public async Task CreateProductAsync_ShouldCreateAndReturnProduct()
    {
        var product = new Product
        {
            Name = "Monitor",
            Description = "27-inch smart gaming monitor",
            Price = 8500,
            StockQuantity = 17
        };

        //It.IsAny<Product>() tells Moq to accept any Product object passed to that method.
        _mockProductRepository
            .Setup(repo => repo.AddProductAsync(It.IsAny<Product>()))
            .Returns(Task.CompletedTask);

        _mockProductRepository
            .Setup(repo => repo.SaveChangesAsync())
            .Returns(Task.CompletedTask);

        _mockProductRepository
            .Setup(repo => repo.AddProductAsync(It.IsAny<Product>()))
            .Callback<Product>(p => p.ProductId = 1)
            .Returns(Task.CompletedTask);

        var result = await _productService.CreateProductAsync(new CreateProductRequestDto
        {
            Name = product.Name,
            Description = product.Description,
            Price = product.Price,
            StockQuantity = product.StockQuantity
        });

        Assert.NotNull(result);
        Assert.Equal("Monitor", result.Name);
        Assert.Equal("27-inch smart gaming monitor", result.Description);
        Assert.Equal(8500, result.Price);
        Assert.Equal(17, result.StockQuantity);
        Assert.IsType<ProductResponseDto>(result);
        Assert.Equal(1, result.ProductId);

        _mockProductRepository.Verify(
            repo => repo.AddProductAsync(It.IsAny<Product>()),
            Times.Once);

        _mockProductRepository.Verify(
            repo => repo.SaveChangesAsync(),
            Times.Once);
    }

    [Fact]
    public async Task UpdateProductAsync_ShouldUpdateAndReturnProduct()
    {
        var existingProduct = new Product
        {
            ProductId = 1,
            Name = "Old Motherboard",
            Description = "Old description",
            Price = 2000,
            StockQuantity = 10
        };

        _mockProductRepository
            .Setup(repo => repo.GetProductByIdAsync(1))
            .ReturnsAsync(existingProduct);

        var result = await _productService.UpdateProductAsync(1, new UpdateProductRequestDto
        {
            Name = "Motherboard",
            Description = "High-performance ATX gaming motherboard featuring an AM5 socket, DDR5 memory support up to 7200MHz.",
            Price = 2450,
            StockQuantity = 23
        });

        _mockProductRepository.Verify(
            repo => repo.SaveChangesAsync(),
            Times.Once);

        Assert.IsType<ProductResponseDto>(result);
        Assert.Equal("Motherboard", existingProduct.Name);
        Assert.Equal("High-performance ATX gaming motherboard featuring an AM5 socket, DDR5 memory support up to 7200MHz.", existingProduct.Description);
        Assert.Equal(2450, existingProduct.Price);
        Assert.Equal(23, existingProduct.StockQuantity);
        Assert.Equal(1, existingProduct.ProductId);
    }

    [Fact]
    public async Task UpdateProductAsync_ShouldReturnNull_WhenProductDoesNotExist()
    {
        _mockProductRepository
            .Setup(repo => repo.GetProductByIdAsync(0))
            .ReturnsAsync((Product?)null);

        var result = await _productService.UpdateProductAsync(0, new UpdateProductRequestDto { });

        _mockProductRepository.Verify(
            repo => repo.SaveChangesAsync(),
            Times.Never);

        Assert.Null(result);
    }

    [Fact]
    public async Task DeactivateProductAsync_ShouldReturnTrue_WhenProductExists()
    {
        var existingProduct = new Product
        {
            IsActive = true
        };

        _mockProductRepository
            .Setup(repo => repo.GetProductByIdAsync(1))
            .ReturnsAsync(existingProduct);

        var result = await _productService.DeactivateProductAsync(1);

        _mockProductRepository.Verify(
            repo => repo.SaveChangesAsync(),
            Times.Once);

        Assert.False(existingProduct.IsActive);
        Assert.True(result);
    }

    [Fact]
    public async Task DeactivateProductAsync_ShouldReturnFalse_WhenProductDoesNotExist()
    {
        _mockProductRepository
            .Setup(repo => repo.GetProductByIdAsync(0))
            .ReturnsAsync((Product?)null);

        var result = await _productService.DeactivateProductAsync(0);

        _mockProductRepository.Verify(
            repo => repo.SaveChangesAsync(),
            Times.Never);

        Assert.False(result);
    }
}
