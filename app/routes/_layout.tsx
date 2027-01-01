import { Outlet } from "react-router";
import Navbar from "~/components/ui/navbar";
import Footer from "~/components/ui/footer";
import { ThemeProvider } from "~/lib/theme";
import { HolidayProvider } from "~/lib/holiday-context";
import { Effects } from "~/components/ui/Effects";
import { EasterEggs } from "~/components/ui/EasterEggs";
import { Holidays } from "~/components/ui/Holidays";
import { Copilot } from "~/components/ui/Copilot";

export default function Layout() {
  return (
    <ThemeProvider>
      <HolidayProvider>
        <Effects />
        <EasterEggs />
        <Navbar />
        <Outlet />
        <Footer />
        <Holidays />
        <Copilot />
      </HolidayProvider>
    </ThemeProvider>
  );
}