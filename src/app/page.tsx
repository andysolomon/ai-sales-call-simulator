import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function Home() {
  const { userId } = await auth();
  if (userId) {
    redirect("/onboarding");
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 px-4">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          AI Sales Call Simulator
        </h1>
        <p className="max-w-md text-lg text-muted-foreground">
          Practice objection handling with AI-powered buyer simulations.
          Get scored and coached after every session.
        </p>
      </div>
      <div className="flex gap-4">
        <Link
          href="/auth/signup"
          className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          Get Started
        </Link>
        <Link
          href="/auth/login"
          className="inline-flex h-9 items-center justify-center rounded-lg border border-border bg-background px-4 text-sm font-medium hover:bg-muted transition-colors"
        >
          Sign In
        </Link>
      </div>
    </div>
  );
}
