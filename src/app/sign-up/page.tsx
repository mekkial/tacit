import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { Card } from "@/components/ui/card";
import { SignUpForm } from "@/components/auth/sign-up-form";

export default function SignUpPage() {
  return (
    <div className="flex min-h-full flex-1 items-center justify-center bg-surface px-6 py-16">
      <div className="w-full max-w-sm">
        <Link href="/" className="mb-8 flex justify-center">
          <Logo />
        </Link>
        <Card className="p-8">
          <h1 className="font-display text-xl font-semibold text-ink">Start free</h1>
          <p className="mt-1 text-sm text-muted">
            Create a workspace for your team&apos;s meetings.
          </p>
          <div className="mt-6">
            <SignUpForm />
          </div>
        </Card>
        <p className="mt-6 text-center text-sm text-muted">
          Already have a workspace?{" "}
          <Link href="/sign-in" className="font-medium text-brand">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
