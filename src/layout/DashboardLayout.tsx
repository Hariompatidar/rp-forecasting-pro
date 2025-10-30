import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import { useMediaQuery } from "usehooks-ts";
import Sidebar from "../components/core/navbar/Sidebar";
import TopNavbar from "../components/core/navbar/TopNavbar";
import { topNavItems, bottomNavItems, NavItem } from "../components/core/navbar/navItems";
import { useAppSelector } from "../slices/hooks";

const DashboardLayout: React.FC = () => {
  const { permissions } = useAppSelector((state) => state.auth);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const isLargeScreen = useMediaQuery("(min-width: 768px)");

  // Filter the topNavItems and bottomNavItems based on the permissions users have
  const filterNavItemsByPermissions = (items: NavItem[]): NavItem[] => {
    if (!permissions) return [];
    return items.filter((item: NavItem) => {
      if (!item.permissions) return true;
      return item.permissions.some((p: string) => permissions.includes(p));
    });
  };

  const filteredTopNavItems = filterNavItemsByPermissions(topNavItems);
  const filteredBottomNavItems = filterNavItemsByPermissions(bottomNavItems);

  return (
    <div className="min-h-dvh w-screen bg-neutral-100 dark:bg-neutral-900 relative">
      {isLargeScreen ? (
        <Sidebar
          isOpen={isSidebarOpen}
          setIsOpen={setIsSidebarOpen}
          topNavItems={filteredTopNavItems}
          bottomNavItems={filteredBottomNavItems}
          className="hidden md:flex"
        />
      ) : (
        <TopNavbar
          topNavItems={filteredTopNavItems}
          bottomNavItems={filteredBottomNavItems}
          className="md:hidden"
        />
      )}
      <main
        className={`transition-all duration-300 ease-in-out  ${
          isLargeScreen ? (isSidebarOpen ? "md:ml-64" : "md:ml-20") : "mt-16"
        }`}
      >
        <Outlet />
      </main>
    </div>
  );
};

export default DashboardLayout;