import "./globals.css";

export const metadata = {
  title: "AI App Generator",
  description: "Metadata-driven application runtime — render UIs from JSON.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
