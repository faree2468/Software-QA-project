# BUG-03: Registration accepts first and last names without any letters

**Severity:** Minor | **Priority:** Low | **Status:** Open
**Reported by:** Faris Kadric | **Date:** 2026-11-29
**Linked test case:** API-13, `@api POST /users/register does not create (invalid first and last name) and returns error message` (`tests/api.spec.ts`)

## Description

`POST /users/register` creates an account when the first and last name are a single underscore (`_`). The names are only checked for being present, not for containing letters. Accounts with names like this appear on invoices, order history and the account page, and the shop cannot address the customer properly.

This is a different field and a different check from BUG-04 (invalid email). The request below uses a valid email, so only the names are invalid.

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
     "first_name": "_",
     "last_name": "_",
     "email": "invalid.names-{timestamp}@example.com",
     "password": "Str0ng!Pass2026"
   }
   ```
3. Log in with `POST /users/login` using that email and password, then send `GET /users/me` with the returned token.
4. [Optional] Try the same names in the registration form in the shop and note whether the form rejects them.

## Expected Result

Step 2 returns `422 Unprocessable Entity` with validation errors for `first_name` and `last_name`, because a name must contain at least one letter. No account is created.

## Actual Result

Step 2 returns `[201 Created]` with the body `evidence/BUG-03-response.png`. Step 3 returns the user with `first_name` and `last_name` set to `_`. [Step 4: the form rejects / accepts the same names.]

## Evidence

- `evidence/BUG-03-request.png` & `evidence/BUG-03-response.png` : registration request and response
- Playwright HTML report: attached response of API-13