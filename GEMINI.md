# LeetClone Project - GEMINI.md

This file documents the current state of the LeetClone project and provides instructions for resuming the workflow.

## Project Overview
LeetClone is a full-stack platform for competitive programming. 
- **Backend**: Spring Boot (Java 21), PostgreSQL, Docker-based code execution.
- **Frontend**: React (TypeScript), TailwindCSS (Pure Black Theme).
- **Execution Engine**: Isolated Docker containers with strict timeouts and security constraints.

## Current Progress

### Phase 1: Infrastructure & Database (COMPLETED)
- [x] Docker Compose setup for PostgreSQL (`myapp/docker-compose.yml`).
- [x] Backend dependencies configured in `build.gradle`.
- [x] JPA Entities: `User`, `Question`, `TestCase`, `Submission`.
- [x] PostgreSQL connection and JPA settings in `application.properties`.

### Phase 2: Security & Authentication (COMPLETED)
- [x] JWT Utility classes (`JwtUtils`).
- [x] Spring Security configuration (`WebSecurityConfig`).
- [x] Auth Controller for Signin/Signup with role-based access (ADMIN/USER).
- [x] UserRepository and UserDetailsService implementation.

### Phase 3: Execution Engine & Core APIs (COMPLETED)
- [x] `DockerExecutionEngine` implemented with:
    - Network disabled (`none`).
    - Non-root user (`1000:1000`).
    - Resource limits (Memory: 128MB, CPU: 0.5).
    - Output redirection via terminal `>` (`output.txt` and `error.txt`).
    - Timeout enforcement.
- [x] `SubmissionService` and `SubmissionController` for processing code submissions asynchronously.
- [x] `QuestionService` and `QuestionController` for question management (Admin) and browsing (User).
- [x] Search (query/tags) and Pagination implemented for questions.

### Phase 4: Frontend (COMPLETED)
- [x] Initialize React + Vite + TypeScript application.
- [x] Configure TailwindCSS with Pure Black (`#000`) theme.
- [x] Implement Auth pages (Login/Signup) with JWT integration.
- [x] Implement Question List page with search and pagination.
- [x] Implement Code Editor (Monaco) and Submission flow.
- [x] Implement Admin dashboard for question management.

### Phase 5: Deployment (COMPLETED)
- [x] Create multi-stage Dockerfile for Spring Boot backend.
- [x] Create multi-stage Dockerfile for React frontend with Nginx proxy.
- [x] Implement root-level `docker-compose.yml` for full orchestration.
- [x] Configure Docker-in-Docker socket mounting for the execution engine.

### Phase 6: Optimization & Developer Experience (COMPLETED)
- [x] **Build Performance**: Implemented Docker layer caching and parallel Gradle builds using all CPU cores (`--parallel`, `--max-workers`).
- [x] **Stability**: Added healthchecks and `depends_on` conditions to ensure backend only starts when the database is fully ready.
- [x] **Dev Workflow**: Created `docker-compose.dev.yml` with hot reload support for both Frontend (Vite) and Backend (Spring Boot DevTools).
- [x] **Expanded Language Support**: Added Java 21 support to the execution engine.
- [x] **Driver-Led Validation**: Implemented support for questions where the driver code handles validation.
    - Added `useDriverValidation` flag to `Question` model.
    - If enabled, `SubmissionService` considers a test case successful if the output is exactly "VALID".
    - "Expected Output" remains as a manual reference for users.
- [x] **Self-Contained Testing**: Configured H2 in-memory database for testing and integrated automated test execution into the main Docker build pipeline.
- [x] **Dev Hot Reload Fixes**:
    - Fixed shell variable expansion issue in `docker-compose.dev.yml` where `$(nproc)` was passed literally to Gradle.
    - Resolved `vite: not found` by automating `npm install` inside the frontend dev container startup sequence.


## Running the Application

### Production Mode
Standard containerized deployment (Accessible at `http://localhost:3000`):
```bash
docker-compose up --build
```

### Development Mode (Hot Reload)
Fast iteration with instant updates (Accessible at `http://localhost:3000`):
```bash
docker-compose -f docker-compose.dev.yml up
```

### Port Mappings
- **Frontend**: 3000 (Mapped from 80/5173 in container)
- **Backend**: 8080 (Mapped from 8080 in container)
- **Database**: 5432 (Mapped in Dev mode)

### Database Access
To access the database terminal in development mode, run:
```bash
./view_db.sh
```

To wipe all data from the database (TRUNCATE all tables), run:
```bash
./clear_db.sh
```

## Project Conclusion
The LeetClone project is now fully implemented and containerized. It features a robust backend with Docker-based code execution, a secure JWT-based authentication system with optional TOTP, and a modern, themed frontend.
