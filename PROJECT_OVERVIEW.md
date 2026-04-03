# Task Tracker POC - Project Documentation

## 1. Project Overview
The **Task Tracker POC** is a full-stack web application designed to manage, assign, and track tasks within an organization. It features a robust **ASP.NET Core Web API** backend and a modern **Angular** frontend. The system provides role-based access control (RBAC) to ensure that administrators can manage work while users can focus on their assigned responsibilities.

### Core Features:
- **Authentication**: Secure login/register with JWT and password hashing (BCrypt).
- **Role Management**: Separate permissions for **Admin** and **User (Employee)**.
- **Task Management**: Create, Read, Update, and Delete (CRUD) operations for tasks.
- **Task Assignment**: Admins can assign tasks to specific users.
- **Activity Logging**: Automated tracking of task changes (status updates, edits, etc.).
- **Real-time Feedback**: User-friendly notifications and status indicators.

---

## 2. Technology Stack & Features

### Backend (POCBackendAPI)
- **Framework**: .NET 8/9 with ASP.NET Core Web API.
- **Database**: SQL Server (Express) with **Entity Framework Core (EF Core)**.
- **Security**: JWT (JSON Web Token) Bearer Authentication & Role-Based Authorization.
- **API Documentation**: **Swagger/OpenAPI** for easy testing and exploration.
- **Encryption**: **BCrypt.Net** for secure password storage.
- **Middleware**: Custom Logging and Global Error Handling.
- **Migrations**: Automated database schema management and seeding.

### Frontend (task-tracker-frontend)
- **Framework**: Angular 18/19 (Standalone Components).
- **Styling**: Vanilla SCSS with a custom premium design system.
- **State Management**: RxJS for reactive data handling and service-based states.
- **Routing**: Angular Router with **Auth Guards** and **Admin Guards**.
- **Icons & Fonts**: Google Fonts (Inter/Outfit) and modern icon sets.

---

## 3. Database Schema (Functional Entities)

The system uses three primary entities:

### 1. User (`User.cs`)
- `Id`: Unique identifier.
- `Username` & `PasswordHash`: Authentication credentials.
- `Email`: Contact info.
- `Role`: "Admin" or "User".
- `IsActive`: Status for account management.

### 2. Task (`Task.cs`)
- `Id`, `Title`, `Description`.
- `Priority`: Low, Normal, High.
- `Status`: Pending, In Progress, Completed.
- `AssignedUserId`: Foreign Key linking to a User.
- `DueDate`: Deadline for completion.
- `CreatedAt`, `UpdatedAt`: Automatic timestamps.

### 3. Activity Log (`ActivityLog.cs`)
- `Id`, `TaskId`.
- `Action`: Description of the change (e.g., "Status updated").
- `Details`: JSON or text detail of what changed.
- `UserId`: Who performed the action.
- `Timestamp`.

---

## 4. API Endpoints (Backend Architecture)

The backend follows a RESTful architecture:

| Controller | Endpoint | Method | Description | Access |
| :--- | :--- | :---: | :--- | :--- |
| **Auth** | `/api/auth/register` | `POST` | Create a new account | Public |
| **Auth** | `/api/auth/login` | `POST` | Generate JWT token | Public |
| **Users** | `/api/users` | `GET` | List all available users | Admin |
| **Tasks** | `/api/tasks` | `GET` | Get all tasks (Admin) or User-tasks | Auth |
| **Tasks** | `/api/tasks/{id}` | `GET` | Get single task details | Auth |
| **Tasks** | `/api/tasks` | `POST` | Create a new task | Admin |
| **Tasks** | `/api/tasks/{id}` | `PUT` | Update task details/status | Auth |
| **Tasks** | `/api/tasks/{id}` | `DELETE` | Remove a task | Admin |

---

## 5. Frontend Architecture (Components & Services)

The Angular frontend is structured for scalability and reusability.

### Core Components:
- **Auth Component**: Login and Registration forms with validation.
- **Dashboard Component**: The central hub for viewing tasks with filters (Priority, Status).
- **Assigned Tasks Component**: Focused view for regular users to see their own workload.
- **Task History Component**: Timeline view of all activity logs for a specific task.
- **Admin Panel**: Interfaces for creating and assigning tasks to team members.

### Shared Services:
- `AuthService`: Manages login, token storage, and user role state.
- `TaskService`: Handles API calls for CRUD operations.
- `UserService`: Fetches user lists for task assignment.
- `NotificationService`: Provides toast messages for success/failure feedback.

---

## 6. JWT Authentication Flow

1. **Request**: User submits credentials to `/api/auth/login`.
2. **Verification**: Backend checks the username and verifies the BCrypt hashed password matches.
3. **Token Generation**: Backend signs a JWT containing the `UserId`, `Username`, and `Role` using a secret key (`JwtSecret`).
4. **Storage**: Frontend receives the token and stores it in `localStorage`.
5. **Authorization**: Every subsequent HTTP request includes `Authorization: Bearer <token>` in the header.
6. **Validation**: Backend middleware validates the signature and expiration. If valid, it extracts user claims and allows the action based on the `Role`.

---

## 7. Operational Walkthrough (Functional Example)

### Scenario: Admin Assigns a Priority Task

1. **Step 1 (Login)**: An Admin user (username: `admin`) logs into the system.
2. **Step 2 (Create Task)**: Admin clicks "Add New Task". They fill in:
   - *Title*: "Update Project Docs".
   - *Assigned To*: "user1".
   - *Priority*: "High".
   - *Due Date*: Tomorrow.
3. **Step 3 (Persistence)**: The backend saves the task and creates an initial **Activity Log** record: *"Task Created/Assigned to user1"*.
4. **Step 4 (User Action)**: `user1` logs in. They immediately see a "High" priority task on their **Assigned Tasks** dashboard.
5. **Step 5 (Update Status)**: `user1` clicks "Start Task". The frontend sends a `PUT` request to update the status to "In Progress".
6. **Step 6 (History Audit)**: The Admin views the task later and clicks "View History". They see two logs:
   - [Admin] Created task (10:00 AM).
   - [user1] Changed status to 'In Progress' (10:15 AM).
7. **Step 7 (Completion)**: `user1` completes the work, changes status to 'Completed'. The Admin can now see the task moved to the "Finished" category.

---

## 8. Summary of Tech Features

| Feature | Technology Used | Benefit |
| :--- | :--- | :--- |
| **Auto-Migration** | EF Core `MigrateAsync` | DB is always up-to-date on any machine. |
| **Password Hashing** | BCrypt.Net | Protects user passwords against leaks. |
| **Role Guards** | Angular `CanActivate` | Prevents unauthorized users from visiting Admin routes. |
| **Global Logger** | Custom Middleware | Centralized tracking of API requests and error patterns. |
| **Reactive State** | RxJS Behaviors | UI updates instantly when tasks are modified. |

---
*Created by Antigravity AI - Project POC Documentation.*
