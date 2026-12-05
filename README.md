# StockGuard – Order & Inventory Management System

StockGuard is a learning-focused order and inventory management system built using C#, ASP.NET Core, Entity Framework Core and SQL Server.

The application simulates a small e-commerce system where customers can browse products, view available stock and place orders.

The primary goal of this project is to explore practical backend engineering challenges, particularly inventory management, order processing, database transactions and concurrent requests.

Rather than focusing exclusively on basic CRUD operations, StockGuard aims to demonstrate how a backend system maintains data consistency and integrity when multiple customers interact with it simultaneously.

---

## Project Objectives

StockGuard is being developed to strengthen my understanding of backend development and the .NET ecosystem through practical implementation.

The main objectives are:

- Build a RESTful API using ASP.NET Core.
- Design and implement a relational database using SQL Server.
- Manage database operations using Entity Framework Core.
- Apply layered architecture and separation of concerns.
- Implement inventory management and order processing.
- Use database transactions to maintain data consistency.
- Handle concurrent purchase requests using optimistic concurrency.
- Write automated unit and integration tests.
- Connect a simple frontend to the backend API.

### The Problem Being Solved

Consider a product with only one item remaining in stock.

Two customers attempt to purchase that item at almost exactly the same time.

Without proper concurrency handling, both requests could read the same available stock and attempt to complete the purchase.

StockGuard aims to prevent this situation using SQL Server `rowversion` and Entity Framework Core's optimistic concurrency support.

When a conflicting update occurs, the API will return an appropriate HTTP `409 Conflict` response.

This is one of the central engineering challenges explored in the project.

---

## What I'm Learning

This project provides practical experience with:

| Area | Concepts |
|---|---|
| C# and .NET | OOP, interfaces, asynchronous programming, dependency injection |
| ASP.NET Core | REST APIs, controllers, DTOs, middleware and HTTP status codes |
| Software Architecture | Layered architecture, separation of concerns, dependency inversion |
| Entity Framework Core | DbContext, LINQ, migrations, relationships and change tracking |
| SQL Server | Relational modelling, constraints, indexes and foreign keys |
| Database Management | Transactions, ACID properties and data integrity |
| Concurrency | Optimistic concurrency, rowversion and concurrency exceptions |
| Testing | xUnit, unit testing and integration testing |
| Frontend Integration | JavaScript, Fetch API, HTML and CSS |
| Development Practices | Git, GitHub, CI/CD and technical documentation |

The goal is not only to implement these concepts, but also to understand why particular approaches are chosen and what trade-offs they introduce.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| C# | Programming language |
| .NET 10 | Application framework |
| ASP.NET Core | Backend API |
| Entity Framework Core 10 | Object-relational mapping |
| SQL Server | Relational database |
| xUnit | Automated testing |
| JavaScript | Frontend interactions |
| HTML / CSS | Storefront interface |
| Git / GitHub | Version control |
| GitHub Actions | Continuous integration |

---

## Architecture

StockGuard follows a layered architecture with five separate projects.

| Project | Responsibility |
|---|---|
| `StockGuard.Domain` | Core business entities and business rules |
| `StockGuard.Application` | Application logic, use cases and interfaces |
| `StockGuard.Infrastructure` | Database access and external dependencies |
| `StockGuard.API` | HTTP endpoints and application configuration |
| `StockGuard.Tests` | Automated tests |

### Project Dependency Structure

```text
             StockGuard.API
                   |
                   v
          StockGuard.Application
                   |
                   v
            StockGuard.Domain


          StockGuard.Infrastructure
                   |
                   v
          StockGuard.Application
                   |
                   v
            StockGuard.Domain
```

The Domain layer remains independent of infrastructure and presentation concerns.

The Application layer defines the abstractions required by the application, while Infrastructure provides their implementations.

The API brings the components together through dependency injection.

---

## Getting Started

### Prerequisites

Before running the project, ensure you have:

- [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0)
- [SQL Server](https://www.microsoft.com/en-us/sql-server/sql-server-downloads)
- [Git](https://git-scm.com/)
- Visual Studio or Visual Studio Code
- Entity Framework Core CLI tools (`dotnet-ef`)

### Clone the Repository

```bash
git clone https://github.com/matodzinenwali/StockGuard.git
cd StockGuard
```

### Restore Dependencies

```bash
dotnet restore
```

### Build the Solution

```bash
dotnet build
```

### Configure the Database

Follow the dedicated database setup instructions:

[Database Setup and Configuration](docs/setup-and-configuration.md)

### Run the Application

```bash
dotnet run --project StockGuard.API
```

### Run Tests

```bash
dotnet test
```

---

## Documentation

Detailed technical documentation is maintained separately to keep this README concise and easy to navigate.

| Document | Description |
|---|---|
| [Architecture](docs/architecture.md) | Project structure, responsibilities and dependency relationships |
| [Database Design](docs/database-design.md) | Entities, relationships, constraints and database design |
| [Setup and Configuration](docs/setup-and-configuration.md) | Local environment setup, SQL Server configuration and migrations |
| [Development Roadmap](docs/development-roadmap.md) | Development stages, implementation progress and planned features |
| [Design Decisions](docs/design-decisions.md) | Important technical decisions, reasoning and trade-offs |

---

## Development Status

StockGuard is being developed incrementally.

The current focus is establishing the domain model, database infrastructure and repository foundation before moving into API development and order processing.

Planned development stages include:

1. Solution setup and foundational tests.
2. Domain modelling and database configuration.
3. Product API and application services.
4. Order processing and inventory management.
5. Optimistic concurrency handling.
6. Frontend integration and integration testing.
7. Final testing, documentation and project review.

Features will be marked as completed as they are implemented and verified.

---

## Project Scope

StockGuard is intentionally designed as a small, focused application.

The objective is to demonstrate sound backend engineering fundamentals without introducing unnecessary architectural complexity.

The current scope excludes:

- Microservices.
- Event sourcing.
- Distributed messaging.
- CQRS or MediatR.
- Complex authentication and authorisation.
- Large-scale cloud infrastructure.

---

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

---

**StockGuard – Learning backend engineering by building a practical order and inventory management system.**
