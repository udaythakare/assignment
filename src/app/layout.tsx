import type { Metadata } from "next";
import { CircleUserRound } from "lucide-react";
import "./globals.css";

export const metadata: Metadata = {
  title: "DocuChat AI",
  description: "Split-screen document chat for financial analysis.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <div className="app-shell">
          <header className="top-nav">
            <div className="top-nav-inner">
              <div className="brand">
                <div className="brand-mark">DC</div>
                <div className="brand-name">DocuChat AI</div>
              </div>
              <button
                type="button"
                aria-label="Profile"
                className="profile-button"
              >
                <CircleUserRound size={18} />
              </button>
            </div>
          </header>
          <main className="app-main">{children}</main>
        </div>
      </body>
    </html>
  );
}
