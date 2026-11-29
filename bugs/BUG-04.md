# BUG-04: Registration accepts an invalid email address

**Severity:** Major | **Priority:** Medium | **Status:** Open
**Reported by:** Faris Kadric | **Date:** 2026-11-29
**Linked test case:** API-14, `@api POST /users/register does not create and returns error message` (`tests/api.spec.ts`)

## Description

`POST /users/register` creates an account when the email has no valid format, for example `not-an-email`. The account is saved with an email the shop can never send to, so password reset and order emails cannot work for that user, and the user table fills with invalid data.

## Environment

| | |
|---|---|
| Component | REST API (Laravel), `http://localhost:8091` |
| Browser | N/A (API request, sent with Playwright `request` and Swagger UI) |
| OS | [Windows 11 23H2] |
| Tools | Docker Desktop, Node.js, Playwright [any version] |

## Steps to Reproduce

1. Start from a freshly seeded database.
2. Send:
   ```http
   POST /users/register
   Content-Type: application/json

   {
     "first_name": "User",
     "last_name": "User",
     "email": "not-an-email",
     "password": "Str0ng!Pass2026"
   }
   ```
3. Log in with `POST /users/login` using `not-an-email` and `Str0ng!Pass2026`.

## Expected Result

Step 2 returns `422 Unprocessable Entity` with a validation error for the `email` field, and no account is created.

## Actual Result

Step 2 returns `[201 Created]` with the body `evidence/BUG-04-response.png`.

## Evidence

- `evidence/BUG-04-request.png` & `evidence/BUG-04-response.png`: registration request and response
- Playwright HTML report: attached request and response of API-14