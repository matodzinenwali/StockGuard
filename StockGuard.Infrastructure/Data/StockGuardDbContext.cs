using Microsoft.EntityFrameworkCore;
using StockGuard.Domain;

namespace StockGuard.Infrastructure.Data;

public class StockGuardDbContext : DbContext
{
    public StockGuardDbContext(
        DbContextOptions<StockGuardDbContext> options) : base(options) { }

    public DbSet<Product>Pproducts => Set<Product>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Order>()
        .HasMany(o => o.OrderItems)
        .WithOne(oi => oi.Order)
        .HasForeignKey(oi => oi.OrderId);

        modelBuilder.Entity<OrderItem>()
            .HasOne(o => o.Product)
            .WithMany()
            .HasForeignKey(oi => oi.ProductId);
    }
}
