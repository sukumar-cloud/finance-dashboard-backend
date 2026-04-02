# Finance Dashboard Backend

Backend service for a finance dashboard system supporting secure user management, financial record tracking, and summary analytics.

This project demonstrates clean backend architecture, role-based access control, input validation, and reliable API design.

---

## Features

* User and role management (Viewer / Analyst / Admin)
* Financial record CRUD operations
* Record filtering (date, category, type)
* Dashboard summary analytics
* JWT authentication
* Role-based access control (RBAC)
* Pagination support
* Soft delete functionality
* Centralized error handling
* Health check endpoint

---

## Tech Stack

* **Node.js**
* **TypeScript**
* **Express**
* **PostgreSQL**
* **Prisma ORM**
* **JWT Authentication**
* **express-validator**

---

## Project Structure

```
src/
  config/
  controllers/
  middleware/
  routes/
  services/
  utils/
  app.ts
prisma/
  schema.prisma
```

The application follows a layered architecture separating routing, business logic, and data access to ensure maintainability and clarity.

---

## Setup Instructions

### 1) Install Dependencies

```bash
npm install
```

### 2) Configure Environment Variables

Create a `.env` file based on the example below.

---

## Environment Variables

```
DATABASE_URL="postgresql://user:password@localhost:5432/finance_db"
JWT_SECRET="your-secret-key"
PORT=3000
JWT_EXPIRES_IN="1d"
```

---

### 3) Generate Prisma Client

```bash
npm run prisma:generate
```

### 4) Run Database Migration

```bash
npm run prisma:migrate
```

### 5) Start Development Server

```bash
npm run dev
```

Server runs on:

```
http://localhost:${PORT}
```

---

## Authentication Bootstrap

`POST /auth/register` is allowed **only when there are no users in the database**.

This endpoint creates the first user as an **ADMIN**.

After the first user is created:

* Only ADMIN users can create or manage users.

---

## Role Matrix

| Role    | Permissions                     |
| ------- | ------------------------------- |
| Viewer  | View records and dashboard      |
| Analyst | View records and dashboard      |
| Admin   | Full access (users and records) |

---

## API Endpoints (High Level)

### Authentication

```
POST /auth/register
POST /auth/login
GET /auth/me
```

### User Management (Admin Only)

```
GET /users
POST /users
PATCH /users/:id
PATCH /users/:id/status
```

### Financial Records

```
GET /records
POST /records
GET /records/:id
PATCH /records/:id
DELETE /records/:id
```

Supports:

```
Pagination
Filtering
Soft delete
```

Example:

```
GET /records?page=1&limit=10
GET /records?type=INCOME
GET /records?category=Food
GET /records?from=2026-01-01&to=2026-12-31
```

---

## Dashboard APIs

```
GET /dashboard/summary
GET /dashboard/trends
GET /dashboard/recent
```

Returns:

* Total income
* Total expenses
* Net balance
* Category totals
* Recent activity
* Trend data

---

## Health Check

```
GET /health
```

Response:

```json
{
  "ok": true
}
```

Used to verify that the API server is running.

---
## Deployment

The API is deployed on Render.

Base URL:

https://finance-dashboard-backend-m5lx.onrender.com

Health Check:

GET /health


## Quick API Testing Examples

### 1) Bootstrap First Admin

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"admin@example.com\",\"password\":\"password123\"}"
```

---

### 2) Login

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"admin@example.com\",\"password\":\"password123\"}"
```

---

### 3) Create Financial Record (Admin)

```bash
curl -X POST http://localhost:3000/records \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d "{\"amount\":1200.50,\"type\":\"INCOME\",\"category\":\"Salary\",\"date\":\"2026-04-01\",\"notes\":\"April salary\"}"
```

---

### 4) Dashboard Summary

```bash
curl http://localhost:3000/dashboard/summary \
  -H "Authorization: Bearer <TOKEN>"
```

---

## Design Decisions

* **Node.js and Express** were chosen for simplicity and fast API development.
* **PostgreSQL** was selected for reliable relational data storage.
* **Prisma ORM** ensures schema consistency and simplifies database operations.
* **JWT authentication** enables secure stateless sessions.
* **Role-based middleware** enforces permission control.
* **Layered architecture** improves maintainability and scalability.
* **Soft delete** prevents accidental data loss.
* **Pagination** supports efficient data retrieval.

The system prioritizes clarity, correctness, and maintainability over unnecessary complexity.

---

## Future Improvements

Potential enhancements:

* Automated unit and integration tests
* Swagger API documentation
* Rate limiting
* Advanced analytics and reporting
* Deployment to cloud environment

---

## License

This project is created for backend development assessment and educational purposes.
