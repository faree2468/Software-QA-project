# Software QA Project - Practice Software Testing

This repository contains automated tests for [Practice Software Testing](https://practicesoftwaretesting.com), an open-source demo web shop:

- **E2E tests**: UI tests written with Playwright
- **API tests**: REST API tests written with Playwright (no browser needed)
- **Unit tests**: kept in a separate repository (see [Unit tests](#4-unit-tests))

## Requirements

- [Git](https://git-scm.com/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (running)
- [Node.js](https://nodejs.org/) 18 or newer

## 1. Set up the application under test

The tests run against a local, forked copy of the website.

```bash
git clone https://github.com/faree2468/practice-software-testing.git
cd .\practice-software-testing\
docker compose -p pst-prod -f docker-compose.prod.yml up --pull missing -d
docker compose -p pst-prod -f docker-compose.prod.yml exec laravel-api php artisan migrate:fresh --seed
docker compose -p pst-prod exec -u 0 cron chown -R 82:82 storage/framework storage/logs
docker compose -p pst-prod exec -u 0 cron chmod -R ug+rwX storage/framework storage/logs
```


When everything is running:

| Service | URL |
|---|---|
| Web shop | http://localhost:4200 |
| API | http://localhost:8091 |
| API docs (Swagger) | http://localhost:8091/api/documentation |

To reset the data at any time, run the `migrate:fresh --seed` command again.

## 2. Set up the test project

Clone in a different folder from the forked website

```bash
git clone https://github.com/faree2468/Software-QA-project.git
cd .\Software-QA-project\
```

### E2E tests

```bash
cd e2e
npm ci
npx playwright install
```

### API tests

```bash
cd api
npm ci
```

The API tests use Playwright's request API only, so you don't need to install browsers for them.

## 3. Run the tests

### E2E tests

```bash
cd e2e
npx playwright test
```

Run only one group of tests, or check for flaky tests by running every test several times:

```bash
npx playwright test --grep=@smoke
npx playwright test --grep=@regression
npx playwright test --repeat-each=5
```

### API tests

```bash
cd api
npx playwright test
```

Before the E2E/API tests start, a setup project (`global.setup.ts`) clears the Laravel cache. In the E2E project it also waits (up to 5 minutes) until the web shop and the API answer, because the first requests after `docker compose up` are slow and would make the first tests time out.

To test against a different API address, set `BASE_URL`:

```bash
# PowerShell
$env:BASE_URL="http://localhost:8091"; npx playwright test
```

Or create your own .env file and set BASE_URL like in .env.example

### Test reports

Both projects create an HTML report. To open it, run (inside `e2e` or `api`):

```bash
npx playwright show-report
```

### Known bugs

Some API tests are marked with `test.fail()` because they cover known bugs (for example, a guest can change product data). These tests count as **passed** while the bug exists. If the bug gets fixed, they start to fail, which tells you to remove the `test.fail()` mark. See the bug report for details.

## 4. Unit tests

The unit tests are kept in a separate repository on the `qa-testing` branch.

Clone in a different folder from the forked website and QA project

```bash
git clone -b qa-testing https://github.com/faree2468/web-project-food-delivery.git
cd .\web-project-food-delivery\
npm i
npm test
npm run coverage   # test coverage report
```

Coverage of unit tests

![coverage](https://github.com/faree2468/Software-QA-project/blob/main/images/image.png)

## Troubleshooting

| Problem | Fix |
|---|---|
| API returns 500 errors or "permission denied" in logs | Run the `chmod` command from step 1 again |
| Setup cannot find the container | Check the container name with `docker ps` and update it in `global.setup.ts` |
| Tests fail on data that should exist | Reset the database with `migrate:fresh --seed` |
| `the input device is not a TTY` | Remove `-it` from `docker exec` commands that run in scripts |