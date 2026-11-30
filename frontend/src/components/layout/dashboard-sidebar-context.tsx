"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

interface DashboardSidebarContextType {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  toggle: () => void;
}

const DashboardSidebarContext = createContext<DashboardSidebarContextType | null>(null);

export function DashboardSidebarProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  const toggle = () => setIsOpen((prev) => !prev);

  return (
    <DashboardSidebarContext.Provider value={{ isOpen, setIsOpen, toggle }}>
      {children}
    </DashboardSidebarContext.Provider>
  );
}

export function useDashboardSidebar() {
  const context = useContext(DashboardSidebarContext);
  if (!context) {
    throw new Error("useDashboardSidebar must be used within a DashboardSidebarProvider");
  }
  return context;
}