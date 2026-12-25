import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { getDb } from "./db.js";

const extra = {
  role: { type: "string", required: false, defaultValue: "user", input: true },
  sellerStatus: { type: "string", required: false, defaultValue: null, input: true },
  phone: { type: "string", required: false, defaultValue: "", input: true },
  address: { type: "string", required: false, defaultValue: "", input: true },
  businessName: { type: "string", required: false, defaultValue: "", input: true },
  businessDescription: { type: "string", required: false, defaultValue: "", input: true },
  isBanned: { type: "boolean", required: false, defaultValue: false, input: false },
};

export const auth = betterAuth({
  // usePlural: Better Auth must write to the `users` collection the Express API reads.
  database: mongodbAdapter(await getDb(), { usePlural: true }),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
  emailAndPassword: { enabled: true, minPasswordLength: 6, maxPasswordLength: 128 },
  socialProviders: process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET ? {
    google: { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET },
  } : {},
  trustedOrigins: [process.env.BETTER_AUTH_URL, process.env.NEXT_PUBLIC_APP_URL, "http://localhost:3000"].filter(Boolean),
  plugins: [jwt()],
  user: { additionalFields: extra },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // Public registration can only ever create a buyer or a pending seller.
          // Admin is never creatable here; Google accounts always start as buyers.
          const wantsSeller = user.role === "seller";
          return {
            data: {
              ...user,
              role: wantsSeller ? "seller" : "user",
              sellerStatus: wantsSeller ? "pending" : null,
              isBanned: false,
              wishlist: [],
              profileImage: user.profileImage || user.image || "",
            },
          };
        },
      },
    },
  },
});

/** Server-side JWT for the Express API (mirrors the documented pattern). */
export async function getServerToken(headersList) {
  try {
    const { token } = await auth.api.getToken({ headers: headersList });
    return token || null;
  } catch { return null; }
}
