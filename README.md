# Journi — Personal Trip Planner & Travel Journal

Journi is a full-stack travel app built around your own account. Sign up, plan
trips with the people, budget and details that matter, then mark a trip as a
success to rate it and write a dated travel journal. Every account starts empty
and only ever sees its own trips.

## Tech stack

| Layer    | Technology                            |
| -------- | ------------------------------------- |
| Frontend | React 19, React Router, Vite          |
| Backend  | Java 21, Spring Boot, Spring Data JPA |
| Database | MySQL                                 |

```
React frontend  →  REST API  →  Spring Boot service  →  JPA repository  →  MySQL
```

## Features

- **Accounts** — username + password signup and login. Passwords are hashed with
  BCrypt and sessions use opaque bearer tokens stored in `auth_tokens` (valid for
  30 days). Logging out revokes the token.
- **Private trips** — each trip belongs to the account that created it. Requests
  for another account's trip return `404`, including every section and journal.
- **Trips** — destination, dates, budget, trip partners, an overall note and a
  "this trip was a success" checkbox. Edit or delete any trip at any time.
- **Trip sections** — keep the separate detail pages: Stay, Places, Food,
  Transport, Expenses and Notes. Budget totals update automatically.
- **Success + satisfaction** — mark a trip complete and give it a 1–5 star
  satisfaction rating. Clearing the success flag also clears the rating.
- **Travel journal** — successful trips unlock a diary-style journal with any
  number of dated entries. Entries can be added, edited and deleted. The journal
  is read-only locked until the trip is marked successful.
- **Trip overview** — duration, partners, place counts, budget tracker and a
  shortcut into the journal, all in one dashboard.

## Project structure

```
Journi/
├── backend/journi/          Spring Boot application
│   └── src/main/java/com/example/journi/
│       ├── Controller/      REST controllers + global error handler
│       ├── Service/         Business logic, auth, access checks, budget totals
│       ├── Repository/      Spring Data JPA repositories
│       ├── Model/           JPA entities (User, Trip, JournalEntry, ...)
│       ├── config/          CORS, current-user resolver
│       ├── dto/             Auth, summary and success request/response records
│       └── exception/       Custom exceptions
└── frontend/                React + Vite application
    └── src/
        ├── api/             Fetch client with bearer-token handling
        ├── auth/            Auth context (login, signup, logout)
        ├── components/      Layout, route guards, forms, stars, cards, modal
        ├── hooks/           Trip section data hook
        ├── pages/           Auth, Trips, trip form, trip details
        │   └── trip/        Overview, Stay, Places, Food, Transport, Expenses, Notes, Journal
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

### Starting fresh

There is no seed or demo data. To wipe everything and start with an empty
database, stop the backend and run:

```sql
DROP DATABASE journi_db;
```

The next backend start recreates it empty.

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

## How it works

1. Open the app and **create an account** (or log in if you already have one).
2. Your trip list starts empty. Choose **Plan a trip**.
3. Fill in the destination, dates, budget, trip partners and notes.
4. Add details across Stay, Places, Food, Transport, Expenses and Notes.
5. When the trip is done, tick **This trip was a success** and pick a
   satisfaction rating from 1 to 5 stars.
6. Open the **Journal** tab and write as many dated entries as you like.

The API requires the header `Authorization: Bearer <token>` on every request
except signup and login. The frontend stores the token in `localStorage` under
`journi_token`.

## REST API

### Authentication

| Method | Endpoint             | Purpose                              |
| ------ | -------------------- | ------------------------------------ |
| POST   | `/api/auth/signup`   | Create an account and receive a token |
| POST   | `/api/auth/login`    | Log in and receive a token            |
| POST   | `/api/auth/logout`   | Revoke the current token              |
| GET    | `/api/auth/me`       | Return the signed-in user             |

### Trips

| Method | Endpoint                   | Purpose                          |
| ------ | -------------------------- | -------------------------------- |
| GET    | `/api/trips`               | List the current user's trips    |
| GET    | `/api/trips/{id}`          | Get one trip                     |
| GET    | `/api/trips/{id}/summary`  | Overview + calculated totals     |
| POST   | `/api/trips`               | Create a trip                    |
| PUT    | `/api/trips/{id}`          | Update a trip                    |
| PATCH  | `/api/trips/{id}/success`  | Set success flag and rating      |
| DELETE | `/api/trips/{id}`          | Delete a trip and all its details |

### Trip sections

Every section follows the same pattern:

| Section   | List / create                          | Update                  | Delete                  |
| --------- | -------------------------------------- | ----------------------- | ----------------------- |
| Stay      | `/api/trips/{tripId}/stays`            | `/api/stays/{id}`       | `/api/stays/{id}`       |
| Places    | `/api/trips/{tripId}/places`           | `/api/places/{id}`      | `/api/places/{id}`      |
| Food      | `/api/trips/{tripId}/food`             | `/api/food/{id}`        | `/api/food/{id}`        |
| Transport | `/api/trips/{tripId}/transport`        | `/api/transport/{id}`   | `/api/transport/{id}`   |
| Expenses  | `/api/trips/{tripId}/expenses`         | `/api/expenses/{id}`    | `/api/expenses/{id}`    |
| Notes     | `/api/trips/{tripId}/notes`            | `/api/notes/{id}`       | `/api/notes/{id}`       |
| Journal   | `/api/trips/{tripId}/journal`          | `/api/journal/{id}`     | `/api/journal/{id}`     |

`POST` goes to the list/create URL. `PUT` and `DELETE` go to the item URL.

### Example requests

Sign up:

```json
POST /api/auth/signup
{
  "username": "your-name",
  "password": "secret123"
}
```

Create a trip:

```json
POST /api/trips
{
  "name": "Goa Trip",
  "destination": "Goa, India",
  "startDate": "2026-12-10",
  "endDate": "2026-12-14",
  "budget": 25000,
  "partners": "Ravi, Neha",
  "description": "Five days by the sea with friends.",
  "successful": false,
  "satisfaction": null
}
```

Mark it successful with a rating:

```json
PATCH /api/trips/1/success
{
  "successful": true,
  "satisfaction": 4
}
```

Write a journal entry:

```json
POST /api/trips/1/journal
{
  "entryDate": "2026-12-11",
  "title": "The first morning by the sea",
  "content": "We woke up before sunrise and walked down to the water..."
}
```

## Scripts

| Command                  | Location         | Purpose                  |
| ------------------------ | ---------------- | ------------------------ |
| `npm run dev`            | `frontend`       | Start Vite dev server    |
| `npm run build`          | `frontend`       | Production build         |
| `npm run lint`           | `frontend`       | Run oxlint               |
| `./mvnw spring-boot:run` | `backend/journi` | Start Spring Boot        |
| `./mvnw test`            | `backend/journi` | Run backend tests        |

## Future improvements

Image uploads, Google Maps embeds, day-wise itineraries, weather, PDF export,
trip search filters and estimated-vs-actual spending charts.
