using Microsoft.EntityFrameworkCore;
using StockGuard.Infrastructure.Data;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddOpenApi();

builder.Services.AddDbContext<StockGuardDbContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("StockGuardDb")));

var app = builder.Build();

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

app.Run();


