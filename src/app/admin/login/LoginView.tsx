"use client";

import { useState, useTransition } from "react";
import { PageTitle } from "@/components/Section";
import { buttonClass } from "@/components/Button";
import { authClient } from "@/lib/auth-client";

/** Plain-language versions of the errors Google sign-in can send back. */
const ERRORS: Record<string, string> = {
  signup_disabled:
    "That Google account isn't the blog owner's. Pick the account you signed up with.",
  access_denied: "Sign-in was cancelled. Try again when you're ready.",
};
const FALLBACK_ERROR = "Google sign-in didn't work. Please try again.";

/** The Google "G", drawn inline so the button needs no extra request. */
function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" className="size-5" aria-hidden>
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"
      />
    </svg>
  );
}

/** One button: continue with Google, then come back to the page you wanted. */
export function LoginView({ next, error }: { next: string; error?: string }) {
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();
  const message = failed
    ? FALLBACK_ERROR
    : error
      ? (ERRORS[error] ?? FALLBACK_ERROR)
      : null;

  const signIn = () =>
    startTransition(async () => {
      setFailed(false);
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: next,
        // Better Auth adds ?error=<code> to this page when something goes wrong.
        errorCallbackURL: "/admin/login",
      });
      if (error) setFailed(true);
    });

  return (
    <div className="max-w-md">
      <PageTitle
        className="mb-6"
        title="Sign in"
        description="This is where Prime writes the blog. Sign in with Google to write, edit and publish posts."
      />

      {message && (
        <p
          role="alert"
          className="mb-5 bg-red-50 px-4 py-3 font-medium text-red-800"
        >
          {message}
        </p>
      )}

      <button
        type="button"
        onClick={signIn}
        disabled={pending}
        className={buttonClass("secondary", "w-full min-h-14 shadow-sm")}
      >
        <GoogleMark />
        {pending ? "Opening Google…" : "Continue with Google"}
      </button>
    </div>
  );
}
