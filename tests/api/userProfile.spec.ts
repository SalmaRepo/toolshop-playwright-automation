import { test, expect } from "@playwright/test";
import { API_URL } from "../../utils/env";
import { requireEnv } from "../../utils/env";
import { generateUniqueEmail } from "../../utils/dataGenerator";

test.describe("updating user profile", () => {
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
  test("API-USR-01:	Get the logged-in user profile	@P2	@Regression", async ({
    request,
  }) => {
    const postRequest = await request.post(`${API_URL}/users/register`, {
      data: data,
    });

    const body = await postRequest.json();

    const loginResponse = await request.post(`${API_URL}/users/login`, {
      data: {
        email: email,
        password: data.password,
      },
    });

    const response = await loginResponse.json();

    const token = response.access_token;
    expect(token).toBeTruthy();

    const getUser = await request.get(`${API_URL}/users/${body.id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    const getUserResponse = await getUser.json();

    expect(getUserResponse.id).toEqual(body.id);
    expect(getUserResponse.email).toEqual(email);
    expect(getUserResponse.first_name).toEqual(data.first_name);
    expect(getUserResponse.last_name).toEqual(data.last_name);
  });

  //API-USR-02	Update profile data and verify the change	P3	R
  test('API-USR-02:	Update profile data and verify the change	@P3	@Regression',async ({request})=>{
    const phoneChange="90876543123";
    const postRequest = await request.post(`${API_URL}/users/register`, {
      data: data,
    });

    const body = await postRequest.json();

    const loginResponse = await request.post(`${API_URL}/users/login`, {
      data: {
        email: email,
        password: data.password,
      },
    });

    const response = await loginResponse.json();

    const token = response.access_token;
    expect(token).toBeTruthy();

    const getUser = await request.patch(`${API_URL}/users/${body.id}`, {
        data:{
          phone:phoneChange
        },
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    const getUserResponse = await getUser.json();
   expect(getUserResponse.success).toBe(true);

   const getUserAfterChange = await request.get(`${API_URL}/users/${body.id}`, {
      
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const responseAfterChange=await getUserAfterChange.json();
    expect(responseAfterChange.phone).toBe(phoneChange);

  })

  test('API-USR-03: A user cannot access another user data (authorisation check) @P1	@R',async ({request})=>{
    
  })
});
