"use client";

import Link from "next/link";
import { Activity, LogIn } from "lucide-react";
import { useForm } from "react-hook-form";

export default function LoginPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = (data) => {
    console.log("Login Data:", data);
  };

  return (
    <main className="app-shell">
      <div className="app-container flex min-h-screen items-center justify-center py-10">
        <div className="w-full max-w-md">
          <Link
            href="/"
            className="mb-6 inline-flex items-center gap-3 text-sm font-bold text-[var(--text-secondary)] hover:text-[var(--foreground)]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
              <Activity size={19} aria-hidden="true" />
            </span>
            NeuroTrack
          </Link>

          <section className="surface-card p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-3xl font-black text-[var(--foreground)]">
                  Login
                </h1>
                <p className="mt-2 text-[var(--text-secondary)]">
                  Access your NeuroTrack account.
                </p>
              </div>
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)]">
                <LogIn size={23} aria-hidden="true" />
              </span>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
              <div>
                <label className="field-label" htmlFor="email">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  aria-invalid={errors.email ? "true" : "false"}
                  aria-describedby={errors.email ? "email-error" : undefined}
                  {...register("email", {
                    required: "Email is required",
                  })}
                />
                {errors.email && (
                  <p id="email-error" className="form-error" role="alert">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label className="field-label" htmlFor="password">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  aria-invalid={errors.password ? "true" : "false"}
                  aria-describedby={errors.password ? "password-error" : undefined}
                  {...register("password", {
                    required: "Password is required",
                  })}
                />
                {errors.password && (
                  <p id="password-error" className="form-error" role="alert">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <button type="submit" className="btn-primary w-full">
                Login
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-[var(--text-secondary)]">
              New to NeuroTrack?{" "}
              <Link className="font-bold text-[var(--primary)] hover:text-[var(--primary-hover)]" href="/register">
                Create an account
              </Link>
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
