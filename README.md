# Task Management System

A full-stack task management application built with Node.js, TypeScript, Express, Prisma, Next.js, and SQLite.

## Features

### Authentication
- ✅ User registration with email and password (name optional)
- ✅ Secure login with JWT authentication
- ✅ Access token (15 minutes) and refresh token (7 days) rotation
- ✅ HttpOnly cookies for refresh tokens
- ✅ Password hashing with bcrypt (10 rounds)
- ✅ Protected routes with authentication middleware

### Task Management
- ✅ Create tasks with title and description
- ✅ View all tasks with pagination (10 tasks per page)
- ✅ Edit task title and description
- ✅ Delete tasks with confirmation
- ✅ Toggle task status (Pending/Completed)
- ✅ Search tasks by title
- ✅ Filter tasks by status (All/Pending/Completed)
- ✅ User-specific tasks (users only see their own tasks)

### UI/UX
- ✅ Responsive design with Tailwind CSS
- ✅ Modern gradient backgrounds
- ✅ Task statistics dashboard (Total/Pending/Completed)
- ✅ Toast notifications for user feedback
- ✅ Loading states and empty states
- ✅ Inline editing for tasks
- ✅ Visual status indicators (color-coded)
- ✅ Pagination controls

## Tech Stack

### Backend
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: SQLite with Prisma ORM
- **Authentication**: JWT (jsonwebtoken)
- **Security**: bcrypt for password hashing
- **Validation**: express-validator
- **CORS**: Configured for localhost:3000

### Frontend
- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios with interceptors
- **Notifications**: react-hot-toast
- **State Management**: React hooks

## Project Structure

```
.
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma          # Database schema
│   │   ├── migrations/            # Database migrations
│   │   └── dev.db                 # SQLite database file
│   ├── src/
│   │   ├── controllers/           # Request handlers
│   │   │   ├── auth.controller.ts
│   │   │   └── tasks.controller.ts
│   │   ├── middleware/            # Auth middleware
│   │   │   └── auth.middleware.ts
│   │   ├── routes/                # API routes
│   │   │   ├── auth.routes.ts
│   │   │   └── tasks.routes.ts
│   │   ├── services/              # Business logic
│   │   │   ├── auth.service.ts
│   │   │   └── tasks.service.ts
│   │   ├── utils/                 # Utility functions
│   │   │   ├── jwt.utils.ts
│   │   │   └── password.utils.ts
│   │   ├── app.ts                 # Express app setup
│   │   └── server.ts              # Server entry point
│   ├── .env                       # Environment variables
│   └── package.json
│
└── frontend/
    ├── app/
    │   ├── dashboard/
    │   │   └── page.tsx           # Main dashboard
    │   ├── login/
    │   │   └── page.tsx           # Login page
    │   ├── register/
    │   │   └── page.tsx           # Registration page
    │   ├── layout.tsx
    │   └── page.tsx
    ├── components/
    │   ├── TaskItem.tsx           # Individual task component
    │   ├── CreateTaskForm.tsx     # Task creation form
    │   ├── SearchFilter.tsx       # Search and filter controls
    │   └── Pagination.tsx         # Pagination component
    ├── lib/
    │   └── api.ts                 # Axios instance with interceptors
    ├── types/
    │   └── index.ts               # TypeScript interfaces
    └── package.json

```

## Database Schema

### User Model
- `id`: UUID (primary key)
- `email`: String (unique)
- `password`: String (hashed)
- `name`: String (optional)
- `createdAt`: DateTime

### Task Model
- `id`: UUID (primary key)
- `title`: String
- `description`: String (optional)
- `status`: String (PENDING | COMPLETED)
- `userId`: String (foreign key)
- `createdAt`: DateTime
- `updatedAt`: DateTime

### RefreshToken Model
- `id`: UUID (primary key)
- `token`: String (hashed)
- `userId`: String (foreign key)
- `expiresAt`: DateTime
- `createdAt`: DateTime

## API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user
- `POST /auth/refresh` - Refresh access token
- `POST /auth/logout` - Logout user

### Tasks (Protected)
- `POST /tasks` - Create task
- `GET /tasks` - Get all tasks (with pagination, search, filter)
- `GET /tasks/:id` - Get single task
- `PUT /tasks/:id` - Update task
- `DELETE /tasks/:id` - Delete task
- `PATCH /tasks/:id/toggle` - Toggle task status

## Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables (.env):
```env
DATABASE_URL="file:./dev.db"
JWT_ACCESS_SECRET=your-access-secret-key
JWT_REFRESH_SECRET=your-refresh-secret-key
```

4. Run database migrations:
```bash
npx prisma migrate dev
```

5. Start the server:
```bash
npm run dev
```

Backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

Frontend will run on `http://localhost:3000`

## Usage

1. **Register**: Visit `http://localhost:3000/register` and create an account
2. **Login**: Use your credentials to log in
3. **Create Tasks**: Click "Create New Task" button to add tasks
4. **Manage Tasks**: 
   - Edit tasks inline by clicking "Edit"
   - Delete tasks with the "Delete" button
   - Toggle status between Pending/Completed
   - Search tasks using the search bar
   - Filter tasks by status using the dropdown
   - Navigate through pages using pagination controls

## Security Features

- Password hashing with bcrypt (10 salt rounds)
- JWT-based authentication
- HttpOnly cookies for refresh tokens
- Access token expiration (15 minutes)
- Refresh token rotation
- CORS protection
- User-specific data isolation
- SQL injection protection via Prisma ORM
- Input validation on all endpoints

## Testing

All endpoints have been tested successfully:
- ✅ User registration
- ✅ User login
- ✅ Token refresh
- ✅ User logout
- ✅ Create task
- ✅ Get tasks with pagination
- ✅ Search tasks
- ✅ Filter tasks by status
- ✅ Update task
- ✅ Delete task
- ✅ Toggle task status

## Future Enhancements

- Task categories/tags
- Due dates and reminders
- Task priority levels
- Sorting options
- Bulk operations
- Task sharing/collaboration
- Dark mode
- Mobile app
- Email notifications
- Task attachments

## License

MIT

## Author

Task Management System - Built with ❤️ using Node.js and Next.js
