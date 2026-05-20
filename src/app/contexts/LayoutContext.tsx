import { createContext, useContext } from 'react';

interface LayoutContextType {
  isMobileView: boolean;
}

export const LayoutContext = createContext<LayoutContextType>({ isMobileView: true });

export function useLayout() {
  return useContext(LayoutContext);
}
