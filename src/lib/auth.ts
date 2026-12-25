
const API_URL = (
  import.meta.env.VITE_API_URL ||
  "https://elevate-storefront-backend.up.railway.app"
).replace(/\/$/, "");

export type Customer = {
  id: string;
  email: string | null;
  phone: string;
  role: "CUSTOMER";
};

export type LoginResponse = {
  accessToken: string;
  user: Customer;
};

const SESSION_KEY = "entoto_customer_session";

export function getCustomerSession(): LoginResponse | null {
  try {
    const value = sessionStorage.getItem(SESSION_KEY);
    if (!value) return null;

    const session = JSON.parse(value) as LoginResponse;

    if (!session.accessToken || session.user?.role !== "CUSTOMER") {
      sessionStorage.removeItem(SESSION_KEY);
      return null;
    }

    return session;
  } catch {
    return null;
  }
}

function saveCustomerSession(session: LoginResponse) {
  if (!session.accessToken || session.user?.role !== "CUSTOMER") {
    throw new Error("This account does not have customer access.");
  }

  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function logoutCustomer() {
  sessionStorage.removeItem(SESSION_KEY);
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...options.headers,
    },
    cache: "no-store",
  });

  const text = await response.text();
  let data: any = {};

  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { message: text };
  }

  if (!response.ok) {
    const message = Array.isArray(data.message)
      ? data.message.join(", ")
      : data.message;

    throw new Error(
      message || `Request failed with status ${response.status}`
    );
  }

  return data as T;
}

export async function registerCustomer(input: {
  displayName: string;
  phone: string;
  password: string;
}) {
  const result = await request<Partial<LoginResponse>>(
    "/auth/register/customer",
    {
      method: "POST",
      body: JSON.stringify({
        displayName: input.displayName,
        phone: input.phone,
        customerType: "INDIVIDUAL",
        password: input.password,
      }),
    }
  );

  // Some APIs return a token during registration; support it if yours does.
  if (result.accessToken && result.user) {
    saveCustomerSession(result as LoginResponse);
  }

  return result;
}

export async function loginCustomer(
  identifier: string,
  password: string
): Promise<LoginResponse> {
  const result = await request<LoginResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ identifier, password }),
  });

  if (!result.accessToken || !result.user) {
    throw new Error("The server returned an invalid login response.");
  }

  saveCustomerSession(result);

  return result;
}

export async function customerFetch(
  endpoint: string,
  options: RequestInit = {}
) {
  const session = getCustomerSession();

  if (!session) {
    throw new Error("Please log in to continue.");
  }

  return fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...options.headers,
      Authorization: `Bearer ${session.accessToken}`,
    },
    cache: "no-store",
  });
}
export type CustomerProfile = Customer & {
  customerId: string;
  createdAt: string;
};

export async function getCustomerProfile(): Promise<CustomerProfile> {
  const response = await customerFetch("/auth/me");

  if (!response.ok) {
    throw new Error("Unable to load customer profile.");
  }

  return response.json() as Promise<CustomerProfile>;
}