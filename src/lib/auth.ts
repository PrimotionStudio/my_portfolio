import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "./prisma";

const required = {
  DATABASE_URL: process.env.DATABASE_URL,
  BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
  BETTER_AUTH_URL: process.env.BETTER_AUTH_URL,
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
};
const missing = Object.entries(required)
  .filter(([, v]) => !v)
  .map(([k]) => k);
if (missing.length > 0)
  throw new Error(
    `Missing required environment variable(s): ${missing.join(", ")}`,
  );

/**
 * New accounts can only be created while this is "true". Turn it on, sign in
 * once with your Google account, then turn it off so nobody else can join.
 */
const GOOGLE_SIGNUP_ENABLED = process.env.GOOGLE_SIGNUP_ENABLED === "true";

const SESSION_EXPIRES_IN_S = 30 * 24 * 60 * 60;
const SESSION_REFRESH_AGE_S = 24 * 60 * 60;

export const auth = betterAuth({
  baseURL: required.BETTER_AUTH_URL,
  secret: required.BETTER_AUTH_SECRET,
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  socialProviders: {
    google: {
      clientId: required.GOOGLE_CLIENT_ID!,
      clientSecret: required.GOOGLE_CLIENT_SECRET!,
      // Always show the account picker, so a phone signed into several Google accounts can choose.
      prompt: "select_account",
      disableSignUp: !GOOGLE_SIGNUP_ENABLED,
    },
  },
  // Stay signed in on the phone for a month; each visit pushes the expiry forward.
  session: {
    expiresIn: SESSION_EXPIRES_IN_S,
    updateAge: SESSION_REFRESH_AGE_S,
  },
  rateLimit: {
    enabled: true,
    // Serverless instances don't share memory, so count requests in the DB.
    storage: "database",
    modelName: "rateLimit",
  },
  plugins: [nextCookies()],
});
