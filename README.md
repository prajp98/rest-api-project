# REST API with JWT Authentication & Role-Based Access

A full-stack starter project with:

- Spring Boot backend
- JWT authentication
- Role-based access (`USER`, `ADMIN`)
- Task CRUD API
- Validation and global error handling
- Swagger/OpenAPI docs
- React UI for register/login/task testing
- Docker Compose for PostgreSQL

## Project structure

```text
scalable-rest-api-project/
├── backend/
├── frontend/
├── docs/
└── README.md
```

## Backend features

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `GET /api/v1/tasks`
- `POST /api/v1/tasks`
- `GET /api/v1/tasks/{id}`
- `PUT /api/v1/tasks/{id}`
- `DELETE /api/v1/tasks/{id}`
- `GET /api/v1/tasks/admin/all` (ADMIN only)

## Demo admin account

- Email: `admin@example.com`
- Password: `Admin@123`

## Tech stack

- Java 17
- Spring Boot 3
- Spring Security
- JWT
- Spring Data JPA
- PostgreSQL
- Swagger/OpenAPI
- React + Vite

## Local setup

### 1) Start PostgreSQL
```bash
cd backend
docker-compose up -d
```

Swagger UI:
- `http://localhost:8080/swagger-ui.html`

### 3) Run frontend
```bash
cd frontend
npm install
npm run dev
```

Frontend:
- `http://localhost:5173`

## Environment configuration

Update `backend/src/main/resources/application.yml` if needed:

- datasource URL
- datasource username/password
- JWT secret

JWT secret must be at least 32 characters long.

## API behavior

- Passwords are stored using BCrypt hashing.
- All protected endpoints require `Authorization: Bearer <token>`.
- Users can only access their own tasks.
- Admins can access the admin task view.

## Scalability notes

This project is organized as a modular monolith:
- controller layer for HTTP endpoints
- service layer for business logic
- repository layer for persistence
- DTOs for request/response boundaries
- stateless JWT auth for horizontal scaling

To scale further:
- move task module into its own service
- add Redis caching for frequently read endpoints
- add async processing for background jobs
- deploy behind a load balancer
- store logs centrally and add metrics/alerts

## Swagger and Postman

Swagger/OpenAPI is available at `/swagger-ui.html`.
http://localhost:8080/swagger-ui/index.html

A Postman collection can be imported from the `docs/` folder.
