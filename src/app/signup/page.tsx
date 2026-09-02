import { Suspense } from "react";
import { AUTH_ERROR_MESSAGES } from "@/lib/auth/auth-errors";
import { SignupForm } from "./SignupForm";

type Props = {
  searchParams: Promise<{ error?: string; ref?: string }>;
};

async function SignupPageContent({ searchParams }: Props) {
  const params = await searchParams;
  const initialError = params.error
    ? (AUTH_ERROR_MESSAGES[params.error] ?? "Sign-up failed.")
    : null;

  return (
    <SignupForm initialError={initialError} refParam={params.ref ?? null} />
  );
}

export default function SignupPage(props: Props) {
  return (
    <Suspense fallback={<SignupForm />}>
      <SignupPageContent {...props} />
    </Suspense>
  );
}
