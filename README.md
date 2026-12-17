# Smart Pharmacy Inventory & Medicine Expiry Management System
**LNCT – HCL Training Mini Hackathon (17–18 Dec 2026) · Problem Statement 5**

A Spring Boot application for medical stores: track medicines and batches, record sales with automatic stock
reduction, get low-stock and expiry alerts, block sales of expired medicines, and view daily sales reports.

## Tech stack
Java 17 · Spring Boot 3.3 · Spring Core (IoC/DI) · Spring Data JPA / Hibernate · MySQL 8 · Spring Security · React 18 (Vite) · Postman

## How it works (business rules)
- A **Medicine** (name, price, low-stock threshold) has many **Batches** (batch number, quantity, expiry date).
- A **Sale** has many **SaleDetails**; each line records which batch the units came from.
- Selling reduces stock automatically, taking units from the **earliest-expiring non-expired batch first (FEFO)**.
- **Expired batches are never sold.** If a medicine only has expired stock the API returns `422`; if there is not enough valid stock it returns `409`. A failed sale changes nothing (transactional).
- **Low stock** = sellable (non-expired) units ≤ the medicine's threshold.
- **Expiring** = batches with stock expiring within N days (default 30, configurable); already-expired batches are included and flagged `EXPIRED`.

## Setup
1. Install JDK 17+, Maven 3.9+ and MySQL 8.
2. Edit `src/main/resources/application.properties` (or set env vars `DB_USERNAME`, `DB_PASSWORD`). The database `pharmacy_db` is created automatically; `database/pharmacy_schema.sql` is the equivalent manual script.
3. Run: `mvn spring-boot:run`
4. Open http://localhost:8080 — the React app is already built into `src/main/resources/static`, so Node is not needed to run the project. Log in: **admin / admin123** (created on first start; change it in `application.properties`).
5. Demo data (5 medicines incl. low-stock, expiring and expired batches) loads on first start. Disable with `pharmacy.seed-demo-data=false`.

## Authentication
Spring Security protects every `/api/**` endpoint with **HTTP Basic** (admin credentials checked against the `Admin` table, BCrypt-hashed). It is stateless (no session or cookies). The React login screen calls `GET /api/admin/me` and keeps the credentials in `sessionStorage` for that tab only. In Postman use Authorization → Basic Auth → admin / admin123. Missing or invalid credentials → `401`.

## React frontend (`frontend/`)
Pages: Login, Dashboard (alerts + today's sales), Medicines (add/edit medicine, add/edit batches, search), New Sale (multi-line cart + receipt), Daily Report.
```
cd frontend
npm install
npm run dev      # dev server on http://localhost:5173 (proxies /api to the backend on 8080)
npm test         # 8 component tests against a mocked backend
npm run build    # writes the production build into ../src/main/resources/static
```
Run `npm run build` after changing frontend code, then restart the Spring Boot app.

## REST API
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/medicines` | Add a medicine (optionally with its first batch) |
| GET | `/api/medicines?search=` | List medicines with batches and stock |
| GET | `/api/medicines/{id}` | One medicine |
| PUT | `/api/medicines/{id}` | Update medicine details |
| POST | `/api/medicines/{id}/batches` | Add a batch (receive stock) |
| PUT | `/api/medicines/{id}/batches/{batchId}` | Update batch quantity / expiry date |
| POST | `/api/sales` | Record a sale (auto stock reduction, expired blocked) |
| GET | `/api/sales/{id}` | View a sale |
| GET | `/api/medicines/low-stock` | Low-stock alerts |
| GET | `/api/medicines/expiring?days=30` | Medicines approaching expiry |
| GET | `/api/reports/daily-sales?date=yyyy-MM-dd` | Daily sales report (date optional = today) |
| GET | `/api/admin/me` | Confirms admin login |

### Examples
```json
POST /api/medicines
{ "name": "Azithromycin 500mg", "manufacturer": "Zydus", "category": "Antibiotic", "price": 22.50,
  "lowStockThreshold": 15,
  "batch": { "batchNumber": "AZI-F601", "quantity": 100, "expiryDate": "2028-06-30" } }

POST /api/sales
{ "customerName": "Ravi Sharma", "items": [ { "medicineId": 1, "quantity": 5 }, { "medicineId": 4, "quantity": 2 } ] }
```
Errors are JSON: `{ "timestamp", "status", "error", "message", "errors" }` (400 validation, 404 not found, 409 conflict/insufficient stock, 422 expired medicine).

## Testing with Postman
Import `postman/Pharmacy_Inventory.postman_collection.json` and run the folder top to bottom on a fresh database. Each request has a status-code test, including negative cases (unauthenticated, expired medicine, insufficient stock, validation, not found).

## Project structure
```
entity/      Admin, Medicine, Batch, Sale, SaleDetails      (JPA entities)
repository/  Spring Data JPA repositories                   (@Repository)
service/     MedicineService, SaleService, InventoryAlertService, ReportService   (@Service)
component/   ExpiryPolicy, MedicineMapper, DemoDataSeeder   (@Component)
controller/  REST controllers (@RestController)
config/      Spring Security, admin user details
exception/   Custom exceptions + global JSON error handler
frontend/    React (Vite) source; the production build is served from src/main/resources/static
```

## Hackathon requirement checklist
| Requirement (from problem statement PDF) | Where |
|---|---|
| Admin login | Spring Security HTTP Basic against the `Admin` table (BCrypt) + React login page |
| Add and update medicine details | `POST/PUT /api/medicines`, React "Add medicine" / "Edit details" |
| Medicine name, batch number, quantity, expiry date | `Medicine` + `Batch` entities, batch endpoints |
| Record medicine sales | `POST /api/sales`, React "New Sale" |
| Automatically reduce stock after sales | `SaleService.createSale` (FEFO, transactional) |
| Low-stock alerts | `GET /api/medicines/low-stock`, dashboard |
| Medicines approaching expiry | `GET /api/medicines/expiring`, dashboard |
| Daily sales reports | `GET /api/reports/daily-sales`, React "Daily Report" |
| Prevent selling expired medicines | Expired batches excluded; `422` if only expired stock |
| Tables: Admin, Medicine, Batch, Sale, SaleDetails | `entity/` + `database/pharmacy_schema.sql` |
| All 7 expected REST endpoints | Implemented with the exact paths/methods from the PDF |
| Core Java, OOP, Collections, Exception Handling | Entities, streams/collections, custom exception hierarchy |
| Spring Core DI/IoC, `@Component @Service @Repository @Autowired` | All layers |
| `@RestController @GetMapping @PostMapping @PutMapping` | `controller/` |
| MySQL + Spring Data JPA / Hibernate | `application.properties`, `repository/` |
| Postman | `postman/` collection |
| Frontend (Thymeleaf or React) and Spring Security | React app in `frontend/`, `config/SecurityConfig` |
| ≥ 5 working REST APIs | 12 endpoints |
| GitHub repo, live demo, presentation with screenshots | Team to complete (see below) |

## Push to GitHub
```
git init
git add .
git commit -m "Pharmacy inventory system - LNCT HCL mini hackathon"
git branch -M main
git remote add origin https://github.com/<your-username>/pharmacy-inventory.git
git push -u origin main
```
Make commits from every team member's account/machine so all 5 contributions are visible.

## Suggested live-demo flow (≈5 min)
1. Log in → Dashboard shows low-stock and expiring alerts. 2. Add a medicine with a batch. 3. Sell Paracetamol → stock drops, FEFO batch used. 4. Try selling Cough Syrup → blocked (expired). 5. Daily Report → totals. 6. Show Postman collection passing.
