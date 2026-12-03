import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { safeNext } from "@/lib/safe-next";
import { LoginView } from "./LoginView";

export const metadata: Metadata = { title: "Sign in" };

export default async function Page({
  searchParams,
}: PageProps<"/admin/login">) {
  const query = await searchParams;
  const next = safeNext(query.next);
  // Already signed in: skip the button.
  if (await getSession()) redirect(next);
  const error = Array.isArray(query.error) ? query.error[0] : query.error;
  return <LoginView next={next} error={error} />;
}
