# BUG-02: Guest can create a brand with POST /brands

**Severity:** Major | **Priority:** Medium | **Status:** Open
**Reported by:** Faris Kadric | **Date:** 2026-11-29
**Linked test case:** API-12, `@api POST /brands does not create and returns error message` (`tests/api.spec.ts`)

## Description

The `POST /brands` endpoint creates a new brand without any authentication. Brands are admin-managed data and appear in the shop's brand filter, so any visitor can add entries that customers then see.

## Environment

| | |
|---|---|
| Component | REST API (Laravel), `http://localhost:8091` |
| Browser | N/A (API request, sent with Playwright `request` and Swagger UI) |
| OS | [Windows 11 23H2] |
| Tools | Docker Desktop, Node.js, Playwright [any version] |

## Steps to Reproduce

1. Start from a freshly seeded database.
2. Without logging in and without an `Authorization` header, send:
   ```http
   POST /brands
   Content-Type: application/json

   { "name": "Bosch", "slug": "Bosch" }
   ```
3. Send `GET /brands`.
4. Open the shop's home page and look at the brand filter.

## Expected Result

Step 2 returns `401 Unauthorized`, and no brand is created.

## Actual Result

Step 2 returns `[201 Created]` with the body `evidence/BUG-02-response.png`.

## Evidence

- `evidence/BUG-02-request.png` & `evidence/BUG-02-response.png`: request sent without authorization, and the response
- Playwright HTML report: attached request and response of API-12