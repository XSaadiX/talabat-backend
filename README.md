# Talabat: food ordering and delivery

Web Engineering project. Guests browse restaurants and menus, customers order and track their food, and restaurant owners and admins manage restaurants, menus and orders.

![Restaurants page](docs/screenshots/01-restaurants.png)

- [Project report](docs/Talabat_Project_Report.pdf)
- [Database diagram (ERD)](docs/erd.png)

## Tech stack

| Part | Technology | Packages |
|---|---|---|
| Backend | ASP.NET Core 10 Web API, C# | EF Core 10 (SQL Server), JwtBearer, BCrypt.Net-Next, Swashbuckle |
| Database | SQL Server (Express is enough) | Code-first migrations |
| Frontend | React 18, Vite | React Router, Axios, Bootstrap 5 |

`backend/` and `frontend/` do not share any code. They only talk over HTTP and JSON.

## Setup

You need the [.NET 10 SDK](https://dotnet.microsoft.com/download), SQL Server Express and Node.js 20 or newer.

**1. Backend** (http://localhost:5265, all endpoints are listed at `/swagger`)

```bash
cd backend/Talabat.API
dotnet run
```

The first run creates the database, applies the migrations and adds demo data.

**2. Frontend** (http://localhost:5173)

```bash
cd frontend
npm install
cp .env.example .env      # Windows: copy .env.example .env
npm run dev
```

### Demo accounts

The password for all of them is `Talabat@123`.

| Role | Email |
|---|---|
| Admin | admin@talabat.test |
| Restaurant owner | owner@talabat.test, owner2@talabat.test |
| Customer | customer@talabat.test, customer2@talabat.test |

## Configuration

Backend, in `backend/Talabat.API/appsettings.json`:

| Setting | Meaning |
|---|---|
| `ConnectionStrings:DefaultConnection` | SQL Server connection. The default is `localhost\SQLEXPRESS` with Windows login |
| `Jwt:Key` | Secret that signs the tokens, at least 32 characters. Change it outside development |
| `Jwt:ExpiryMinutes` | How long a login lasts |
| `Cors:AllowedOrigins` | Addresses the frontend may run on |
| `Seed:DefaultPassword` | In `appsettings.Development.json`. Password of the demo accounts. Remove it to turn demo data off |

Frontend, in `frontend/.env`:

| Setting | Meaning |
|---|---|
| `VITE_API_BASE_URL` | Address of the API, for example `http://localhost:5265/api` |

## Roles

A new restaurant owner registers normally, then an admin changes the role with `PUT /api/users/{id}/role`. The new role applies after the next login.
