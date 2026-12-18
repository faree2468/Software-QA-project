import { test, expect, USER } from './ui/fixtures/index.js';
import users from './test-data/users.json' with { type: 'json' };


test('@smoke user login', async ({ page, loginPage }) => {
    await loginPage.open();
    await loginPage.login(USER.email, USER.password);
    await expect(page.getByText(USER.name)).toBeVisible();
})

test('@smoke register new user', async ({ page, registerPage }, testInfo) => {
    const { first, last, password, birth_date, country, house_number, zipcode, phone_number } = users.newUser;

    const browserName = testInfo.project.name || 'browser';
    const uniqueEmail = `test_${browserName}_${Date.now()}@example.com`;

    await registerPage.open();
    await registerPage.register(
        first,
        last,
        birth_date,
        country,
        zipcode,
        house_number,
        phone_number,
        uniqueEmail,
        password
    );
    await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible({ timeout: 30_000 });
})

test('@smoke search for a product', async ({ page, homePage }) => {
    await homePage.open();
    await homePage.search_product('Pliers');
    await expect(page.getByTestId('product-name')).toHaveCount(4);
})

test('@smoke update cart quantity', async ({ page, productPage, checkoutPage }) => {
    await productPage.open('Hammer');
    await productPage.add_to_cart();

    await checkoutPage.open();
    await expect(page.getByTestId('product-title')).toHaveCount(1);
})

test('@smoke filter by category', async ({ page, homePage }) => {
    await homePage.open();
    await homePage.filter_by_category('Hand Saw');
    await expect(page.getByTestId('product-name').first()).toContainText('Saw');
})
