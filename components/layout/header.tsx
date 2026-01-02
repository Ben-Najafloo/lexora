// components/layout/header.tsx
"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";
import { UserMenu } from "./user-menu";
import { MobileNav } from "./mobile-nav";

export function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <>
      <header className="lg:hidden sticky top-0 z-40 bg-white border-b border-gray-200">
        <div className="flex items-center justify-between px-4 py-3">
          {/* Mobile Menu Button */}
          <button
            type="button"
            className="text-gray-500 hover:text-gray-600"
            onClick={() => setIsMobileMenuOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </button>

          {/* Logo */}
          <h1 className="text-xl font-bold text-indigo-600"> Italian Dict </h1>

          {/* User Menu */}
          <UserMenu />
        </div>
      </header>

      {/* Desktop User Menu */}
      <div className="hidden lg:block fixed top-0 right-0 z-40 p-4">
        <UserMenu />
      </div>

      {/* Mobile Navigation Drawer */}
      <MobileNav
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />
    </>
  );
}
