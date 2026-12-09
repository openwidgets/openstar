import "./globals.css";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "Enterprise Workspace", description: "Compact enterprise workspace" };
export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="en"><body>{children}</body></html>
}
