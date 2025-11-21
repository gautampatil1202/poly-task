# PolyTask

A polyglot monorepo task manager application demonstrating a multi-language microservices architecture.

## Architecture

- **Go Backend** (`backend-go/`): Primary REST API server handling task CRUD operations
- **Java Analytics Service** (`analytics-java/`): Spring Boot microservice for computing task statistics
- **React Frontend** (`frontend-ts/`): TypeScript + React application with Vite

## Prerequisites

- Go 1.21 or higher
- Java 17 or higher
- Maven 3.6+
- Node.js 18+ and npm

## Getting Started

### 1. Start the Java Analytics Service

```bash
cd analytics-java
mvn spring-boot:run
```

The service will start on port **8081**.

### 2. Start the Go Backend

In a new terminal:

```bash
cd backend-go
go mod tidy
go run .
```

The backend will start on port **8080**.

### 3. Start the Frontend

In a new terminal:

```bash
cd frontend-ts
npm install
npm run dev
```

The frontend will start on port **5173** and automatically proxy API requests to the Go backend.

## Usage

1. Open your browser to `http://localhost:5173`
2. Create tasks using the input field
3. Toggle task completion status
4. View statistics (total tasks, completed tasks, completion rate) computed by the Java analytics service

## API Endpoints

### Go Backend (port 8080)

- `GET /api/tasks` - Get all tasks
- `POST /api/tasks` - Create a new task (body: `{ "title": "string" }`)
- `PUT /api/tasks/{id}` - Toggle task completion status
- `GET /api/stats` - Get statistics (calls Java service internally)

### Java Analytics Service (port 8081)

- `POST /analytics` - Compute statistics from a list of tasks

## Environment Variables

- `ANALYTICS_URL` - Override the default Java service URL (default: `http://localhost:8081/analytics`)

## Project Structure

```
poly-task/
├── backend-go/          # Go REST API
│   ├── main.go
│   └── go.mod
├── analytics-java/      # Java Spring Boot service
│   ├── pom.xml
│   └── src/
│       └── main/
│           ├── java/com/example/analytics/
│           └── resources/application.properties
├── frontend-ts/         # React + TypeScript frontend
│   ├── package.json
│   ├── vite.config.ts
│   └── src/
│       ├── App.tsx
│       └── main.tsx
└── README.md
```

