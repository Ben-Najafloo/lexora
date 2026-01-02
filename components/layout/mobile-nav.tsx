// components/layout/mobile-nav.tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils/cn';
import { X, LayoutDashboard, CreditCard, Languages, BarChart3, Settings, BookOpen } from 'lucide-react';
import { useEffect } from 'react';

const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Flashcards', href: '/flashcards', icon: CreditCard },
    { name: 'Translate', href: '/translate', icon: Languages },
    { name: 'My Decks', href: '/decks', icon: BookOpen },
    { name: 'Statistics', href: '/stats', icon: BarChart3 },
    { name: 'Settings', href: '/settings', icon: Settings },
];

interface MobileNavProps {
    isOpen: boolean;
    onClose: () => void;
}

export function MobileNav({ isOpen, onClose }: MobileNavProps) {
    const pathname = usePathname();

    // Close on route change
    useEffect(() => {
        onClose();
    }, [pathname, onClose]);

    // Prevent body scroll when menu is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <>
        {/* Backdrop */ }
        < div
        className = "fixed inset-0 bg-gray-600 bg-opacity-75 z-40 lg:hidden"
    onClick = { onClose }
        />

        {/* Slide-out Menu */ }
        < div className = "fixed inset-y-0 left-0 flex flex-col w-64 bg-white z-50 lg:hidden" >
            {/* Header */ }
            < div className = "flex items-center justify-between px-4 py-5 border-b border-gray-200" >
                <h2 className="text-xl font-bold text-indigo-600" > Italian Dict </h2>
                    < button
    type = "button"
    className = "text-gray-400 hover:text-gray-500"
    onClick = { onClose }
        >
        <X className="h-6 w-6" />
            </button>
            </div>

    {/* Navigation */ }
    <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" >
    {
        navigation.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            return (
                <Link
                key= { item.name }
            href = { item.href }
            className = {
                cn(
                  'group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors',
                    isActive
                        ? 'bg-indigo-50 text-indigo-600'
                    : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                )
            }
                >
                <Icon
                  className={
                cn(
                    'mr-3 h-5 w-5 flex-shrink-0',
                    isActive
                        ? 'text-indigo-600'
                        : 'text-gray-400 group-hover:text-gray-500'
                )
            }
                />
            { item.name }
            </Link>
            );
    })
}
</nav>

{/* Footer */ }
<div className="px-4 py-4 border-t border-gray-200" >
    <p className="text-xs text-gray-500 text-center" >
            © 2024 Italian Dictionary
    </p>
    </div>
    </div>
    </>
  );
}