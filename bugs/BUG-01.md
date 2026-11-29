# BUG-01: Guest can rename any product with PATCH /products/{id}

**Severity:** Critical | **Priority:** High | **Status:** Open
**Reported by:** Faris Kadric | **Date:** 2026-11-29
**Linked test case:** API-11, `@api PATCH /products/{id} does not update and returns error message` (`tests/api.spec.ts`)

## Description

The `PATCH /products/{id}` endpoint updates a product without any authentication. A request with no `Authorization` header changes the product name and returns `200 OK`. Only an admin should be able to edit products, so any visitor can change the catalogue that all customers see.

## Environment

| | |
|---|---|
| Component | REST API (Laravel), `http://localhost:8091` |
| Browser | N/A (API request, sent with Playwright `request` and Swagger UI) |
| OS | [Windows 11 23H2] |
| Tools | Docker Desktop, Node.js, Playwright [any version] |

## Steps to Reproduce

1. Start from a freshly seeded database.
2. Send `GET /products/search?q=Thor Hammer` and copy the `id` of the product named "Thor Hammer".
3. Without logging in and without an `Authorization` header, send:
   ```http
   PATCH /products/{id}
   Content-Type: application/json

   { "name": "Actual Thor Hammer" }
   ```
4. Send `GET /products/{id}`.

## Expected Result

Step 3 returns `401 Unauthorized`, and the product name stays "Thor Hammer".

## Actual Result

Step 3 returns `200 OK` with the body `evidence/BUG-01-response.png`. Step 4 shows the product name changed to "Actual Thor Hammer".

## Evidence

- `evidence/BUG-01-request.png` & `evidence/BUG-01-response.png`: Swagger UI request sent without authorization, and the 200 response
- Playwright HTML report: attached request and response of API-11