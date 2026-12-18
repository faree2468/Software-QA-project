import { test, expect, USER } from './ui/fixtures/index.js';

test('@regression user invalid login', async ({ page, loginPage }) => {
    let email = "wrongemail@gmail.com";
    let password = "wrongpassword123";
    await loginPage.open();
    await loginPage.login(email, password);
    await expect(page.getByText("Invalid email or password")).toBeVisible()
})

test('@regression logout', async ({ page, userHomePage }) => {
    await userHomePage.open();
    await expect(page.getByTestId('nav-menu')).toContainText(USER.name);

    await userHomePage.logout();

    await expect(page.getByText(USER.name)).not.toBeVisible();
})

test('@regression remove from cart', async ({ page, productPage, checkoutPage }) => {
    await productPage.open('Combination Pliers');
    await productPage.add_to_cart();

    await checkoutPage.open_from_cart_icon();
    await checkoutPage.remove_from_cart();

    await expect(page.getByTestId('product-title')).not.toBeVisible();
})

test('@regression add to favorites', async ({ page, userProductPage, userHomePage }) => {
    await userProductPage.open('Claw Hammer');
    await expect(page.getByTestId('nav-menu')).toContainText(USER.name);
    await userProductPage.add_to_favorites();

    await userHomePage.open_favorites();
    await expect(page.getByTestId('product-name').filter({ hasText: 'Claw Hammer' }).first()).toBeVisible();
})

test('@regression full checkout', async ({ page, userProductPage, userCheckoutPage }) => {
    const { country, zipcode, house_number } = USER;

    await userProductPage.open('Combination Pliers');
    await expect(page.getByTestId('nav-menu')).toContainText(USER.name);
    await userProductPage.add_to_cart();

    await userCheckoutPage.open_from_cart_icon();
    await userCheckoutPage.proceed_to_checkout();
    await userCheckoutPage.proceed_to_checkout_signed_in();
    await userCheckoutPage.fill_billing_info(country, zipcode, house_number);
    await userCheckoutPage.pay();

    await expect(page.getByTestId('payment-success-message')).toBeVisible();
})
