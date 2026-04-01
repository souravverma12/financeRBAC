<<<<<<< HEAD
# financeRBAC
=======
# Finance Data Processing and Access Control Backend

A clean, well-structured REST API built with **Node.js**, **Express.js**, and **MongoDB (Mongoose)** for managing financial records with role-based access control.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express.js |
| Database | MongoDB + Mongoose ODM |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Rate Limiting | express-rate-limit |
| Testing | Jest + Supertest |

---

## Project Structure

```
finance-backend/
├── src/
│   ├── controllers/         # Handle HTTP req/res, call services
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── recordController.js
│   │   └── dashboardController.js
│   │
│   ├── services/            # Business logic lives here
│   │   ├── authService.js
│   │   ├── userService.js
│   │   ├── recordService.js
│   │   └── dashboardService.js
│   │
│   ├── models/              # MongoDB schemas
│   │   ├── User.js
│   │   └── Record.js
│   │
│   ├── routes/              # Route definitions
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── recordRoutes.js
│   │   └── dashboardRoutes.js
│   │
│   ├── middleware/          # Auth guard, validation, error handling
│   │   ├── auth.js
│   │   ├── validate.js
│   │   └── errorHandler.js
│   │
│   └── utils/
│       ├── db.js            # MongoDB connection
│       └── jwt.js           # Token generator
│
├── tests/
│   ├── auth.test.js
│   └── records.test.js
│
├── .env
├── .gitignore
├── package.json
└── README.md
```

---

## Setup Instructions

### Prerequisites
- Node.js v18+
- MongoDB running locally (`mongod`) OR MongoDB Atlas URI

### 1. Clone / Open the project in VS Code

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment
The `.env` file is already included. Default config:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/finance_db
JWT_SECRET=finance_assessment_secret_key_2026
JWT_EXPIRES_IN=7d
NODE_ENV=development
```
> If using MongoDB Atlas, replace MONGO_URI with your Atlas connection string.

### 4. Start the server
```bash
# Development (auto-restarts on save)
npm run dev

# Production
npm start
```

### 5. Run tests
```bash
npm test
```

Server runs at: `http://localhost:5000`

---

## Role System

| Role | Permissions |
|---|---|
| **viewer** | Dashboard access only (summary, categories, trends) |
| **analyst** | View all records + full dashboard access |
| **admin** | Full CRUD on records + user management + dashboard |

---

## API Endpoints

### Auth
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register a new user |
| POST | `/api/auth/login` | Public | Login and get JWT token |
| GET | `/api/auth/me` | All roles | Get current user profile |

### User Management (Admin only)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/users` | List all users (pagination + filter by status) |
| GET | `/api/users/:id` | Get single user |
| PUT | `/api/users/:id` | Update role, status, or name |
| DELETE | `/api/users/:id` | Soft delete a user |

### Financial Records
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/records` | Admin, Analyst | List records (filter + pagination + search) |
| GET | `/api/records/:id` | Admin, Analyst | Get single record |
| POST | `/api/records` | Admin only | Create a record |
| PUT | `/api/records/:id` | Admin only | Update a record |
| DELETE | `/api/records/:id` | Admin only | Soft delete a record |

#### Record filters (query params)
```
GET /api/records?type=expense&category=food&startDate=2026-01-01&endDate=2026-03-31&search=rent&page=1&limit=10
```

### Dashboard (All roles)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/dashboard/summary` | Total income, expenses, net balance |
| GET | `/api/dashboard/categories` | Category-wise income/expense totals |
| GET | `/api/dashboard/recent?limit=5` | Recent transactions |
| GET | `/api/dashboard/trends/monthly?year=2026` | Monthly income vs expense |
| GET | `/api/dashboard/trends/weekly` | Last 7 days trend |

---

## Sample API Usage (with curl or Postman)

### 1. Register an admin
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Sourav","email":"sourav@test.com","password":"password123","role":"admin"}'
```

### 2. Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"sourav@test.com","password":"password123"}'
```
Copy the `token` from the response.

### 3. Create a financial record (admin)
```bash
curl -X POST http://localhost:5000/api/records \
  -H "Authorization: Bearer <YOUR_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"amount":50000,"type":"income","category":"salary","date":"2026-03-01","notes":"March salary"}'
```

### 4. Get dashboard summary (any role)
```bash
curl http://localhost:5000/api/dashboard/summary \
  -H "Authorization: Bearer <YOUR_TOKEN>"
```

---

## Design Decisions & Assumptions

1. **Soft Deletes** — Both users and records use `isDeleted: true` instead of hard deletion. This preserves data history and referential integrity between records and users.

2. **Role hierarchy is flat** — Viewer, Analyst, Admin are discrete roles, not inherited. Authorization middleware (`authorize()`) explicitly lists which roles can access each route. This makes access rules obvious and easy to audit.

3. **Custom validation** — No `express-validator` used. Validation middleware is written manually, which is intentional — it keeps the logic transparent and shows understanding of input handling.

4. **Services layer** — Business logic is separated from controllers. Controllers only handle HTTP concerns (request, response). This keeps the code testable and maintainable.

5. **MongoDB aggregation for dashboard** — Dashboard summaries use MongoDB's `$group` and `$match` aggregation pipeline rather than fetching all records and computing in JS. This is intentional for efficiency.

6. **JWT-based auth** — Tokens expire in 7 days. Password is never returned in any response (`select: false` on schema).

7. **Rate limiting** — 100 requests per 15 minutes per IP. Simple protection against abuse.

8. **Pagination** — Record listing and user listing both support `page` and `limit` query params.

9. **Search support** — Records can be searched by notes or category via `?search=` query param.

---

## What I Would Add in Production

- Refresh token mechanism
- Email verification on registration
- Centralized logging (Winston)
- Input sanitization against XSS
- Docker + docker-compose for easy deployment
- API documentation with Swagger/OpenAPI
>>>>>>> 7d10b7d (initial commit)
