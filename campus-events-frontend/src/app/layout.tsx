import type { Metadata } from "next";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Campus Events",
    template: "%s · Campus Events",
  },
  description: "Discover workshops, technology events and activities happening on campus.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <main className="container main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
