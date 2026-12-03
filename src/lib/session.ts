import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";

/** The signed-in session, read once per request. */
export const getSession = cache(async () =>
  auth.api.getSession({ headers: await headers() }),
);

/** Guard for admin pages and actions. Google sign-up is closed after the owner joins, so any session is the owner's. */
export async function requireOwner() {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  return session;
}
