import { api, apiWithAuth } from "./client";

export interface User {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  role: string;
  isVerified: boolean;
  isTrial: boolean;
  trialEndsAt: string | null;
  referralCode: string;
  avatar: string | null;
}

interface AuthResponse {
  accessToken: string;
  user: User;
  message: string;
}

export const authApi = {
  register: (data: {
    name: string;
    phone: string;
    password: string;
    referralCode?: string;
  }) =>
    api<{ message: string; phone: string; requiresVerification: boolean }>(
      "/api/auth/register",
      { method: "POST", body: JSON.stringify(data) }
    ),

  login: (data: { phone: string; password: string }) =>
    api<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  sendOtp: (phone: string) =>
    api<{ message: string }>("/api/auth/send-otp", {
      method: "POST",
      body: JSON.stringify({ phone }),
    }),

  verifyOtp: (data: { phone: string; otp: string }) =>
    api<AuthResponse>("/api/auth/verify-otp", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  forgotPassword: (data: { phone: string; otp: string; newPassword: string }) =>
    api<{ message: string }>("/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  refreshToken: () =>
    api<{ accessToken: string; user: User }>("/api/auth/refresh-token", {
      method: "POST",
    }),

  logout: () => api<{ message: string }>("/api/auth/logout", { method: "POST" }),

  me: (token: string) => apiWithAuth<{ user: User }>("/api/auth/me", token),
};
