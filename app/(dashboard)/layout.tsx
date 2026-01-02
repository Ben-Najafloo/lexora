// app/(dashboard)/layout.tsx
import { ReactNode } from 'react';
import { Sidebar } from '@/components/layout/sidebar';
import { Header } from '@/components/layout/header';

export default function DashboardLayout({ children }: { children: ReactNode }) {
    return (
        <div className= "min-h-screen bg-gray-50" >
        {/* Mobile Header */ }
        < Header />

        <div className="flex" >
            {/* Sidebar - hidden on mobile, shown on desktop */ }
            < Sidebar />

            {/* Main Content */ }
            < main className = "flex-1 lg:ml-64" >
                <div className="container mx-auto px-4 py-6 lg:px-8" >
                    { children }
                    </div>
                    </main>
                    </div>
                    </div>
  );
}