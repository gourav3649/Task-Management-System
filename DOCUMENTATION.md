# Task Management System - Technical Documentation

## Table of Contents
1. [Architecture Overview](#architecture-overview)
2. [API Specification](#api-specification)
3. [Authentication Flow](#authentication-flow)
4. [Database Schema](#database-schema)
5. [Error Handling](#error-handling)
6. [Frontend Architecture](#frontend-architecture)
7. [Security Considerations](#security-considerations)
8. [Development Guidelines](#development-guidelines)
9. [Testing](#testing)
10. [Deployment](#deployment)

---

## Architecture Overview

### System Architecture
```
┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐
│                 │         │                 │         │                 │
│  Next.js        │ ◄─────► │  Express API    │ ◄─────► │  SQLite DB      │
│  Frontend       │  HTTP   │  (Node.js)      │  ORM    │  (Prisma)       │
│  Port 3000      │         │  Port 5000      │         │                 │
│                 │         │                 │         │                 │
└─────────────────┘         └─────────────────┘         └─────────────────┘
```

### Technology Stack

**Backend:**
- **Runtime:** Node.js v18+
- **Language:** TypeScript 5.x
- **Framework:** Express.js 4.x
- **ORM:** Prisma 5.x
- **Database:** SQLite (Development)
- **Authentication:** JWT (jsonwebtoken)
- **Password Hashing:** bcrypt
- **Validation:** express-validator

**Frontend:**
- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript 5.x
- **Styling:** Tailwind CSS 3.x
- **HTTP Client:** Axios
- **State Management:** React Hooks
- **Notifications:** react-hot-toast

---

## API Specification

### Base URL
```
http://localhost:5000
```

### Authentication Endpoints

#### 1. Register User
**Endpoint:** `POST /auth/register`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "Password123",
  "name": "John Doe"
}
```

**Validation Rules:**
- `email`: Required, valid email format
- `password`: Required, minimum 6 characters
- `name`: Optional, string

**Success Response (201):**
```json
{
  "message": "User registered successfully",
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Responses:**
- `400`: Validation errors
- `409`: Email already registered
- `500`: Server error

**Cookies Set:**
- `refreshToken`: HttpOnly, 7 days expiry

---

#### 2. Login User
**Endpoint:** `POST /auth/login`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "Password123"
}
```

**Success Response (200):**
```json
{
  "message": "Login successful",
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Responses:**
- `400`: Validation errors
- `401`: Invalid credentials
- `500`: Server error

---

#### 3. Refresh Access Token
**Endpoint:** `POST /auth/refresh`

**Headers:**
- Cookie: `refreshToken=...`

**Success Response (200):**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Responses:**
- `401`: Invalid or expired refresh token
- `500`: Server error

---

#### 4. Logout User
**Endpoint:** `POST /auth/logout`

**Headers:**
- Cookie: `refreshToken=...`

**Success Response (200):**
```json
{
  "message": "Logged out successfully"
}
```

---

### Task Endpoints

All task endpoints require authentication via Bearer token in the Authorization header.

**Required Header:**
```
Authorization: Bearer <accessToken>
```

#### 1. Get All Tasks
**Endpoint:** `GET /tasks`

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `status` (optional): Filter by status (`PENDING` | `COMPLETED`)
- `search` (optional): Search by title (case-insensitive)

**Example Request:**
```
GET /tasks?page=1&limit=10&status=PENDING&search=meeting
```

**Success Response (200):**
```json
{
  "tasks": [
    {
      "id": "uuid-here",
      "title": "Team meeting",
      "description": "Discuss project progress",
      "status": "PENDING",
      "userId": "user-uuid",
      "createdAt": "2026-02-10T10:00:00.000Z",
      "updatedAt": "2026-02-10T10:00:00.000Z"
    }
  ],
  "total": 15,
  "page": 1,
  "limit": 10,
  "totalPages": 2,
  "stats": {
    "totalPending": 8,
    "totalCompleted": 7
  }
}
```

**Error Responses:**
- `400`: Invalid status value
- `401`: Unauthorized (invalid/expired token)
- `500`: Server error

---

#### 2. Create Task
**Endpoint:** `POST /tasks`

**Request Body:**
```json
{
  "title": "Complete documentation",
  "description": "Write API documentation"
}
```

**Validation Rules:**
- `title`: Required, non-empty string
- `description`: Optional, string

**Success Response (201):**
```json
{
  "message": "Task created successfully",
  "task": {
    "id": "uuid-here",
    "title": "Complete documentation",
    "description": "Write API documentation",
    "status": "PENDING",
    "userId": "user-uuid",
    "createdAt": "2026-02-10T10:00:00.000Z",
    "updatedAt": "2026-02-10T10:00:00.000Z"
  }
}
```

**Error Responses:**
- `400`: Validation errors
- `401`: Unauthorized
- `500`: Server error

---

#### 3. Get Single Task
**Endpoint:** `GET /tasks/:id`

**Success Response (200):**
```json
{
  "id": "uuid-here",
  "title": "Complete documentation",
  "description": "Write API documentation",
  "status": "PENDING",
  "userId": "user-uuid",
  "createdAt": "2026-02-10T10:00:00.000Z",
  "updatedAt": "2026-02-10T10:00:00.000Z"
}
```

**Error Responses:**
- `401`: Unauthorized
- `403`: Task belongs to different user
- `404`: Task not found
- `500`: Server error

---

#### 4. Update Task
**Endpoint:** `PATCH /tasks/:id`

**Request Body (all fields optional):**
```json
{
  "title": "Updated title",
  "description": "Updated description",
  "status": "COMPLETED"
}
```

**Success Response (200):**
```json
{
  "message": "Task updated successfully",
  "task": {
    "id": "uuid-here",
    "title": "Updated title",
    "description": "Updated description",
    "status": "COMPLETED",
    "userId": "user-uuid",
    "createdAt": "2026-02-10T10:00:00.000Z",
    "updatedAt": "2026-02-10T11:00:00.000Z"
  }
}
```

**Error Responses:**
- `400`: Invalid status value
- `401`: Unauthorized
- `403`: Task belongs to different user
- `404`: Task not found
- `500`: Server error

---

#### 5. Delete Task
**Endpoint:** `DELETE /tasks/:id`

**Success Response (200):**
```json
{
  "message": "Task deleted successfully"
}
```

**Error Responses:**
- `401`: Unauthorized
- `403`: Task belongs to different user
- `404`: Task not found
- `500`: Server error

---

#### 6. Toggle Task Status
**Endpoint:** `PATCH /tasks/:id/toggle`

Toggles between PENDING and COMPLETED status.

**Success Response (200):**
```json
{
  "message": "Task status updated successfully",
  "task": {
    "id": "uuid-here",
    "title": "Task title",
    "description": "Task description",
    "status": "COMPLETED",
    "userId": "user-uuid",
    "createdAt": "2026-02-10T10:00:00.000Z",
    "updatedAt": "2026-02-10T11:00:00.000Z"
  }
}
```

**Error Responses:**
- `401`: Unauthorized
- `403`: Task belongs to different user
- `404`: Task not found
- `500`: Server error

---

## Authentication Flow

### JWT Token Strategy

#### Access Token
- **Purpose:** Authorize API requests
- **Storage:** LocalStorage (frontend)
- **Expiry:** 15 minutes
- **Payload:**
```json
{
  "userId": "uuid-here",
  "email": "user@example.com",
  "iat": 1707566400,
  "exp": 1707567300
}
```

#### Refresh Token
- **Purpose:** Obtain new access tokens
- **Storage:** HttpOnly cookie (secure)
- **Expiry:** 7 days
- **Hashed:** Yes (bcrypt before DB storage)

### Authentication Sequence Diagram

```
┌──────┐         ┌──────────┐         ┌──────────┐
│Client│         │  API     │         │ Database │
└──┬───┘         └────┬─────┘         └────┬─────┘
   │                  │                    │
   │  POST /login     │                    │
   ├─────────────────►│                    │
   │                  │  Query User        │
   │                  ├───────────────────►│
   │                  │◄───────────────────┤
   │                  │  Verify Password   │
   │                  │  Generate Tokens   │
   │                  │  Hash RefreshToken │
   │                  │  Store in DB       │
   │                  ├───────────────────►│
   │◄─────────────────┤                    │
   │  Access Token    │                    │
   │  Cookie: Refresh │                    │
   │                  │                    │
   │  GET /tasks      │                    │
   │  Bearer Token    │                    │
   ├─────────────────►│                    │
   │                  │  Verify JWT        │
   │                  │  Query Tasks       │
   │                  ├───────────────────►│
   │                  │◄───────────────────┤
   │◄─────────────────┤                    │
   │  Tasks Data      │                    │
   │                  │                    │
```

### Auto-Refresh Mechanism (Frontend)

The Axios interceptor automatically handles token refresh:

```typescript
// On 401 error:
1. Intercept 401 response
2. Call POST /auth/refresh with refresh token cookie
3. Receive new access token
4. Update localStorage
5. Retry original request with new token
6. If refresh fails → redirect to login
```

---

## Database Schema

### Entity Relationship Diagram

```
┌─────────────────────────────┐
│         User                │
├─────────────────────────────┤
│ id: String (PK, UUID)       │
│ email: String (Unique)      │
│ password: String (Hashed)   │
│ name: String?               │
│ createdAt: DateTime         │
└──────────┬──────────────────┘
           │ 1
           │
           │ M
┌──────────┴──────────────────┐
│         Task                │
├─────────────────────────────┤
│ id: String (PK, UUID)       │
│ title: String               │
│ description: String?        │
│ status: String              │
│ userId: String (FK)         │
│ createdAt: DateTime         │
│ updatedAt: DateTime         │
└─────────────────────────────┘

┌─────────────────────────────┐
│      RefreshToken           │
├─────────────────────────────┤
│ id: String (PK, UUID)       │
│ token: String (Hashed)      │
│ userId: String (FK)         │
│ expiresAt: DateTime         │
│ createdAt: DateTime         │
└─────────────────────────────┘
```

### Prisma Schema

```prisma
model User {
  id            String         @id @default(uuid())
  email         String         @unique
  password      String
  name          String?
  createdAt     DateTime       @default(now())
  tasks         Task[]
  refreshTokens RefreshToken[]
  @@map("users")
}

model Task {
  id          String   @id @default(uuid())
  title       String
  description String?
  status      String   @default("PENDING")
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  @@index([userId])
  @@index([status])
  @@map("tasks")
}

model RefreshToken {
  id        String   @id @default(uuid())
  token     String
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  expiresAt DateTime
  createdAt DateTime @default(now())
  @@index([userId])
  @@map("refresh_tokens")
}
```

### Indexes
- `userId` on Task (for fast user-specific queries)
- `status` on Task (for filtering)
- `userId` on RefreshToken (for user logout)
- `email` on User (unique constraint + fast lookup)

---

## Error Handling

### HTTP Status Codes

| Code | Meaning | When Used |
|------|---------|-----------|
| 200 | OK | Successful GET, PATCH, DELETE |
| 201 | Created | Successful POST (resource created) |
| 400 | Bad Request | Validation errors, invalid input |
| 401 | Unauthorized | Missing/invalid/expired token |
| 403 | Forbidden | User doesn't own the resource |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Email already registered |
| 500 | Server Error | Unexpected server issues |

### Error Response Format

**Validation Errors (400):**
```json
{
  "errors": [
    {
      "msg": "Email is required",
      "param": "email",
      "location": "body"
    }
  ]
}
```

**General Errors:**
```json
{
  "error": "Email already registered"
}
```

### Frontend Error Handling

```typescript
try {
  const response = await api.post('/tasks', data);
  toast.success('Task created successfully');
} catch (error) {
  if (error.response?.status === 401) {
    // Auto-refresh handled by interceptor
  } else if (error.response?.status === 400) {
    toast.error('Invalid input');
  } else {
    toast.error('Failed to create task');
  }
}
```

---

## Frontend Architecture

### Directory Structure

```
frontend/
├── app/
│   ├── dashboard/
│   │   └── page.tsx           # Main dashboard
│   ├── login/
│   │   └── page.tsx           # Login page
│   ├── register/
│   │   └── page.tsx           # Registration page
│   ├── layout.tsx             # Root layout
│   └── page.tsx               # Home page
├── components/
│   ├── TaskItem.tsx           # Task card component
│   ├── CreateTaskForm.tsx     # Create task form
│   ├── SearchFilter.tsx       # Search & filter controls
│   └── Pagination.tsx         # Pagination component
├── lib/
│   └── api.ts                 # Axios instance with interceptors
└── types/
    └── index.ts               # TypeScript interfaces
```

### Component Hierarchy

```
App (layout.tsx)
│
├── Home (page.tsx)
│   └── Redirect logic
│
├── Login (login/page.tsx)
│   └── Login form
│
├── Register (register/page.tsx)
│   └── Registration form
│
└── Dashboard (dashboard/page.tsx)
    ├── Stats Cards
    ├── CreateTaskForm
    ├── SearchFilter
    ├── TaskList
    │   └── TaskItem (multiple)
    └── Pagination
```

### State Management

Uses React Hooks for local state:
- `useState` for component state
- `useEffect` for side effects (data fetching)
- `useRouter` for navigation

**Key State Variables:**
```typescript
const [tasks, setTasks] = useState<Task[]>([]);
const [loading, setLoading] = useState(true);
const [page, setPage] = useState(1);
const [totalPages, setTotalPages] = useState(1);
const [search, setSearch] = useState('');
const [status, setStatus] = useState('');
```

---

## Security Considerations

### 1. Password Security
- **Hashing:** bcrypt with 10 salt rounds
- **Never stored plain text**
- **Password requirements:** Minimum 6 characters

### 2. Token Security
- **Access Token:** Short-lived (15 min) to minimize exposure
- **Refresh Token:** Long-lived but stored in HttpOnly cookie (prevents XSS)
- **Refresh Token Rotation:** New refresh token on each refresh
- **Token Hashing:** Refresh tokens hashed before DB storage

### 3. CORS Configuration
```typescript
cors({
  origin: 'http://localhost:3000',
  credentials: true
})
```

### 4. SQL Injection Protection
- **Prisma ORM:** Parameterized queries (prevents SQL injection)

### 5. Input Validation
- **express-validator:** Validates all user inputs
- **Sanitization:** Prevents malicious input

### 6. Authentication Middleware
```typescript
// Verifies JWT on protected routes
export const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  
  try {
    const decoded = verifyAccessToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};
```

### 7. User Isolation
- All task queries include `userId` filter
- Users can only access their own tasks
- Enforced at service layer

---

## Development Guidelines

### Backend Code Structure

**Layered Architecture:**
```
Routes → Controllers → Services → Database
```

**Example Flow:**
```typescript
// 1. Route (routes/tasks.routes.ts)
router.get('/', authenticate, getAll);

// 2. Controller (controllers/tasks.controller.ts)
export const getAll = async (req, res) => {
  const tasks = await getTasks(userId, query);
  res.json(tasks);
};

// 3. Service (services/tasks.service.ts)
export const getTasks = async (userId, query) => {
  return await prisma.task.findMany({ where: { userId } });
};
```

### Frontend Best Practices

1. **TypeScript:** Always use proper types
2. **Component Reusability:** Extract common UI into components
3. **Error Handling:** Always handle errors with try-catch
4. **Loading States:** Show loading indicators
5. **User Feedback:** Use toast notifications

### Naming Conventions

**Backend:**
- Files: `camelCase.ts` (e.g., `auth.service.ts`)
- Functions: `camelCase` (e.g., `createTask`)
- Classes: `PascalCase` (e.g., `TaskController`)

**Frontend:**
- Components: `PascalCase` (e.g., `TaskItem.tsx`)
- Hooks: `useCamelCase` (e.g., `useAuth`)
- Functions: `camelCase` (e.g., `handleSubmit`)

---

## Testing

### Manual Testing Checklist

**Authentication:**
- [ ] Register with valid data
- [ ] Register with duplicate email (should fail)
- [ ] Login with correct credentials
- [ ] Login with wrong password (should fail)
- [ ] Access protected route without token (should fail)
- [ ] Logout successfully

**Tasks:**
- [ ] Create task with title only
- [ ] Create task with title and description
- [ ] View all tasks (pagination works)
- [ ] Search tasks by title
- [ ] Filter tasks by status
- [ ] Edit task title and description
- [ ] Toggle task status (PENDING ↔ COMPLETED)
- [ ] Delete task with confirmation

**Edge Cases:**
- [ ] Empty task list shows appropriate message
- [ ] Pagination with single page hides controls
- [ ] Search with no results shows message
- [ ] Long task titles/descriptions display correctly
- [ ] Network errors show toast notifications

### API Testing with PowerShell

**Register:**
```powershell
$body = @{email='test@test.com'; password='Test123'; name='Test'} | ConvertTo-Json
Invoke-RestMethod -Uri http://localhost:5000/auth/register -Method POST -Body $body -ContentType 'application/json'
```

**Login & Create Task:**
```powershell
$token = (Invoke-RestMethod -Uri http://localhost:5000/auth/login -Method POST -Body (@{email='test@test.com'; password='Test123'} | ConvertTo-Json) -ContentType 'application/json').accessToken
$headers = @{Authorization="Bearer $token"}
Invoke-RestMethod -Uri http://localhost:5000/tasks -Method POST -Headers $headers -Body (@{title='Test Task'} | ConvertTo-Json) -ContentType 'application/json'
```

---

## Deployment

### Backend Deployment

**Environment Variables (.env):**
```env
DATABASE_URL="file:./dev.db"
JWT_ACCESS_SECRET=your-access-secret-key
JWT_REFRESH_SECRET=your-refresh-secret-key
NODE_ENV=production
PORT=5000
```

**Production Database:**
Replace SQLite with PostgreSQL:
```env
DATABASE_URL="postgresql://user:password@host:5432/database"
```

Update `schema.prisma`:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

**Build & Run:**
```bash
npm run build
npm start
```

### Frontend Deployment

**Environment Variables (.env.local):**
```env
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
```

**Build:**
```bash
npm run build
npm start
```

### Deployment Platforms

**Recommended:**
- **Backend:** Railway, Render, Heroku, AWS ECS
- **Frontend:** Vercel, Netlify, AWS Amplify
- **Database:** AWS RDS (PostgreSQL), PlanetScale, Supabase

---

## Performance Optimization

### Backend

1. **Database Indexes:** Already implemented on `userId` and `status`
2. **Pagination:** Limits data transfer
3. **Connection Pooling:** Prisma handles automatically

### Frontend

1. **Code Splitting:** Next.js handles automatically
2. **Lazy Loading:** Components load on demand
3. **Image Optimization:** Use Next.js Image component
4. **Caching:** Browser caches static assets

---

## Troubleshooting

### Common Issues

**Issue:** "Cannot GET /"
- **Solution:** Backend root route is `/` (shows API info)

**Issue:** Tasks showing 0 despite backend having data
- **Solution:** User logged in with different account. Logout and login with correct account.

**Issue:** 401 Unauthorized errors
- **Solution:** Token expired. Refresh page or logout/login again.

**Issue:** CORS errors
- **Solution:** Ensure frontend is running on `http://localhost:3000`

**Issue:** Database locked
- **Solution:** Stop all development servers and restart

---

## Support & Contact

For issues or questions:
- Review this documentation
- Check the README.md for setup instructions
- Inspect browser console for frontend errors
- Check backend logs for API errors

---

**Last Updated:** February 10, 2026  
**Version:** 1.0.0  
**License:** MIT
