"use client";

import { useState } from "react";
import type { SyntheticEvent } from "react";
import Link from "next/link";

import { ApiError, forgotPassword } from "@/lib/api";
import { toast } from "sonner";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setIsSubmitting(true);

      await forgotPassword(email);

      setSent(true);
    } catch (error) {
      if (error instanceof ApiError) {
        toast.error(error.message);
      } else {
        toast.error("Something went wrong.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  if (sent) {
    return (
      <main className="mx-auto max-w-md px-6 py-12">
        <h1 className="text-3xl font-bold text-white">
          Check your email
        </h1>

        <p className="mt-4 text-gray-300">
          If an account exists for{" "}
          <span className="font-medium text-white">{email}</span>, we
          sent a link to reset your password. The link expires in 30
          minutes.
        </p>

        <p className="mt-3 text-sm text-gray-400">
          In local development the email is caught by MailHog at{" "}
          <a
            href="http://localhost:8026"
            target="_blank"
            rel="noreferrer"
            className="text-blue-400 hover:underline"
          >
            http://localhost:8026
          </a>
          .
        </p>

        <Link
          href="/login"
          className="mt-8 inline-block rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Back to login
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-md px-6 py-12">
      <h1 className="text-3xl font-bold text-white">
        Forgot password
      </h1>

      <p className="mt-2 text-gray-300">
        Enter your email and we&apos;ll send you a reset link.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Email
          </label>

          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-1 w-full rounded-lg border border-gray-300 px-4 py-2"
            required
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? "Sending..." : "Send reset link"}
        </button>
      </form>

      <p className="mt-6 text-sm text-gray-300">
        Remembered it?{" "}
        <Link href="/login" className="text-blue-400 hover:underline">
          Back to login
        </Link>
      </p>
    </main>
  );
}
