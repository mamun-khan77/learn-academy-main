import { createContext } from 'react';

export interface RouterContextValue {
  path: string;
  search: string;
  params: URLSearchParams;
  navigate: (to: string, options?: { replace?: boolean }) => void;
}

export const RouterContext = createContext<RouterContextValue | null>(null);

