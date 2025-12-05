import { NexusResponse } from "@/types/nexus";

const defaultBase =
  (typeof window !== "undefined" && window.location.origin) || "http://localhost:8000";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || defaultBase;

const authHeaders = () => {
  const token = localStorage.getItem("nexus_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const handle = async (res: Response) => {
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(detail || `API error ${res.status}`);
  }
  return res.json();
};

export const authApi = {
  register: async (email: string, password: string) => {
    const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    return handle(res);
  },
  login: async (email: string, password: string) => {
    const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    return handle(res);
  },
};

export const nexusApi = {
  listForms: async (): Promise<{ forms: Array<{ id: number; summary: string; intent: string; share_token: string | null }> }> => {
    const res = await fetch(`${API_BASE_URL}/api/forms`, { headers: { ...authHeaders() } });
    return handle(res);
  },
  createForm: async (): Promise<{ form_id: number; form: NexusResponse; share_token: string | null }> => {
    const res = await fetch(`${API_BASE_URL}/api/forms`, {
      method: "POST",
      headers: { ...authHeaders(), "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    return handle(res);
  },
  getForm: async (id: number): Promise<{ form: NexusResponse; share_token: string | null; form_id: number }> => {
    const res = await fetch(`${API_BASE_URL}/api/form/${id}`, { headers: { ...authHeaders() } });
    return handle(res);
  },
  chat: async (
    message: string,
    lang: string = "en",
    formId?: number | null,
  ): Promise<{ form: NexusResponse; share_token: string | null; form_id: number | null }> => {
    const res = await fetch(`${API_BASE_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: JSON.stringify({ message, lang, form_id: formId }),
    });
    return handle(res);
  },
  share: async (formId: number): Promise<{ share_token: string; share_url: string; form_id: number }> => {
    const res = await fetch(`${API_BASE_URL}/api/share`, {
      method: "POST",
      headers: { ...authHeaders(), "Content-Type": "application/json" },
      body: JSON.stringify({ form_id: formId }),
    });
    return handle(res);
  },
  getSharedForm: async (token: string): Promise<{ form: NexusResponse; share_token: string }> => {
    const res = await fetch(`${API_BASE_URL}/api/share/${token}`);
    return handle(res);
  },
  submitSharedForm: async (token: string, data: Record<string, string>) => {
    const res = await fetch(`${API_BASE_URL}/api/submissions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ share_token: token, data }),
    });
    return handle(res);
  },
  submissions: async (
    formId: number,
  ): Promise<{ submissions: Array<{ id: number; created_at: string; data: Record<string, string> }> }> => {
    const res = await fetch(`${API_BASE_URL}/api/dashboard/submissions?form_id=${formId}`, {
      headers: { ...authHeaders() },
    });
    return handle(res);
  },
};
