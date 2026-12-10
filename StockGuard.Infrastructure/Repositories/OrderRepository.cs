
using StockGuard.Application.Interfaces;
using StockGuard.Domain;
using StockGuard.Infrastructure.Data;

namespace StockGuard.Infrastructure.Repositories;

public class OrderRepository(StockGuardDbContext db) : IOrderRepository
{
    public async Task AddOrderAsync(Order order)
    {
        await db.Orders.AddAsync(order);
    }

    public async Task SaveChangesAsync()
    {
        await db.SaveChangesAsync();
    }
}
