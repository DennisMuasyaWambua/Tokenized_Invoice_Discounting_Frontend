const BASE_API_URL = process.env.NODE_ENV === 'production' 
  ? "https://tokenizedinvoicediscounting-production.up.railway.app"
  : process.env.NEXT_PUBLIC_BASE_API_URL || "http://127.0.0.1:8000";

export async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${BASE_API_URL}/api/${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(JSON.stringify(errorData) || `API request failed with status ${response.status}`);
  }

  return response.json();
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

export const convertFileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
}

export interface LoginResponse {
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
  token: string;
  user_type: string;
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

export interface Role {
  id: number;
  name: string;
  short_name: string;
  description: string;
  is_active: boolean;
}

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