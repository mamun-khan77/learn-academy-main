import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { RouterContext } from './router';

interface RouterProviderProps {
  children: ReactNode;
}

export function RouterProvider({ children }: RouterProviderProps) {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    return typeof window !== 'undefined' ? window.location.pathname : '/';
  });
  const [currentSearch, setCurrentSearch] = useState<string>(() => {
    return typeof window !== 'undefined' ? window.location.search : '';
  });

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
      setCurrentSearch(window.location.search);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((to: string, options?: { replace?: boolean }) => {
    if (typeof window === 'undefined') return;

    // Parse path and search
    const url = new URL(to, window.location.origin);
    const newPath = url.pathname;
    const newSearch = url.search;

    if (options?.replace) {
      window.history.replaceState(null, '', url.toString());
    } else {
      window.history.pushState(null, '', url.toString());
    }

    setCurrentPath(newPath);
    setCurrentSearch(newSearch);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const value = {
    path: currentPath,
    search: currentSearch,
    params: new URLSearchParams(currentSearch),
    navigate,
  };

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

