import { ReactNode } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { Theme } from "../../utils/constants";

interface LayoutProps {
  theme: Theme;
  onToggleTheme: () => void;
  children: ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ theme, onToggleTheme, children }) => {
  return (
    <div className="flex flex-col min-h-screen">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Navbar theme={theme} onToggleTheme={onToggleTheme} />

      <main id="main-content" tabIndex={-1} className="portfolio-main">
        {children}
      </main>

      <Footer />
    </div>
  );
};

export default Layout;
