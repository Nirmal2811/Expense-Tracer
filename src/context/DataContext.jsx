import React, { createContext, useContext } from 'react';
import { useUserData } from '../hooks/useUserData';

const DataContext = createContext(null);

export const DataProvider = ({ children }) => {
  const data = useUserData();
  return <DataContext.Provider value={data}>{children}</DataContext.Provider>;
};

export const useData = () => {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
};
