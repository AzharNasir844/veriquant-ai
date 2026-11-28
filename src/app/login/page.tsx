import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "Log in" };

export default function Page() {
  return (
    <section className="container py-12 sm:py-16">
      <LoginForm />
    </section>
  );
}
