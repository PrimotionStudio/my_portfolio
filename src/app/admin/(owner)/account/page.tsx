import type { Metadata } from "next";
import { requireOwner } from "@/lib/session";
import { AccountView } from "./AccountView";

export const metadata: Metadata = { title: "Account" };

export default async function Page() {
  const { user } = await requireOwner();
  return <AccountView email={user.email} />;
}
