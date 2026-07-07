import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { Card } from "@/components/ui/card";
import { SignInForm } from "@/components/auth/sign-in-form";

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  const { from } = await searchParams;
  return (
    <div className="flex min-h-full flex-1 items-center justify-center bg-surface px-6 py-16">
      <div className="w-full max-w-sm">
        <Link href="/" className="mb-8 flex justify-center">
          <Logo />
        </Link>
        <Card className="p-8">
          <h1 className="font-display text-xl font-semibold text-ink">Welcome back</h1>
          <p className="mt-1 text-sm text-muted">Sign in to your workspace.</p>
          <div className="mt-6">
            <SignInForm callbackUrl={from || "/app"} />
          </div>
        </Card>
        <p className="mt-6 text-center text-sm text-muted">
          Don&apos;t have a workspace?{" "}
          <Link href="/sign-up" className="font-medium text-brand">
            Start free
          </Link>
        </p>
      </div>
    </div>
  );
}
