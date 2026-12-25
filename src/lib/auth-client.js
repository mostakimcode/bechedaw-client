import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  baseURL: process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  plugins: [jwtClient()],
});
export const { signIn, signUp, signOut, useSession } = authClient;

/** JWT (from the Better Auth JWT plugin) sent to the Express API as Bearer token. */
export async function getApiToken() {
  try {
    const res = await authClient.token();
    return res?.data?.token || res?.token || null;
  } catch { return null; }
}
