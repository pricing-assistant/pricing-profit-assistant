
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";

export const metadata = {
  title: "Pricing Profit Assistant | The Chioma.Eni Framework",
  description: "Price properly, set your target, and see what it will take."
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
