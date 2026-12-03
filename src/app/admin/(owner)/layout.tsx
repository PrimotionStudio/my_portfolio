import { requireOwner } from "@/lib/session";

/** Every page in here is for the signed-in owner only. */
export default async function OwnerLayout({ children }: LayoutProps<"/admin">) {
  await requireOwner();
  return children;
}
