using Microsoft.EntityFrameworkCore;
using StockGuard.Application.Interfaces;
using StockGuard.Application.Services;
using StockGuard.Infrastructure.Data;
using StockGuard.Infrastructure.Repositories;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddControllers();

builder.Services.AddOpenApi();

builder.Services.AddDbContext<StockGuardDbContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("StockGuardDb")));

// Scoped: creates one repository instance per HTTP request,
// matching the lifetime of DbContext, which is not thread-safe.
builder.Services.AddScoped<IProductRepository, ProductRepository>();
builder.Services.AddScoped<IProductService, ProductService>();
builder.Services.AddScoped<IOrderRepository, OrderRepository>();
builder.Services.AddScoped<IOrderService, OrderService>();

var app = builder.Build();

app.UseSwagger();
app.UseSwaggerUI();

//Verify Database coonnection
using (var scope = app.Services.CreateScope())
{
    var dbContext = scope.ServiceProvider
        .GetRequiredService<StockGuardDbContext>();
    try
    {
        bool connected = dbContext.Database.CanConnect();

        Console.WriteLine(
            connected
                ? "Successfully connected to SQL Server!"
                : "Could not connect to SQL Server.");
    }
    catch (Exception ex)
    {
        Console.WriteLine($"Database connection failed: {ex.Message}");
    }
}

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

app.MapControllers();

app.Run();


