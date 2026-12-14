import type { ReactNode } from "react";
import "./globals.css";

export const metadata = { title: { default: "Onboarding", template: "%s · Onboarding" } };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
