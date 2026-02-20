# ATS Data - .NET 8 + React 18 + PostgreSQL

Production-ready ATS application.

## Tech Stack

- **Backend**: .NET 8, ASP.NET Core Web API, EF Core 8, PostgreSQL
- **Frontend**: React 18, Node 20 LTS
- **Database**: PostgreSQL (mech_engine_db)

## Quick Setup

### 1. Create PostgreSQL database

```powershell
psql -U postgres -c "CREATE DATABASE mech_engine_db;"
psql -U postgres -d mech_engine_db -f scripts/init_postgres.sql
```

### 2. Configure connection string

Edit `Api/appsettings.Development.json`:

```json
"ConnectionStrings": {
  "DefaultConnection": "Host=localhost;Port=5432;Database=mech_engine_db;Username=postgres;Password=YOUR_PASSWORD"
}
```

### 3. Run Backend (Terminal 1)

```powershell
cd Api
dotnet run
```

API: http://localhost:5000 | Swagger: http://localhost:5000/swagger

### 4. Run Frontend (Terminal 2)

```powershell
cd client
npm install
npm start
```

React: http://localhost:3000

## Project Structure

```
ATS_Data_300625_DotNet/
├── Api/                 # .NET 8 Web API
├── client/              # React 18 app
├── scripts/             # PostgreSQL schema
├── global.json          # SDK 8.0.418
└── AtsData.sln
```

## API Endpoints

- `GET /api/health` - Health check
- `GET /production` - Production data
- `GET /machine` - Machines
- `GET /work_status` - Work status
- `GET /shift` - Shifts
- `GET /line` - Lines
- `GET /production_data` - Production data
- `GET/PUT/POST /log` - Logs
- `GET /logs` - Logs (alias)
- `PUT /update_log` - Update log
- `GET/POST /reminder` - Reminders
