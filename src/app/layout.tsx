import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Superteam Brazil Academy",
  description: "Learn blockchain development with Superteam Brazil",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <header className="header">
          <div className="container header-content">
            <a href="/" className="logo">
              <div className="logo-icon"></div>
              Superteam Academy
            </a>
            <nav className="nav">
              <a href="/">Courses</a>
              <a href="/dashboard">Dashboard</a>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="footer">
          <div className="container">
            <p>© 2026 Superteam Brazil Academy. Built for the community.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
