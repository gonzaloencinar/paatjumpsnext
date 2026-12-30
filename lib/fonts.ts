import { Geist, Inter_Tight } from "next/font/google";

// Admin y /id: tipografía de panel.
export const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

// Tienda: misma familia que encinare.com. Comparte la variable --font-sans, así
// que `font-sans` resuelve a una u otra según el <html> de cada grupo de rutas.
export const interTight = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-sans",
});
