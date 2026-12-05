using StockGuard.Application.Interfaces;
using StockGuard.Domain;
using StockGuard.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace StockGuard.Infrastructure.Repositories;

/*
 * This repository handles product-related database operations using EF Core.
 *
 * AsNoTracking() is used when retrieving all products because these are
 * read-only operations, so we don't need EF Core to track changes.
 *
 * Adding a product and saving changes are kept separate intentionally.
 * AddProductAsync() only tells EF Core that a new product should be inserted.
 * SaveChangesAsync() actually commits pending changes to the database.
 * This allows us to group multiple related operations, such as creating
 * an order and updating stock, before saving everything together.
 *
 * Database operations are asynchronous to avoid blocking the request
 * thread while waiting for the database to respond.
 */
public class ProductRepository(StockGuardDbContext db) : IProductRepository
{
    public async Task<IReadOnlyList<Product>> GetAllProductsAsync()
    {
        return await db.Products
            .AsNoTracking()
            .ToListAsync();
    }

    public async Task<Product?> GetProductByIdAsync(int id)
    {
        return await db.Products
            .FirstOrDefaultAsync(p => p.ProductId == id);
    }

    public async Task AddProductAsync(Product product)
    {
        await db.Products.AddAsync(product);
    }

    public async Task SaveChangesAsync()
    {
        await db.SaveChangesAsync();
    }
}
