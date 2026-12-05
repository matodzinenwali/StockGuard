# StockGuard

A minimal Order and Inventory Processing System built with **C#, ASP.NET Core, Entity Framework Core and SQL Server**.

StockGuard demonstrates how an order-processing application can manage products, process customer orders, update inventory and protect stock quantities when multiple customers attempt to purchase the same product simultaneously.

The project is built as a practical portfolio project to demonstrate core .NET development skills, clean architecture, database integration, automated testing and handling of concurrency.

## Project Objectives

The main objectives of StockGuard are to:

- Build a RESTful API using ASP.NET Core.
- Apply clean architecture principles and separation of concerns.
- Use Entity Framework Core for database operations.
- Manage products, orders and order items.
- Implement order processing and inventory deduction.
- Use database transactions to maintain data consistency.
- Handle concurrent purchases using SQL Server optimistic concurrency.
- Write automated tests using xUnit.
- Build a simple frontend that communicates with the API.

## The Main Challenge

One of the main challenges this project addresses is **concurrent inventory updates**.

Imagine that a product has only one unit remaining in stock. Two customers attempt to purchase that unit at approximately the same time.

Without concurrency handling, both requests could potentially read the same available stock and attempt to complete their purchases.

StockGuard uses SQL Server's `rowversion` mechanism with Entity Framework Core optimistic concurrency to detect conflicting updates.

When a concurrency conflict occurs, the API can return an HTTP `409 Conflict` response, informing the client that the requested stock is no longer available.

## Architecture

The solution follows a layered architecture that separates business logic, application operations, infrastructure and HTTP concerns.

### Architecture Diagram

![StockGuard Architecture](docs/architecture.png)

### Project Structure

| Project | Responsibility |
|---|---|
| `StockGuard.Domain` | Contains domain entities and core business rules. |
| `StockGuard.Application` | Contains application logic and interfaces used by the application. |
| `StockGuard.Infrastructure` | Handles database access, Entity Framework Core and repository implementations. |
| `StockGuard.API` | Exposes HTTP endpoints and configures dependency injection and application services. |
| `StockGuard.Tests` | Contains automated tests using xUnit. |

### Dependency Direction

The projects follow these dependency relationships:

- Application depends on Domain.
- Infrastructure depends on Application and Domain.
- API depends on Application and Infrastructure.
- Tests reference the projects required to test application behaviour.

This structure helps keep business rules independent of database and presentation concerns.

## Order Processing Flow

The following diagram illustrates the order-processing workflow.

![StockGuard Order Processing Flow](docs/order_processing_flowchart.png)

The process involves validating a purchase request, checking product availability, updating inventory and creating the corresponding order records.

Database transactions help ensure that related changes are committed together rather than leaving the system in an inconsistent state.

## Technology Stack

| Technology | Purpose |
|---|---|
| C# | Main programming language |
| .NET 10 | Application platform |
| ASP.NET Core | REST API |
| Entity Framework Core | Object-relational mapping |
| SQL Server | Relational database |
| xUnit | Automated testing |
| JavaScript | Frontend API communication |
| HTML and CSS | Frontend structure and styling |
| Git and GitHub | Version control and source hosting |

## Prerequisites

Before running the project, ensure you have:

- [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0)
- SQL Server (a local SQL Server installation is sufficient)
- Visual Studio 2022 or another compatible C# IDE
- Git
- Entity Framework Core command-line tools

Install the EF Core CLI tool if you do not already have it:

```bash
dotnet tool install --global dotnet-ef
```

If it is already installed, update it to a compatible version:

```bash
dotnet tool update --global dotnet-ef
```

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/matodzinenwali/StockGuard.git
```

Navigate into the project directory:

```bash
cd StockGuard
```

### 2. Restore Dependencies

```bash
dotnet restore
```

### 3. Configure the Database Connection

StockGuard uses SQL Server.

The database connection string is configured using .NET User Secrets rather than being committed to source control.

Initialize User Secrets for the API project:

```bash
dotnet user-secrets init --project StockGuard.API
```

Configure the connection string:

```bash
dotnet user-secrets set "ConnectionStrings:StockGuardDb" "Your Connection String" --project StockGuard.API
```

If your SQL Server instance uses a different name or authentication method, adjust the connection string accordingly.

### 4. Apply Database Migrations

From the solution root directory, run:

```bash
dotnet ef database update --project StockGuard.Infrastructure --startup-project StockGuard.API
```

This applies the existing Entity Framework Core migrations and creates the database if it does not already exist.

### 5. Build the Solution

```bash
dotnet build
```

### 6. Run the API

```bash
dotnet run --project StockGuard.API
```

The API will start using the configured ASP.NET Core launch settings.

### 7. Run Automated Tests

```bash
dotnet test
```

This executes the automated test suite.

## Design Considerations

The project focuses on a few important software engineering principles:

- **Separation of concerns:** Each project has a defined responsibility.
- **Dependency injection:** Application dependencies are registered and resolved through the built-in .NET dependency injection container.
- **Asynchronous programming:** Database operations use asynchronous EF Core methods.
- **Data consistency:** Transactions ensure related database changes are handled together.
- **Optimistic concurrency:** SQL Server `rowversion` detects conflicting updates.
- **Automated testing:** xUnit tests verify important business rules and application behaviour.

## Project Scope

StockGuard is intentionally kept small to focus on the fundamentals of building a reliable .NET application.

The project does not aim to introduce unnecessary architectural complexity. Its focus is on demonstrating practical backend development, relational data modelling, transaction management, concurrency handling and testing.

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
