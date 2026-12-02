import { test, expect } from "@playwright/test";
import { API_URL } from "../../utils/env";
import { generateUniqueEmail } from "../../utils/dataGenerator";
import { requireEnv } from "../../utils/env";

test.describe("API Authentication Tests", () => {
  const email = generateUniqueEmail();
  const data = {
    first_name: "John",
    last_name: "Doe",
    address: {
      street: "Street 1",
      house_number: "12",
      city: "City",
      state: "State",
      country: "Country",
      postal_code: "1234AA",
    },
    phone: "0987654321",
    dob: "1970-01-01",
    password: "Abcxyzqrs@123",
    email: email,
  };
  test("API-AUTH-01: Register a new user @P1 @smoke @api", async ({
    request,
  }) => {
    const postRequest = await request.post(`${API_URL}/users/register`, {
      data: data,
    });

    const response = await postRequest.json();

    //console.log("Response:", JSON.stringify(response, null, 2));
    expect(postRequest.status()).toBe(201);
    expect(response.id).toBeTruthy();
    expect(response.email).toBe(email);
    expect(response.first_name).toBe(data.first_name);
    expect(response.last_name).toBe(data.last_name);
    expect(response.password).toBeUndefined();
  });

  test("API-AUTH-02:	Login with valid credentials returns a token	@P1	@Smoke @api", async ({
    request,
  }) => {
    const loginResponse = await request.post(`${API_URL}/users/login`, {
      data: {
        email: requireEnv("TEST_USER_EMAIL"),
        password: requireEnv("TEST_USER_PASSWORD"),
      },
    });

    const loginBody = await loginResponse.json();
    expect(loginResponse.status()).toBe(200);
    expect(loginBody.access_token).toBeTruthy();
    expect(typeof loginBody.access_token).toBe("string");
    expect(loginBody.access_token.length).toBeGreaterThan(0);
  });

  test("API-AUTH-03:Login with a wrong password is rejected with the correct status and message	@P1	@Regression @api", async ({
    request,
  }) => {
    const loginResponse = await request.post(`${API_URL}/users/login`, {
      data: {
        email: requireEnv("TEST_USER_EMAIL"),
        password: "wrongpassword",
      },
    });

    expect(loginResponse.status()).not.toBe(200);
    const loginbody = await loginResponse.json();
    //console.log(loginbody);
  });

  //API-AUTH-04	Login with missing fields is rejected	P2	R
   test("API-AUTH-04:Login with missing fields is rejected	@P2	@Regression @api", async ({
    request,
  })=>{
   const loginResponse = await request.post(`${API_URL}/users/login`, {
      data: {
        email: requireEnv("TEST_USER_EMAIL"),
        password: "",
      },
    });

    expect(loginResponse.status()).toBe(401);
    //console.log(loginResponse.status())
  })

  //API-AUTH-05	A protected endpoint called without a token is rejected	P1	R
   test("API-AUTH-05:A protected endpoint called without a token is rejected	@P1	@Regression @api", async ({
    request,
  })=>{
   const loginResponse = await request.get(`${API_URL}/users/me`, {
      data: {
           phone:9999999999,
      },
    });

    expect(loginResponse.status()).toBe(401);
    //console.log(loginResponse.status())
  })

});
