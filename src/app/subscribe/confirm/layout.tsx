import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Confirm subscription",
  robots: { index: false, follow: false },
  alternates: { canonical: "/subscribe/confirm" },
};

export default function ConfirmLayout({ children }: { children: React.ReactNode }) {
  return children;
}
