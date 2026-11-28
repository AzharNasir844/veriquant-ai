import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = { title: "Create account" };

export default function Page() {
  return (
    <section className="container py-12 sm:py-16">
      <RegisterForm />
    </section>
  );
}
