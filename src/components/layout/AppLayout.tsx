import React from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import { Outlet, useLocation } from 'react-router-dom';

export type AppLayoutContext = {
  setPageTitle: React.Dispatch<React.SetStateAction<string>>;
};

const customTitles: Record<string, string> = {
  '/news-and-updates': 'News & Updates',
};

const titleFromPathname = (pathname: string) => {
  if (customTitles[pathname]) {
    return customTitles[pathname];
  }

  const segments = pathname.split('/').filter(Boolean);
  const lastSegment = segments.pop();

  if (!lastSegment) {
    return 'Dashboard';
  }

  return lastSegment
    .replace(/[-_]+/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

const AppLayout: React.FC = () => {
  const location = useLocation();
  const [pageTitle, setPageTitle] = React.useState(() =>
    titleFromPathname(location.pathname)
  );
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

  const handleToggleSidebar = React.useCallback(() => {
    setIsSidebarOpen((prev) => !prev);
  }, []);

  const handleCloseSidebar = React.useCallback(() => {
    setIsSidebarOpen(false);
  }, []);

  React.useEffect(() => {
    setPageTitle(titleFromPathname(location.pathname));
  }, [location.pathname]);

  React.useEffect(() => {
    if (typeof window === 'undefined') {
      return () => undefined;
    }

    const mediaQuery = window.matchMedia('(min-width: 1024px)');
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setIsSidebarOpen(false);
      }
    };

    mediaQuery.addEventListener('change', handleChange);

    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, []);

  const outletContext = React.useMemo<AppLayoutContext>(
    () => ({ setPageTitle }),
    [setPageTitle]
  );

  return (
    <div className="relative h-screen overflow-hidden bg-[#E0E3E7] lg:flex">
      <Sidebar isMobileOpen={isSidebarOpen} onNavigate={handleCloseSidebar} />

      {isSidebarOpen ? (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-30 bg-black/40 lg:hidden cursor-pointer"
          onClick={handleCloseSidebar}
        />
      ) : null}

      <div className="flex h-full flex-1 flex-col overflow-hidden">
        <Header title={pageTitle} onToggleSidebar={handleToggleSidebar} />
        <main className="flex-1 px-4 py-3.5 sm:px-6 lg:px-[15px] max-h-[calc(100dvh-64px)]">
          <Outlet context={outletContext} />
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
