using Microsoft.EntityFrameworkCore;
using StockGuard.Application.Interfaces;
using StockGuard.Application.Services;
using StockGuard.Infrastructure.Data;
using StockGuard.Infrastructure.Repositories;

var builder = WebApplication.CreateBuilder(args);

// Check whether the Azure SQL connection string is configured
var connectionString = builder.Configuration
    .GetConnectionString("StockGuardDb");

Console.WriteLine(
    $"AzureStockGuardDb configured: {!string.IsNullOrWhiteSpace(connectionString)}");

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddControllers();

builder.Services.AddOpenApi();

builder.Services.AddDbContext<StockGuardDbContext>(options =>
    options.UseSqlServer(connectionString));

// Scoped: creates one repository instance per HTTP request,
// matching the lifetime of DbContext, which is not thread-safe.
builder.Services.AddScoped<IProductRepository, ProductRepository>();
builder.Services.AddScoped<IProductService, ProductService>();
builder.Services.AddScoped<IOrderRepository, OrderRepository>();
builder.Services.AddScoped<IOrderService, OrderService>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy
            .AllowAnyOrigin()
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

var app = builder.Build();

app.UseCors("AllowFrontend");

app.UseSwagger();
app.UseSwaggerUI();

// Verify database connection
using (var scope = app.Services.CreateScope())
{
    var dbContext = scope.ServiceProvider
        .GetRequiredService<StockGuardDbContext>();

    try
    {
        dbContext.Database.OpenConnection();

        Console.WriteLine("Successfully connected to Azure SQL!");

        dbContext.Database.CloseConnection();
    }
    catch (Exception ex)
    {
        Console.WriteLine($"Database connection failed: {ex}");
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
