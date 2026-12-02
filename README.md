# FitJSP: AI Fitness Microservices Platform

Log a workout and get a personalised AI recommendation. Recommendations are generated
asynchronously through an event-driven Spring Boot microservices backend.

## Architecture

```mermaid
flowchart LR
    UI[React + Vite<br/>:5173] -->|JWT| GW[API Gateway<br/>:8080]
    KC[(Keycloak<br/>:8181)] -. issues JWT / JWKS .- GW
    GW --> US[User Service<br/>:8081]
    GW --> AS[Activity Service<br/>:8082]
    GW --> AI[AI Service<br/>:8083]
    US --- PG[(PostgreSQL)]
    AS --- M1[(MongoDB<br/>fitnessactivity)]
    AI --- M2[(MongoDB<br/>fitnessrecommendation)]
    AS -->|publish| MQ{{RabbitMQ}}
    MQ -->|consume| AI
    AI -->|HTTP| GEM[Google Gemini API]
    EU[Eureka :8761] -. discovery .- GW
    CS[Config Server :8888] -. config .- US & AS & AI & GW
```

**Flow:** the user logs in with Keycloak, the React app calls the gateway with a JWT, the gateway
validates it and syncs the user, and the Activity Service stores the activity and publishes an event.
The AI Service consumes it, asks Gemini for a recommendation and stores the result.

## Screenshots

### Activities

![FitJSP activities screen](docs/activities.png)

### Recommendations

![FitJSP recommendation screen](docs/recommendation.png)

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Java 25, Spring Boot 4, Spring Cloud Gateway (WebFlux), Eureka, Config Server |
| Messaging | RabbitMQ (durable queue, direct exchange, JSON messages) |
| Auth | Keycloak, OAuth2 Authorization Code + PKCE, JWT validated via JWKS at the gateway |
| Data | PostgreSQL (users), MongoDB (activities, recommendations) |
| AI | Google Gemini API |
| Frontend | React 19, Vite, Redux Toolkit, Material UI |

## Services

| Service | Port | Responsibility |
|---|---|---|
| Eureka | 8761 | Service discovery |
| Config Server | 8888 | Centralised config (`backend/configserver/src/main/resources/config`) |
| API Gateway | 8080 | Routing, JWT validation, `KeycloakUserSyncFilter` |
| User Service | 8081 | User profiles in PostgreSQL |
| Activity Service | 8082 | Activities in MongoDB, publishes events to RabbitMQ |
| AI Service | 8083 | Consumes events, calls Gemini, stores recommendations |

API routes via the gateway: `/api/users/**`, `/api/activities/**`, `/api/recommendations/**`.

## Key Engineering Decisions

- **RabbitMQ between Activity and AI.** Gemini calls are slow and rate-limited. Publishing an event keeps
  the activity API fast and decouples the two services.
- **Database per service.** Relational user data in PostgreSQL, flexible activity and recommendation
  documents in MongoDB.
- **Auto user sync.** `KeycloakUserSyncFilter` in the gateway reads the JWT claims and creates the user
  in the User Service on first login, so there is no separate registration step.
- **Gemini 429 handling.** On a rate-limit response the AI Service waits and retries once, then stores a
  default recommendation instead of failing the message.
- **Centralised config.** All service settings live in the Config Server. Secrets are `${PLACEHOLDERS}`
  filled from environment variables, never committed.

## Run Locally

### Prerequisites
Java 25, Node 18+, PostgreSQL, MongoDB, RabbitMQ, Keycloak.

### 1. Infrastructure
- PostgreSQL: create database `fitness_user_db`.
- MongoDB on `localhost:27017` (databases are created automatically).
- RabbitMQ on `localhost:5672` (default `guest`/`guest`).
- Keycloak on port **8181**: create realm `fitness-oauth2` and a **public** client
  `ouath2-pkce-client` (spelling as in `frontend/src/authConfig.js`) with PKCE method `S256`,
  valid redirect URI `http://localhost:5173/*` and web origin `http://localhost:5173`.

### 2. Environment variables
Copy `.env.example` to `.env`, fill it in, and make those variables available to the **Config Server**
process (shell environment or your IDE run configuration).

### 3. Start the backend (in this order)
```bash
cd backend/eureka        && ./mvnw spring-boot:run
cd backend/configserver  && ./mvnw spring-boot:run
cd backend/userservice   && ./mvnw spring-boot:run
cd backend/activityservice && ./mvnw spring-boot:run
cd backend/aiservice     && ./mvnw spring-boot:run
cd backend/gateway       && ./mvnw spring-boot:run
```

### 4. Start the frontend
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173 and log in with a Keycloak user.

## Screenshots

### Activity details
![FitTrack activity details screen](docs/activity.png)

### Sign in
![FitTrack sign-in screen](docs/login.png)

## Known Limitations / Next Steps

- Tests are only the default Spring context-load tests. Unit and integration tests are the next addition.
- No Dockerfiles or `docker-compose.yml` yet, so setup is manual.
- No CI pipeline yet.

## Author

Pratik Kolhe · [GitHub](https://github.com/Pratik-65) · [LinkedIn](https://linkedin.com/in/pratikkolhe66) · pratikkolhe66@gmail.com
