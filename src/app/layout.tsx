import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";
export const metadata: Metadata = { title: { default: "EnergiFlow | Energy Operations", template: "%s | EnergiFlow" }, description: "EnergiFlow adalah portal manajemen aset, inspeksi lapangan, dan tindak lanjut operasional energi.", icons: { icon: "/energiflow-mark.svg", apple: "/energiflow-mark.svg" } };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="id" data-scroll-behavior="smooth"><body suppressHydrationWarning>{children}<Toaster position="top-right" richColors closeButton/></body></html>; }
