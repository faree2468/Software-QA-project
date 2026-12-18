import { test as setup, expect } from '@playwright/test';
import { execSync } from 'node:child_process';
import { API_URL } from './ui/pages/ProductPage.js';
import users from './test-data/users.json' with { type: 'json' };

function findContainer(): string | undefined {
    const out = execSync('docker ps --filter "name=laravel-api" --format "{{.Names}}"').toString().trim().split('\n')[0];
    return out || undefined;
}

function clearCache() {
    try {
        const container = findContainer();
        if (!container) return console.warn('skipping cache clear');
        execSync(`docker exec -u root ${container} php artisan cache:clear`, { stdio: 'inherit' });
        execSync(`docker exec -u root ${container} php artisan config:clear`, { stdio: 'inherit' });
    } catch (e) {
        console.warn('Cache clear skipped: ', (e as Error).message)
    }
}

setup('clear db cache and wait until the app is ready', async ({ request }) => {
    setup.setTimeout(5 * 60_000);
    clearCache();

    const { email, password } = users.existingUser;
    await expect(async () => {
        const ui = await request.get('http://localhost:4200/', { timeout: 60_000 });
        expect(ui.status()).toBe(200);

        const products = await request.get(`${API_URL}/products`, { timeout: 60_000 });
        expect(products.status()).toBe(200);

        const login = await request.post(`${API_URL}/users/login`, { data: { email, password }, timeout: 60_000 });
        expect(login.status()).toBe(200);
    }).toPass({ timeout: 5 * 60_000 });
})
