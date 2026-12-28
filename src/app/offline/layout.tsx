import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Offline",
  robots: { index: false, follow: false },
  alternates: { canonical: "/offline" },
};

export default function OfflineLayout({ children }: { children: React.ReactNode }) {
  return children;
}
