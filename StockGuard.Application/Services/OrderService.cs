
using StockGuard.Application.DTOs.Orders;
using StockGuard.Application.Interfaces;
using StockGuard.Domain;

namespace StockGuard.Application.Services;

public class OrderService(IOrderRepository orderRepository, IProductRepository productRepository) : IOrderService
{

    public async Task<OrderResponseDto> CreateOrderAsync(CreateOrderRequestDto request)
    {
        if (request == null || request.OrderItems == null || request.OrderItems.Count == 0)
            throw new ArgumentException("An order must contain at least one item.");

        Order order = new Order
        {
            CreatedAt = DateTime.UtcNow,
            OrderItems = []
        };

        foreach (var item in request.OrderItems)
        {
            if (item.Quantity <= 0)
                throw new ArgumentException("Quantity must be greater than zero.");

            var product = await productRepository.GetProductByIdAsync(item.ProductId);

            if (product == null)
                throw new KeyNotFoundException("Product not found.");

            if (!product.CanPurchase(item.Quantity))
                throw new InvalidOperationException("Product cannot be purchased.");

            OrderItem orderItem = new OrderItem
            {
                ProductId = product.ProductId,
                Quantity = item.Quantity,
                UnitPrice = product.Price
            };

            order.OrderItems.Add(orderItem);

            product.StockQuantity -= item.Quantity;
        }

        decimal totalAmount = order.OrderItems.Sum(item =>
            item.Quantity * item.UnitPrice);

        order.TotalAmount = totalAmount;

        await orderRepository.AddOrderAsync(order);
        await orderRepository.SaveChangesAsync();

        return new OrderResponseDto
        {
            OrderId = order.OrderId,
            CreatedAt = order.CreatedAt,
            TotalAmount = totalAmount,

            OrderItems = order.OrderItems.Select(item => new OrderItemResponseDto
            {
                ProductId = item.ProductId,
                Quantity = item.Quantity,
                UnitPrice = item.UnitPrice,
                Subtotal = item.Quantity * item.UnitPrice
            }).ToList()
        };
    }

}
