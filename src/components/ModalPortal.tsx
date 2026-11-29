import React from 'react';
import { createPortal } from 'react-dom';

export const ModalPortal: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const target = typeof document !== 'undefined' ? document.getElementById('nook-screen') || document.body : null;
  return target ? createPortal(children, target) : <>{children}</>;
};
