import {test, expect, type APIRequestContext, type APIResponse} from '@playwright/test';
import users from './test-data/users.json' with {type: 'json'};

type Cleanup = (request: APIRequestContext) => Promise<void>;
const cleanups: Cleanup[] = [];

function onCleanup(fn: Cleanup) {
    cleanups.push(fn);
}

const ADMIN = { email: users.admin.email, password: users.admin.password} ;

async function adminHeaders(request: APIRequestContext) {
    const res = await request.post('/users/login', { data: ADMIN });
    const { access_token } = await res.json();
    return { Authorization: `Bearer ${access_token}` };
}

test.afterEach(async ({ request }) => {
    while (cleanups.length) {
        const fn = cleanups.pop()!;
        try {
            await fn(request);
        } catch (e) {
            console.warn('cleanup failed:', e);
        }
    }
});

async function productId(request: APIRequestContext, name: string) {
    const res = await request.get(`/products/search?q=${encodeURIComponent(name)}`);
    const product = (await res.json()).data.find((p: any) => p.name === name);
    if (!product) throw new Error(`Product "${name}" not found`);
    return product.id;
}

async function categoryId(request: APIRequestContext) {
    const res = await request.get(`/categories`);
    const ctg = await res.json();
    const list = Array.isArray(ctg) ? ctg : ctg.data;
    if (!ctg) throw new Error(`Category not found`);
    return list[0].id;
}

async function brandId(request: APIRequestContext) {
    const res = await request.get(`/brands`);
    const brand = await res.json();
    const list = Array.isArray(brand) ? brand : brand.data;
    if (!brand) throw new Error(`Brand not found`);
    return list[0].id;
}

async function brandIdByName(request: APIRequestContext, name: string) {
    const res = await request.get(`/brands/search?q=${encodeURIComponent(name)}`);
    const brand = (await res.json()).data.find((b: any) => b.name === name);
    const list = Array.isArray(brand) ? brand : brand.data;
    if (!brand) throw new Error(`Brand ${name} not found`);
    return list[0].id;
}

async function imageId(request: APIRequestContext) {
    const res = await request.get(`/images`);
    const image = await res.json();
    const list = Array.isArray(image) ? image : image.data;
    if (!image) throw new Error(`Brand not found`);
    return list[0].id;
}

async function attachResponse(response: APIResponse) {
    await test.info().attach('response', {
        body: JSON.stringify({
            status: response.status(),
            body: await response.text()
        }, null, 2),
        contentType: 'application/json'
    })
}

async function createdId(response: APIResponse): Promise<string | undefined> {
    if (!response.ok()) return undefined;
    try {
        const body = await response.json();
        return body?.id ?? body?.data?.id;
    } catch {
        return undefined;
    }
}

test('GET /products returns all pages containing products', async({ request }) => {
    const response = await request.get('/products');
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');
})

test('GET /products/{id} returns the product for a given id', async({ request }) => {
    const id = await productId(request, 'Pliers');
    const response = await request.get(`/products/${id}`);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');
    expect(await response.json()).toMatchObject({
        "id": expect.any(String),
        "name": "Pliers",
        "price": 12.01,
        "is_location_offer": false,
        "is_rental": false,
        "co2_rating": "D",
        "in_stock": true,
        "is_eco_friendly": false,
    })
})

test('GET /invoices returns unauthorized for guest user', async({ request }) => {
    const response = await request.get('/invoices');
    expect(response.status()).toBe(401);
    expect(response.headers()['content-type']).toContain('application/json');
    expect(await response.json()).toEqual({
        "message" : "Unauthorized"
    });
})

test('POST /users/login with invalid credentials returns unauthorized', async({ request }) => {
    const data = {
        email: "wrongemail@gmail.com",
        password: "wrongpassword123"
    }
    const response = await request.post('/users/login', {data: data});
    expect(response.status()).toBe(401);
    expect(response.headers()['content-type']).toContain('application/json');
    expect(await response.json()).toEqual({
        "error" : "Unauthorized"
    }); 

})

test('POST /users/login with valid credentials returns access token (bearer)', async({ request }) => {
    const data = {
        "email" : "customer@practicesoftwaretesting.com",
        "password" : "welcome01"
    }
    const response = await request.post('/users/login', {data: data})
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');
    expect(await response.json()).toHaveProperty("access_token");

})

