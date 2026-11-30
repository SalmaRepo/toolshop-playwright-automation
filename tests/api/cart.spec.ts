
import { test, expect, APIRequestContext } from "@playwright/test";
import { API_URL } from "../../utils/env";

// Helper: create a fresh cart
async function createCart(request: APIRequestContext) {
  const response = await request.post(`${API_URL}/carts`);

  expect(response.status()).toBe(201);

  const body = await response.json();

  expect(body.id).toBeTruthy();

  return body.id;
}

// Helper: get a valid product ID
async function getProductId(request: APIRequestContext) {
  const response = await request.get(`${API_URL}/products`);

  expect(response.status()).toBe(200);

  const body = await response.json();

  // Assumes the product list is returned in body.data
  const productId = body.data[0].id;

  expect(productId).toBeTruthy();

  return productId;
}

test("API-CRT-01: Create a cart @P1 @Smoke", async ({ request }) => {
  const response = await request.post(`${API_URL}/carts`);

  expect(response.status()).toBe(201);

  const body = await response.json();

  expect(body.id).toBeTruthy();
});


test("API-CRT-02: Add a product to the cart and verify it is returned in cart contents @P1 @Smoke", async ({ request }) => {
  const cartId = await createCart(request);
  const productId = await getProductId(request);

  // Add product to cart
  const addResponse = await request.post(`${API_URL}/carts/${cartId}`, {
    data: {
      product_id: productId,
      quantity: 1,
    },
  });

  expect(addResponse.status()).toBe(200);

  // Retrieve cart contents
  const getCartResponse = await request.get(`${API_URL}/carts/${cartId}`);

  expect(getCartResponse.status()).toBe(200);

  const cartBody = await getCartResponse.json();

  expect(cartBody.id).toBe(cartId);

  const cartItem = cartBody.cart_items.find(
    (item: { product_id: string }) => item.product_id === productId
  );

  expect(cartItem).toBeTruthy();
  expect(cartItem.quantity).toBe(1);
});


test("API-CRT-03: Update the quantity of an item in the cart @P2 @Regression", async ({ request }) => {
  const cartId = await createCart(request);
  const productId = await getProductId(request);

  // Add product with initial quantity
  const addResponse = await request.post(`${API_URL}/carts/${cartId}`, {
    data: {
      product_id: productId,
      quantity: 1,
    },
  });

  expect(addResponse.status()).toBe(200);

  // Update quantity
  const updatedQuantity = 3;

  const updateResponse = await request.put(
    `${API_URL}/carts/${cartId}/product/quantity`,
    {
      data: {
        product_id: productId,
        quantity: updatedQuantity,
      },
    }
  );

  expect(updateResponse.status()).toBe(200);

  // Verify updated quantity in cart
  const getCartResponse = await request.get(`${API_URL}/carts/${cartId}`);

  expect(getCartResponse.status()).toBe(200);

  const cartBody = await getCartResponse.json();

  const cartItem = cartBody.cart_items.find(
    (item: { product_id: string }) => item.product_id === productId
  );

  expect(cartItem.quantity).toBe(updatedQuantity);
});


test("API-CRT-04: Remove an item from the cart @P2 @Regression", async ({ request }) => {
  const cartId = await createCart(request);
  const productId = await getProductId(request);

  // Add product first
  const addResponse = await request.post(`${API_URL}/carts/${cartId}`, {
    data: {
      product_id: productId,
      quantity: 1,
    },
  });

  expect(addResponse.status()).toBe(200);

  // Remove product
  const deleteResponse = await request.delete(
    `${API_URL}/carts/${cartId}/product/${productId}`
  );

  expect(deleteResponse.status()).toBe(204);

  // Verify product is no longer in cart
  const getCartResponse = await request.get(`${API_URL}/carts/${cartId}`);

  expect(getCartResponse.status()).toBe(200);

  const cartBody = await getCartResponse.json();

  const cartItem = cartBody.cart_items.find(
    (item: { product_id: string }) => item.product_id === productId
  );

  expect(cartItem).toBeUndefined();
});


test("API-CRT-05: Reject invalid product ID or invalid quantity @P2 @Regression", async ({ request }) => {
  const cartId = await createCart(request);
  const productId = await getProductId(request);

  // Scenario 1: Invalid product ID
  const invalidProductResponse = await request.post(
    `${API_URL}/carts/${cartId}`,
    {
      data: {
        product_id: "invalid-product-id",
        quantity: 1,
      },
    }
  );

  expect(invalidProductResponse.status()).toBe(422);

  // Scenario 2: Invalid quantity (0 is below the allowed minimum)
  const invalidQuantityResponse = await request.post(
    `${API_URL}/carts/${cartId}`,
    {
      data: {
        product_id: productId,
        quantity: 0,
      },
    }
  );

  expect(invalidQuantityResponse.status()).toBe(422);
});
