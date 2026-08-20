import { adminApi } from "./client";
import type { CurrentUser } from "../types";

export async function login(email: string, password: string) {
  const { data } = await adminApi.post("/api/auth/login", { email, password });
  return data as { requires_2fa: boolean; temp_token?: string; access_token?: string };
}

export async function verify2FA(tempToken: string, code: string) {
  const { data } = await adminApi.post("/api/auth/verify-2fa", { temp_token: tempToken, code });
  return data as { access_token: string };
}

export async function fetchMe(): Promise<CurrentUser> {
  const { data } = await adminApi.get<CurrentUser>("/api/auth/me");
  return data;
}

export async function setup2FA() {
  const { data } = await adminApi.post("/api/auth/2fa/setup");
  return data as { secret: string; otpauth_url: string };
}

export async function enable2FA(code: string) {
  await adminApi.post("/api/auth/2fa/enable", { code });
}
