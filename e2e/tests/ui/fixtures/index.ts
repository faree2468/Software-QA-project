import { test as base, type Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage.js';
import { RegisterPage } from '../pages/RegisterPage.js';
import { HomePage } from '../pages/HomePage.js';
import { ProductPage, API_URL } from '../pages/ProductPage.js';
import { CheckoutPage } from '../pages/CheckoutPage.js';
import users from '../../test-data/users.json' with { type: 'json' };

const USER = users.existingUser;

type Fixtures = {
    token: string;
    loginPage: LoginPage;
    registerPage: RegisterPage;
    homePage: HomePage;
    productPage: ProductPage;
    checkoutPage: CheckoutPage;
    userHomePage: HomePage;
    userProductPage: ProductPage;
    userCheckoutPage: CheckoutPage;
};

async function logIn(page: Page, token: string) {
    await page.addInitScript((t) => localStorage.setItem('auth-token', t), token);
}

export const test = base.extend<Fixtures>({
    token: async ({ request }, use) => {
        const response = await request.post(`${API_URL}/users/login`, {
            data: { email: USER.email, password: USER.password },
        });
        const { access_token } = await response.json();
        await use(access_token);
    },

    loginPage: async ({ page }, use) => {
        await use(new LoginPage(page));
    },
    registerPage: async ({ page }, use) => {
        await use(new RegisterPage(page));
    },
    homePage: async ({ page }, use) => {
        await use(new HomePage(page));
    },
    productPage: async ({ page }, use) => {
        await use(new ProductPage(page));
    },
    checkoutPage: async ({ page }, use) => {
        await use(new CheckoutPage(page));
    },

    userHomePage: async ({ page, token }, use) => {
        await logIn(page, token);
        await use(new HomePage(page));
    },
    userProductPage: async ({ page, token }, use) => {
        await logIn(page, token);
        await use(new ProductPage(page));
    },
    userCheckoutPage: async ({ page, token }, use) => {
        await logIn(page, token);
        await use(new CheckoutPage(page));
    },
});

export { expect } from '@playwright/test';
export { USER };
