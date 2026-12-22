# Talabat backend

ASP.NET Core API of the Talabat food ordering project. Guests browse restaurants and menus, customers order and track their food, and restaurant owners and admins manage restaurants, menus and orders.

The website is a separate repository: [talabat-frontend](https://github.com/XSaadiX/talabat-frontend). The two only talk over HTTP and JSON.

- [Project report](docs/Talabat_Project_Report.pdf)
- [Database diagram (ERD)](docs/erd.png)

## Tech stack

| Technology | Used for |
|---|---|
| ASP.NET Core 10 Web API, C# | REST API |
| Entity Framework Core 10 | Code-first migrations and queries |
| SQL Server (Express is enough) | Database |
| JwtBearer | Login tokens and roles |
| BCrypt.Net-Next | Password hashing |
| Swashbuckle | Swagger page |

## Setup

You need the [.NET 10 SDK](https://dotnet.microsoft.com/download) and SQL Server Express.

```bash
git clone https://github.com/XSaadiX/talabat-backend.git
cd talabat-backend/Talabat.API
dotnet run
```

The API runs on http://localhost:5265 and all endpoints are listed at http://localhost:5265/swagger. The first run creates the database, applies the migrations and adds demo data.

## Demo accounts

The password for all of them is `Talabat@123`.

| Role | Email |
|---|---|
| Admin | admin@talabat.test |
| Restaurant owner | owner@talabat.test, owner2@talabat.test |
| Customer | customer@talabat.test, customer2@talabat.test |

## Configuration

In `Talabat.API/appsettings.json`:

| Setting | Meaning |
|---|---|
| `ConnectionStrings:DefaultConnection` | SQL Server connection. The default is `localhost\SQLEXPRESS` with Windows login |
| `Jwt:Key` | Secret that signs the tokens, at least 32 characters. Change it outside development |
| `Jwt:ExpiryMinutes` | How long a login lasts |
| `Cors:AllowedOrigins` | Addresses the frontend may run on |
| `Seed:DefaultPassword` | In `appsettings.Development.json`. Password of the demo accounts. Remove it to turn demo data off |

## Roles

A new restaurant owner registers normally, then an admin changes the role with `PUT /api/users/{id}/role`. The new role applies after the next login.
