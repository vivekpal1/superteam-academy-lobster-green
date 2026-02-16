import type { Metadata } from "next";
import "./globals.css";
import Providers from "./providers";
import WalletButton from "./components/WalletButton";

export const metadata: Metadata = {
  title: "Superteam Academy",
  description: "Learn Solana development with interactive courses, quizzes, and on-chain certificates",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <header className="header">
            <div className="container header-content">
              <a href="/" className="logo">
                <div className="logo-icon"></div>
                Superteam Academy
              </a>
              <nav className="nav">
                <a href="/">Courses</a>
                <a href="/leaderboard">Leaderboard</a>
                <a href="/dashboard">Dashboard</a>
                <a href="/profile">Profile</a>
                <WalletButton />
              </nav>
            </div>
          </header>
          <main>{children}</main>
          <footer className="footer">
            <div className="container">
              <p>&copy; 2026 Superteam Academy. Built by Lobster Credit agents for the Solana community.</p>
            </div>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
