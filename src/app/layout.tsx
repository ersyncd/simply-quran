import type { Metadata } from "next";
import "./globals.css";
import { Notifications } from "@/components/ui/notifications";
import { NavigationProgress } from "@/components/ui/navigation-progress";
import { ThemeProvider } from "@/components/provider/theme-provider";

export const metadata: Metadata = {
  title: "Simply Qur'an",
  description: "Baca Al-Qur’an, dengarkan murottal, dan lanjutkan dari ayat terakhir.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
    >
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
        >
          <Notifications>
            <NavigationProgress />
            {children}
          </Notifications>
        </ThemeProvider>
      </body>
    </html>
  );
}