test('DELETE /carts/9999 returns 404 for non existent cart ', async({ request }) => {
    const response = await request.delete('/carts/9999');
    expect(response.status()).toBe(404);
    expect(response.headers()['content-type']).toContain('application/json');
    expect(await response.json()).toEqual({
        "message" : "Cart doesnt exists"
    });
})

test('POST /carts creates a new cart and returns its id', async({ request }) => {
    const response = await request.post('/carts');
    const id = await createdId(response);
    if (id) onCleanup(r => r.delete(`/carts/${id}`).then(() => {}));

    expect(response.status()).toBe(201);
    expect(response.headers()['content-type']).toContain('application/json');
    let res = await response.json()
    expect(res).toHaveProperty("id");

    await request.delete(`/carts/${res}`);
})

test('GET /users/me with a valid token returns the logged-in user', async ({ request }) => {
    const login = await request.post('/users/login', {
        data: { email: 'customer@practicesoftwaretesting.com', password: 'welcome01' }
    });
    const { access_token } = await login.json();

    const response = await request.get('/users/me', {
        headers: { Authorization: `Bearer ${access_token}` }
    });
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');
    expect(await response.json()).toMatchObject({
        email: 'customer@practicesoftwaretesting.com'
    });
});

test('GET /products/search?q=pliers returns only matching products', async ({ request }) => {
    const response = await request.get('/products/search?q=pliers');
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');

    const body = await response.json();
    expect(body.data.length).toBeGreaterThan(0);
    for (const product of body.data) {
        expect(product.name.toLowerCase()).toContain('pliers');
    }
});

test.fail('PATCH /products/{id} does not update and returns error message (FALSE)', async({ request }) => {
    let id = await productId(request, "Thor Hammer");

    onCleanup(async r => {
        await r.patch(`/products/${id}`, {
            headers: await adminHeaders(r),
            data: { "name": "Thor Hammer" }
        });
    });

    const data = {
        "name" : "Actual Thor Hammer"
    }
    const response = await request.patch(`/products/${id}`, {data: data});
    await attachResponse(response);
    expect(response.status()).toBe(401);
    expect(response.headers()['content-type']).toContain('application/json');

    id = await productId(request, "Actual Thor Hammer");
    await request.patch(`/products/${id}`, {data: {"name" : "Thor Hammer"}});
})

test.fail('POST /brands does not create and returns error message (FALSE)', async({ request }) => {
    const data = {
        "name": "Bosch",
        "slug" : `Bosch-${Date.now()}`
    }
    const response = await request.post('/brands', {data: data});
    const id = await createdId(response);
    if (id) onCleanup(async r => {
        await r.delete(`/brands/${id}`, { headers: await adminHeaders(r) });
    });
    await attachResponse(response);
    expect(response.status()).toBe(401);
    expect(response.headers()['content-type']).toContain('application/json');

})

test.fail('POST /users/register does not create (invalid first and last name) and returns error message (FALSE)', async({ request }) => {
    const data = {
        "first_name": "_", 
        "last_name": "_", 
        "email": `invalid.names-${Date.now()}@example.com`,
        "password": "Str0ng!Pass2026"
    }
    const response = await request.post('/users/register', {data: data});
    const id = await createdId(response);
    if (id) onCleanup(async r => {
        await r.delete(`/users/${id}`, { headers: await adminHeaders(r) });
    });
    await attachResponse(response);
    expect(response.status()).toBe(422);
    expect(response.headers()['content-type']).toContain('application/json');
})

test.fail('POST /users/register does not create (invalid email) and returns error message (FALSE)', async({ request }) => {
    const data = {
        "first_name": "User", 
        "last_name": "User", 
        "email": `not-an-email-${Date.now()}`,
        "password": "Str0ng!Pass2026"
    }
    const response = await request.post('/users/register', {data: data});
    const id = await createdId(response);
    if (id) onCleanup(async r => {
        await r.delete(`/users/${id}`, { headers: await adminHeaders(r) });
    });
    await attachResponse(response);
    expect(response.status()).toBe(422);
    expect(response.headers()['content-type']).toContain('application/json');
})

test.fail('POST /payment/check does not create (invalid account number, name and bank name) and returns error message (FALSE)', async({ request }) => {
    const data = {
        "payment_method": "bank-transfer",
        "payment_details": {
            "bank_name": "string",
            "account_name": "string",
            "account_number": `${Date.now()}`
        }
    }
    const response = await request.post(`/payment/check`, {data: data});
    await attachResponse(response);
    expect(response.status()).toBe(422);
    expect(response.headers()['content-type']).toContain('application/json');
})

