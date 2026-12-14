import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Sovereign Vault | The Crystal Skull",
  description: "Explore the crystal skull and a collection of 3D object studies in the Sovereign Vault.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
