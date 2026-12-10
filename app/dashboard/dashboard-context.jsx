'use client';

import { createContext, useContext } from 'react';

const DashboardContext = createContext({
  user: null,
  userEmail: null,
  isAdmin: false,
  loadingUser: true,
});

export function DashboardProvider({ value, children }) {
  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboardAuth() {
  return useContext(DashboardContext);
}