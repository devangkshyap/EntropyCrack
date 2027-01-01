import React, { createContext, useContext, useState } from 'react';

const QuickTestContext = createContext(null);

export const QuickTestProvider = ({ children }) => {
  const [quickTestPassword, setQuickTestPassword] = useState('');

  return (
    <QuickTestContext.Provider value={{ quickTestPassword, setQuickTestPassword }}>
      {children}
    </QuickTestContext.Provider>
  );
};

export const useQuickTest = () => {
  const context = useContext(QuickTestContext);
  if (!context) {
    throw new Error('useQuickTest must be used within QuickTestProvider');
  }
  return context;
};
