
using Moq;
using StockGuard.Application.DTOs.Orders;
using StockGuard.Application.Interfaces;
using StockGuard.Application.Services;
using StockGuard.Domain;

namespace StockGuard.Tests.Services;

public class OrderServiceTests
{
    private readonly Mock<IOrderRepository> _mockOrderRepository;
    private readonly OrderService _orderService;
    private readonly Mock<IProductRepository> _mockProductRepository;

    public OrderServiceTests()
    {
        _mockOrderRepository = new Mock<IOrderRepository>();
        _mockProductRepository = new Mock<IProductRepository>();
        _orderService = new OrderService(_mockOrderRepository.Object, _mockProductRepository.Object);
    }

    [Fact]
    public async Task CreateOrderAsync_ShouldCreateAndReturnOrder()
    {
        // Arrange
        var product1 = new Product
        {
            ProductId = 501,
            Name = "Keyboard",
            Price = 149.99m,
            StockQuantity = 10,
            IsActive = true
        };

        var product2 = new Product
        {
            ProductId = 502,
            Name = "Monitor",
            Price = 850.00m,
            StockQuantity = 5,
            IsActive = true
        };

        var product3 = new Product
        {
            ProductId = 503,
            Name = "Mouse",
            Price = 24.50m,
            StockQuantity = 20,
            IsActive = true
        };

        _mockProductRepository
            .Setup(repo => repo.GetProductByIdAsync(501))
            .ReturnsAsync(product1);

        _mockProductRepository
            .Setup(repo => repo.GetProductByIdAsync(502))
            .ReturnsAsync(product2);

        _mockProductRepository
            .Setup(repo => repo.GetProductByIdAsync(503))
            .ReturnsAsync(product3);

        _mockOrderRepository
            .Setup(repo => repo.AddOrderAsync(It.IsAny<Order>()))
            .Callback<Order>(order => order.OrderId = 101)
            .Returns(Task.CompletedTask);

        _mockOrderRepository
            .Setup(repo => repo.SaveChangesAsync())
            .Returns(Task.CompletedTask);

        var request = new CreateOrderRequestDto
        {
            OrderItems =
            [
                new CreateOrderItemRequestDto { ProductId = 501, Quantity = 2 },
                new CreateOrderItemRequestDto { ProductId = 502, Quantity = 1 },
                new CreateOrderItemRequestDto { ProductId = 503, Quantity = 5 }
            ]
        };

        // Act
        var result = await _orderService.CreateOrderAsync(request);

        // Assert
        Assert.Equal(101, result.OrderId);
        Assert.Equal(1272.48m, result.TotalAmount);
        Assert.Equal(3, result.OrderItems.Count);

        Assert.Equal(299.98m, result.OrderItems[0].Subtotal);
        Assert.Equal(850.00m, result.OrderItems[1].Subtotal);
        Assert.Equal(122.50m, result.OrderItems[2].Subtotal);

        Assert.Equal(8, product1.StockQuantity);
        Assert.Equal(4, product2.StockQuantity);
        Assert.Equal(15, product3.StockQuantity);

        _mockOrderRepository.Verify(
            repo => repo.AddOrderAsync(It.IsAny<Order>()), Times.Once);

        _mockOrderRepository.Verify(
            repo => repo.SaveChangesAsync(), Times.Once);
    }
}
