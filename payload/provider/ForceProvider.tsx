import React, { useEffect, ReactNode } from 'react';

interface ForceProviderProps {
  children: ReactNode;
}

const ForceProvider: React.FC<ForceProviderProps> = ({ children }) => {
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", "dark");
  }, []);

  return <>{children}</>;
};

export default ForceProvider;