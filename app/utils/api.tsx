const BASE_API_URL =
  process.env.NEXT_PUBLIC_BASE_API_URL ||
  "https://tokenizedinvoicediscounting-production.up.railway.app";
const API_PROXY_PREFIX = "/api/backend";
const normalizeEndpoint = (endpoint: string) => endpoint.replace(/^\/+|\/+$/g, "");

const AUTH_TOKEN_STORAGE_KEY = "auth_token";
const REFRESH_TOKEN_STORAGE_KEY = "refresh_token";
const LEGACY_TOKEN_STORAGE_KEY = "token";
const USER_STORAGE_KEY = "user";

export async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const isFormPayload =
    options.body instanceof FormData || options.body instanceof URLSearchParams;
  const normalizedHeaders = new Headers(options.headers || {});

  if (!isFormPayload && !normalizedHeaders.has("Content-Type")) {
    normalizedHeaders.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_PROXY_PREFIX}/${normalizeEndpoint(endpoint)}`, {
    ...options,
    headers: normalizedHeaders,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(JSON.stringify(errorData) || `API request failed with status ${response.status}`);
  }

  return response.json();
}

export async function authenticatedApiFetch<T>(
  endpoint: string,
  token: string,
  options: RequestInit = {}
): Promise<T> {
  return apiFetch<T>(endpoint, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });
}

export const auth = {
  login: (credentials: { email: string; password: string }) => 
    apiFetch<LoginResponse>('auth/login/', { method: 'POST', body: JSON.stringify(credentials) }),
  register: (data: RegistrationPayload) => 
    apiFetch<RegistrationResponse>('auth/register/', { method: 'POST', body: JSON.stringify(data) }),
}

export const roles = {
  getActiveRoles: () => apiFetch<Role[]>('roles/active/'),
}

export const invoices = {
  list: (token: string) =>
    authenticatedApiFetch<PaginatedResponse<ApiInvoice> | ApiInvoice[]>("invoices/", token),
  getById: (token: string, invoiceId: number | string) =>
    authenticatedApiFetch<ApiInvoice>(`invoices/${invoiceId}/`, token),
  create: (token: string, data: InvoiceCreatePayload) => {
    const form = new URLSearchParams();

    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null && `${value}`.length > 0) {
        form.append(key, `${value}`);
      }
    });

    return authenticatedApiFetch<ApiInvoice>("invoices/", token, {
      method: "POST",
      body: form,
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });
  },
};

export const getStoredAuthToken = () => {
  if (typeof window === "undefined") {
    return "";
  }

  return (
    window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY) ||
    window.localStorage.getItem(LEGACY_TOKEN_STORAGE_KEY) ||
    ""
  );
};

export const getStoredUser = () => {
  if (typeof window === "undefined") {
    return null;
  }

  const rawUser = window.localStorage.getItem(USER_STORAGE_KEY);
  if (!rawUser) {
    return null;
  }

  try {
    return JSON.parse(rawUser) as LoginResponse["user"];
  } catch {
    return null;
  }
};

export const setAuthSession = (response: LoginResponse | RegistrationResponse) => {
  if (typeof window === "undefined") {
    return;
  }

  const accessToken = "access" in response ? response.access : response.token;
  const refreshToken = "refresh" in response ? response.refresh : undefined;

  window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, accessToken);
  window.localStorage.setItem(LEGACY_TOKEN_STORAGE_KEY, accessToken);

  if (refreshToken) {
    window.localStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, refreshToken);
  }

  window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(response.user));
};

export const clearAuthSession = () => {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
  window.localStorage.removeItem(LEGACY_TOKEN_STORAGE_KEY);
  window.localStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY);
  window.localStorage.removeItem(USER_STORAGE_KEY);
};

export const convertFileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
}

export interface LoginResponse {
  access: string;
  refresh: string;
  user: {
    id: number;
    username: string;
    email: string;
    mobile_number: string;
    created_on: string;
    is_active: boolean;
    role: {
      id: number;
      name: string;
      short_name: string;
      description: string;
      is_active: boolean;
    };
    role_name: string;
    company_name?: string;
    kra_pin?: string;
  };
}

export interface RegistrationPayload {
  username: string;
  email: string;
  mobile_number: string;
  password: string;
  password_confirm: string;
  company_name: string;
  kra_pin: string;
  role_name: string;
  national_id: string;
  business_certificate: string;
  kra_certificate: string;
}

export interface RegistrationResponse {
  user: {
    id: number;
    username: string;
    email: string;
    mobile_number: string;
    created_on: string;
    is_active: boolean;
    role: {
      id: number;
      name: string;
      short_name: string;
      description: string;
      is_active: boolean;
    };
    role_name: string;
    company_name: string;
    kra_pin: string;
  };
  token: string;
  user_type: string;
}

export interface InvoiceCreatePayload {
  invoice_number: string;
  invoice_amount: string;
  invoice_date: string;
  due_date: string;
  discount_rate?: string;
  advance_rate?: string;
  advance_amount?: string;
  retention_amount?: string;
  status?: string;
}

export interface Role {
  id: number;
  name: string;
  short_name: string;
  description: string;
  is_active: boolean;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface InvoiceParty {
  id: number;
  username?: string;
  email?: string;
  mobile_number?: string;
  company_name?: string;
  kra_pin?: string;
  role_name?: string;
}

export interface InvoiceContract {
  id: number;
  contract_reference?: string;
  amount?: string | number;
  date_from?: string;
  date_to?: string;
  status?: string;
  created_at?: string;
  buyer?: InvoiceParty | null;
  supplier?: InvoiceParty | null;
}

export interface ApiInvoice {
  id: number;
  contract?: InvoiceContract | null;
  supplier?: InvoiceParty | null;
  buyer?: InvoiceParty | null;
  financier?: InvoiceParty | null;
  patientName?: string | null;
  insurerName?: string | null;
  amount?: string | number | null;
  uploadDate?: string | null;
  serviceDescription?: string | null;
  discountRate?: string | number | null;
  fundedAmount?: string | number | null;
  funded_amount?: string | number | null;
  invoice_number?: string | null;
  invoice_amount?: string | number | null;
  invoice_date?: string | null;
  due_date?: string | null;
  discount_rate?: string | number | null;
  advance_rate?: string | number | null;
  advance_amount?: string | number | null;
  retention_amount?: string | number | null;
  status?: string | null;
  submitted_at?: string | null;
  approved_at?: string | null;
  funded_at?: string | null;
  settled_at?: string | null;
  invoice_document?: string | null;
}

export interface NormalizedInvoice {
  id: number;
  invoiceNumber: string;
  patientName: string;
  insurerName: string;
  supplierName: string;
  buyerName: string;
  financierName: string;
  invoiceAmount: number;
  baseAmount: number;
  advanceAmount: number;
  fundedAmount: number;
  retentionAmount: number;
  discountRate: number;
  advanceRate: number;
  status: string;
  invoiceDate: string;
  dueDate: string;
  uploadDate: string;
  submittedAt: string;
  approvedAt: string;
  fundedAt: string;
  settledAt: string;
  serviceDescription: string;
  contractReference: string;
  documentUrl: string;
  raw: ApiInvoice;
}

export const extractResults = <T,>(payload: PaginatedResponse<T> | T[]) => {
  if (Array.isArray(payload)) {
    return payload;
  }

  return payload.results || [];
};

const parseMoney = (value?: string | number | null) => {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : 0;
  }

  if (typeof value === "string" && value.trim().length > 0) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  return 0;
};

const makeAbsoluteUrl = (value?: string | null) => {
  if (!value) {
    return "";
  }

  if (value.startsWith("http://") || value.startsWith("https://")) {
    return value;
  }

  return `${BASE_API_URL}${value.startsWith("/") ? value : `/${value}`}`;
};

export const normalizeInvoice = (invoice: ApiInvoice): NormalizedInvoice => {
  const patientName = invoice.patientName || invoice.supplier?.company_name || invoice.supplier?.username || "Unnamed patient";
  const buyerName = invoice.buyer?.company_name || invoice.contract?.buyer?.company_name || invoice.buyer?.username || "Buyer unavailable";
  const insurerName = invoice.insurerName || buyerName;
  const supplierName =
    invoice.supplier?.company_name ||
    invoice.contract?.supplier?.company_name ||
    invoice.supplier?.username ||
    "Supplier unavailable";
  const financierName = invoice.financier?.company_name || invoice.financier?.username || "Not assigned";

  return {
    id: invoice.id,
    invoiceNumber: invoice.invoice_number || `INV-${invoice.id}`,
    patientName,
    insurerName,
    supplierName,
    buyerName,
    financierName,
    invoiceAmount: parseMoney(invoice.invoice_amount),
    baseAmount: parseMoney(invoice.amount),
    advanceAmount: parseMoney(invoice.advance_amount),
    fundedAmount: parseMoney(invoice.fundedAmount ?? invoice.funded_amount),
    retentionAmount: parseMoney(invoice.retention_amount),
    discountRate: parseMoney(invoice.discount_rate ?? invoice.discountRate),
    advanceRate: parseMoney(invoice.advance_rate),
    status: invoice.status || "pending",
    invoiceDate: invoice.invoice_date || "",
    dueDate: invoice.due_date || "",
    uploadDate: invoice.uploadDate || "",
    submittedAt: invoice.submitted_at || "",
    approvedAt: invoice.approved_at || "",
    fundedAt: invoice.funded_at || "",
    settledAt: invoice.settled_at || "",
    serviceDescription: invoice.serviceDescription || "",
    contractReference: invoice.contract?.contract_reference || "",
    documentUrl: makeAbsoluteUrl(invoice.invoice_document),
    raw: invoice,
  };
};

export interface RegistrationForm {
  // Step 1 - Personal
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  password: string;
  password_confirm: string;
  
  // Step 2 - Business
  business_name: string;
  kra_pin: string;
  business_registration_number: string;
  business_type: string;
  county: string;
  
  // Step 3 - Documents
  national_id: FileList | null;
  business_certificate: FileList | null;
  kra_certificate: FileList | null;
  terms_accepted: boolean;
}
