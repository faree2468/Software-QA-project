import { expect, type Page } from "@playwright/test";

export class HomePage {
    constructor(private page: Page) {}

    async open() {
        await this.page.goto('/')
        await expect(this.page.getByTestId('product-name').first()).toBeVisible();
    }

    async search_product(name: string) {
        await this.page.getByTestId('search-query').fill(name);
        await this.page.getByTestId('search-submit').click();
    }

    async filter_by_category(category: string) {
        const response = this.page.waitForResponse((response)=>
            response.url().includes('/products') && response.status() === 200
        );
        await this.page.getByText(category).click();
        await response;
    }

    async open_favorites() {
        await this.page.getByTestId('nav-menu').click();
        await this.page.getByTestId('nav-my-favorites').click();
    }

    async logout() {
        await this.page.getByTestId('nav-menu').click();
        await this.page.getByTestId('nav-sign-out').click();
    }
}