# AgriConnect

A Nigeria-focused marketplace that connects farmers directly with buyers (wholesalers, distributors and retailers).

- Farmers register, list produce with a wholesale price and available quantity.
- Buyers search by product and state, compare prices, place orders and track delivery.
- Placing an order reduces the farmer's available stock in the same transaction.
- Buyers rate farmers after delivery. A 3% platform commission is recorded on every order.
- Market price analytics are computed from live listings.

`frontend/` is React, TypeScript, Vite and Tailwind. `backend/` is Spring Boot, JPA and PostgreSQL.

## Run locally

    cd backend && docker compose up -d && mvn spring-boot:run
    cd frontend && cp .env.example .env && npm install && npm run dev

Open http://localhost:5173. Swagger UI is at http://localhost:8080/swagger-ui.html.

## Not built yet
Demand forecasting, production reports, distributor inventory management, subscriptions and online payments.
