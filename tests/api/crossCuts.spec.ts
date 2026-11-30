import { test, expect } from '@playwright/test';
import { z } from 'zod';//npm install -D @playwright/test zod
import { API_URL } from "../../utils/env";



// Schemas aligned with Toolshop API catalog responses (/brands, /categories, /products)
const BrandSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string().optional(),
});

const CategorySchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string().optional(),
  parent_id: z.string().nullable().optional(),
});

const ProductSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  price: z.number().nonnegative(),
  is_location_offer: z.boolean().optional(),
  is_rental: z.boolean().optional(),
  brand: BrandSchema.optional(),
  category: CategorySchema.optional(),
  product_image: z.object({
    id: z.string(),
    file_name: z.string(),
    title: z.string().optional(),
  }),
});

// Paginated list response wrapper used by collection endpoints like GET /products
const PaginatedProductsSchema = z.object({
  current_page: z.number(),
  data: z.array(ProductSchema),
  last_page: z.number(),
  per_page: z.number(),
  total: z.number(),
});

test.describe('Toolshop API - General Validation (@R)', () => {
  test('API-GEN-01: Schema validation of main responses against expected structure @P2 @R', async ({ request }) => {
    const brandsRes = await request.get(`${API_URL}/brands`);
    expect(brandsRes.status()).toBe(200);
    const brandsParsed = z.array(BrandSchema).safeParse(await brandsRes.json());
    if (!brandsParsed.success) {
      console.error('Brands schema errors:', brandsParsed.error.format());
    }
    expect(brandsParsed.success).toBe(true);

    const categoriesRes = await request.get(`${API_URL}/categories`);
    expect(categoriesRes.status()).toBe(200);
    const categoriesParsed = z.array(CategorySchema).safeParse(await categoriesRes.json());
    if (!categoriesParsed.success) {
      console.error('Categories schema errors:', categoriesParsed.error.format());
    }
    expect(categoriesParsed.success).toBe(true);

    const productsRes = await request.get(`${API_URL}/products`);
    expect(productsRes.status()).toBe(200);
    const productsParsed = PaginatedProductsSchema.safeParse(await productsRes.json());
    if (!productsParsed.success) {
      console.error('Products schema errors:', productsParsed.error.format());
    }
    expect(productsParsed.success).toBe(true);
  });

  test('API-GEN-02: Response time of key endpoints is within an agreed sensible limit @P3 @R', async ({ request }) => {
    const MAX_RESPONSE_TIME_MS = Number(2000);
    const keyEndpoints = ['/brands', '/categories', '/products'];

    for (const endpoint of keyEndpoints) {
      const start = performance.now();
      const response = await request.get(`${API_URL}${endpoint}`);
      const elapsedMs = performance.now() - start;

      expect(response.status()).toBe(200);
      expect(
        elapsedMs,
        `GET ${endpoint} took ${elapsedMs.toFixed(1)}ms (limit: ${MAX_RESPONSE_TIME_MS}ms)`
      ).toBeLessThan(MAX_RESPONSE_TIME_MS);
    }
  });

  test('API-GEN-03: Response headers (content type) are correct @P3 @R', async ({ request }) => {
    const endpoints = ['/brands', '/categories', '/products'];

    for (const endpoint of endpoints) {
      const response = await request.get(`${API_URL}${endpoint}`);
      expect(response.status()).toBe(200);

      const contentType = response.headers()['content-type'];
      expect(contentType, `Missing content-type header on ${endpoint}`).toBeDefined();
      expect(contentType?.toLowerCase()).toContain('application/json');
    }
  });
});