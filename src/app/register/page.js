"use client";

import Link from "next/link";
import { Activity, UserPlus } from "lucide-react";
import { useForm } from "react-hook-form";

export default function RegisterPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = (data) => {
    console.log("Register Data:", data);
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
                  Create Account
                </h1>
                <p className="mt-2 text-[var(--text-secondary)]">
                  Create your NeuroTrack account.
                </p>
              </div>
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)]">
                <UserPlus size={23} aria-hidden="true" />
              </span>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
              <div>
                <label className="field-label" htmlFor="name">
                  Full Name
                </label>
                <input
                  id="name"
                  autoComplete="name"
                  aria-invalid={errors.name ? "true" : "false"}
                  aria-describedby={errors.name ? "name-error" : undefined}
                  {...register("name", {
                    required: "Name is required",
                  })}
                />
                {errors.name && (
                  <p id="name-error" className="form-error" role="alert">
                    {errors.name.message}
                  </p>
                )}
              </div>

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
                  autoComplete="new-password"
                  aria-invalid={errors.password ? "true" : "false"}
                  aria-describedby={errors.password ? "password-error" : undefined}
                  {...register("password", {
                    required: "Password is required",
                    minLength: 8,
                  })}
                />
                {errors.password && (
                  <p id="password-error" className="form-error" role="alert">
                    {errors.password.message || "Password must be at least 8 characters."}
                  </p>
                )}
              </div>

              <button type="submit" className="btn-primary w-full">
                Create Account
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-[var(--text-secondary)]">
              Already registered?{" "}
              <Link className="font-bold text-[var(--primary)] hover:text-[var(--primary-hover)]" href="/login">
                Login
              </Link>
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
