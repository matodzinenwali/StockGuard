
using StockGuard.Domain;

namespace StockGuard.Application.Interfaces;

public interface IOrderRepository
{
    Task AddOrderAsync(Order order);
    Task SaveChangesAsync();
}
