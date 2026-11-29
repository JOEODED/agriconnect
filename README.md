# AgriConnect

A Nigeria-focused marketplace that connects farmers directly with buyers (wholesalers, distributors and retailers).

- Farmers register, list produce with a wholesale price and available quantity.
- Buyers search by product and state, compare prices, place orders and track delivery.
- Placing an order reduces the farmer's available stock in the same transaction.
- Buyers rate farmers after delivery. A 3% platform commission is recorded on every order.
- Market price analytics are computed from live listings.

`frontend/` is React, TypeScript, Vite and Tailwind. `backend/` is Spring Boot, JPA and PostgreSQL.

## Run locally

    cd backend
    docker compose up -d
    export JWT_SECRET=$(openssl rand -hex 32)
    mvn spring-boot:run

    cd frontend && cp .env.example .env && npm install && npm run dev

Open http://localhost:5173. Swagger UI is at http://localhost:8080/swagger-ui.html.

## Configuration

Secrets are never stored in this repository. Set these as environment variables on the host:

| Variable | Purpose |
| --- | --- |
| `JWT_SECRET` | Required. A random string of 32 or more characters. |
| `DB_URL`, `DB_USER`, `DB_PASSWORD` | PostgreSQL connection. |
| `CORS_ORIGIN` | The exact address of the frontend. |
| `VITE_API_URL` | Frontend setting: the address of the backend. |

## Project status

This is a working prototype. Orders and the 3% commission are recorded in the database, but no real money moves: there is no payment processing. Not built yet: demand forecasting, production reports, distributor inventory management, subscriptions and online payments.

Before running this with real users, a business should add payment processing, review how it stores personal data under the Nigeria Data Protection Act, and add terms of service and a privacy policy.

## License

Proprietary. All rights reserved. See `LICENSE`.
