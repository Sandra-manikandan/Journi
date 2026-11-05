# Journi — Personal Trip Planner & Expense Manager

Journi is a full-stack travel planning app that keeps every part of a trip in one
place: accommodation, places to visit, food, transport, expenses and personal
notes. Budget totals update automatically so you can compare planned spending
with what you actually spent.

## Tech stack

| Layer    | Technology                          |
| -------- | ----------------------------------- |
| Frontend | React 19, React Router, Vite        |
| Backend  | Java 21, Spring Boot, Spring Data JPA |
| Database | MySQL                               |

```
React frontend  →  REST API  →  Spring Boot service  →  JPA repository  →  MySQL
```

## Features

- **Trips** — create, view, edit and delete trips with dates, destination, budget and description.
- **Stay** — accommodation name, location, price per night, nights, check-in/out, booking info and notes. Total stay cost is calculated automatically.
- **Places** — entry fee, best time, opening hours, Google Maps link, notes and Planned/Visited status.
- **Food** — restaurants, meal type, estimated price and notes, with a running food budget.
- **Transport** — type, route, price, travel date and booking details.
- **Expenses** — estimated vs actual amounts by category, with automatic totals, variance and remaining budget.
- **Notes** — checklists with completion tracking plus longer notes.
- **Trip overview** — automatic duration, primary stay, place counts and budget tracker in one dashboard.

## Project structure

```
Journi/
├── backend/journi/          Spring Boot application
│   └── src/main/java/com/example/journi/
│       ├── Controller/      REST controllers + global error handler
│       ├── Service/         Business logic and budget calculations
│       ├── Repository/      Spring Data JPA repositories
│       ├── Model/           JPA entities
│       ├── dto/             Trip summary response
│       └── exception/       Custom exceptions
└── frontend/                React + Vite application
    └── src/
        ├── api/             Fetch client and resource APIs
        ├── components/      Shared layout, forms, modal, cards
        ├── hooks/           Trip section data hook
        ├── pages/           Home, Trips, trip form, trip details
        │   └── trip/        Overview, Stay, Places, Food, Transport, Expenses, Notes
        └── utils/           Currency, date and number helpers
```

## Prerequisites

- Java 21 or newer
- Node.js 20 or newer
- MySQL 8 running on `localhost:3306`
- MySQL user with permission to create the `journi_db` database

## Running the backend

The app creates the database and tables automatically on first start
(`createDatabaseIfNotExist=true` and `ddl-auto=update`).

```bash
cd backend/journi
./mvnw spring-boot:run
```

On Windows:

```powershell
cd backend\journi
.\mvnw.cmd spring-boot:run
```

The API runs at **http://localhost:8080**.

### Database configuration

Defaults are in `backend/journi/src/main/resources/application.properties`.
Override them with environment variables if your MySQL credentials differ:

```powershell
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your-password"
$env:DB_URL="jdbc:mysql://localhost:3306/journi_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
.\mvnw.cmd spring-boot:run
```

## Running the frontend

```bash
cd frontend
npm install
npm run dev
```

Open the URL Vite prints (usually **http://localhost:5173**).

The frontend talks to `http://localhost:8080/api` by default. To point it
elsewhere, create `frontend/.env`:

```env
VITE_API_URL=http://localhost:8080/api
```

## REST API

### Trips

| Method | Endpoint                | Purpose                          |
| ------ | ----------------------- | -------------------------------- |
| GET    | `/api/trips`            | List all trips                   |
| GET    | `/api/trips/{id}`       | Get one trip                     |
| GET    | `/api/trips/{id}/summary` | Overview + calculated totals   |
| POST   | `/api/trips`            | Create a trip                    |
| PUT    | `/api/trips/{id}`       | Update a trip                    |
| DELETE | `/api/trips/{id}`       | Delete a trip and all its details |

### Trip sections

Every section follows the same pattern:

| Section   | List / create                        | Update              | Delete              |
| --------- | ------------------------------------ | ------------------- | ------------------- |
| Stay      | `/api/trips/{tripId}/stays`          | `/api/stays/{id}`   | `/api/stays/{id}`   |
| Places    | `/api/trips/{tripId}/places`         | `/api/places/{id}`  | `/api/places/{id}`  |
| Food      | `/api/trips/{tripId}/food`           | `/api/food/{id}`    | `/api/food/{id}`    |
| Transport | `/api/trips/{tripId}/transport`      | `/api/transport/{id}` | `/api/transport/{id}` |
| Expenses  | `/api/trips/{tripId}/expenses`       | `/api/expenses/{id}` | `/api/expenses/{id}` |
| Notes     | `/api/trips/{tripId}/notes`          | `/api/notes/{id}`   | `/api/notes/{id}`   |

`POST` goes to the list/create URL. `PUT` and `DELETE` go to the item URL.

### Example trip request

```json
{
  "name": "Goa Trip",
  "destination": "Goa, India",
  "startDate": "2026-10-15",
  "endDate": "2026-10-18",
  "budget": 15000,
  "description": "A 4-day trip with friends."
}
```

## Scripts

| Command         | Location   | Purpose                  |
| --------------- | ---------- | ------------------------ |
| `npm run dev`   | `frontend` | Start Vite dev server    |
| `npm run build` | `frontend` | Production build         |
| `npm run lint`  | `frontend` | Run oxlint               |
| `./mvnw spring-boot:run` | `backend/journi` | Start Spring Boot |
| `./mvnw test`   | `backend/journi` | Run backend tests |

## Future improvements

User accounts and login, image uploads, Google Maps embeds, day-wise itineraries,
weather, PDF export, trip search filters and estimated-vs-actual charts.
