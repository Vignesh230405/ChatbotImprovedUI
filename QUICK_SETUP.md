# Quick Setup Guide

## Prerequisites
- .NET 8 SDK (8.0.x)
- Node.js 20 LTS
- PostgreSQL

---

## 1. PostgreSQL

```powershell
psql -U postgres -c "CREATE DATABASE mech_engine_db;"
cd "c:\Users\Sreevardhan\Downloads\ATS_Data_300625\ATS_Data_300625_DotNet"
psql -U postgres -d mech_engine_db -f scripts/init_postgres.sql
```

## 2. Connection String

Edit `Api/appsettings.Development.json` – set `YOUR_PASSWORD` to your PostgreSQL password.

## 3. Backend (Terminal 1)

```powershell
cd Api
dotnet run
```

→ http://localhost:5000/swagger

## 4. Frontend (Terminal 2)

```powershell
cd client
npm install
npm start
```

→ http://localhost:3000

---

**Note:** `global.json` uses SDK 8.0.418 (installed). Change to 8.0.100 if you have that version.
How to run it:
Backend (Terminal 1):
   cd Api   dotnet run
Frontend (Terminal 2):
   cd client   npm start
Open http://localhost:3000 – you should see the chatbot interface with the chat bubble, menus, and production queries.