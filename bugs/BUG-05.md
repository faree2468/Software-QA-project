# BUG-05: Payment check accepts bank transfer details that are not valid

**Severity:** Major | **Priority:** Medium | **Status:** Open
**Reported by:** Faris Kadric | **Date:** 2026-11-29
**Linked test case:** API-15, `@api POST /payment/check does not create (invalid account number, name and bank name) and returns error message` (`tests/api.spec.ts`)

## Description

`POST /payment/check` approves a bank transfer payment without validating the bank details. It accepts placeholder text (`"string"`) as the bank name and account name, and an account number of any length. A client that calls the API directly can complete checkout with payment details that are not real.

## Environment

| | |
|---|---|
| Component | REST API (Laravel), `http://localhost:8091` |
| Browser | N/A (API request, sent with Playwright `request` and Swagger UI) |
| OS | [Windows 11 23H2] |
| Tools | Docker Desktop, Node.js, Playwright [any version] |
| Test data | Fresh database (`php artisan migrate:fresh --seed`) |

## Steps to Reproduce

1. Start from a freshly seeded database.
2. Send:
   ```http
   POST /payment/check
   Content-Type: application/json

   {
     "payment_method": "bank-transfer",
     "payment_details": {
       "bank_name": "string",
       "account_name": "string",
       "account_number": "{13-digit timestamp, e.g. 1764420000000}"
     }
   }
   ```
3. In the shop, go to checkout, choose **Bank Transfer** and enter the same three values.

## Expected Result

Step 2 returns `422 Unprocessable Entity` with validation errors for the invalid fields, following the same rules as the checkout form: [paste the form's rules, for example the allowed characters and length of the account number].

## Actual Result

Step 2 returns `[200 OK]` with the body `evidence/BUG-05-response.png`. [Step 3: the checkout form shows validation errors for the same values.]

## Evidence

- `evidence/BUG-05-request.png` & `evidence/BUG-05-response.png`: request and response
- Playwright HTML report: attached response of API-15