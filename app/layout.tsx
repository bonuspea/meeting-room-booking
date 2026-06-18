import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ระบบจองห้องประชุม",
  description: "Meeting Room Booking System",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th">
      <body className="min-h-screen">
        <header className="bg-gradient-to-r from-primary-600 to-primary-800 text-white shadow-lg">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center text-2xl">
              📅
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold">
                ระบบจองห้องประชุม
              </h1>
              <p className="text-xs sm:text-sm text-primary-100">
                Meeting Room Booking System
              </p>
            </div>
          </div>
        </header>
        <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6">{children}</main>
      </body>
    </html>
  );
}
