"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { PageTitle } from "@/components/Section";
import { buttonClass } from "@/components/Button";
import { authClient } from "@/lib/auth-client";

/** Who is signed in, and a way out. */
export function AccountView({ email }: { email: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const signOut = () =>
    startTransition(async () => {
      await authClient.signOut();
      router.replace("/admin/login");
      router.refresh();
    });

  return (
    <div className="max-w-md">
      <PageTitle
        className="mb-6"
        title="Account"
        description={`Signed in with Google as ${email}. Your password and security are managed by Google.`}
      />
      <button
        type="button"
        onClick={signOut}
        disabled={pending}
        className={buttonClass("secondary", "w-full sm:w-auto")}
      >
        <LogOut className="size-5" aria-hidden />
        {pending ? "Signing out…" : "Sign out"}
      </button>
    </div>
  );
}
