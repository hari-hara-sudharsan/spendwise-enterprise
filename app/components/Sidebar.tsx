'use client';

import { Receipt, LayoutDashboard, Plus, CheckSquare, Users, LogOut } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { signOut } from '../lib/auth';
import { getCurrentUserProfile } from '../lib/profile-service';

export default function Sidebar() {
  const pathname = usePathname();
  const [profile, setProfile] = useState<{
    full_name: string;
    role: string;
  } | null>(null);

  useEffect(() => {
    async function loadProfile() {
      try {
        const data = await getCurrentUserProfile();
        if (data) {
          setProfile(data);
        }
      } catch (error) {
        console.error('Failed to load profile:', error);
      }
    }

    loadProfile();
  }, []);

  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { name: 'New Expense', icon: Plus, path: '/dashboard/new' },
    { name: 'My Expenses', icon: Receipt, path: '/dashboard/expenses' },
    { name: 'Approvals', icon: CheckSquare, path: '/dashboard/approvals' },
  ];

  return (
    <div className="w-72 bg-white border-r h-screen fixed flex flex-col">
      <div className="p-6 border-b">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-600 rounded-2xl flex items-center justify-center">
            <Receipt className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">SpendWise</h1>
        </div>
      </div>

      <div className="p-4 flex-1">
        <nav className="space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.path;
            return (
              <Link
                key={item.path}
                href={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all
                  ${isActive 
                    ? 'bg-blue-50 text-blue-700' 
                    : 'text-gray-600 hover:bg-gray-100'
                  }`}
              >
                <item.icon className="w-5 h-5" />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t mt-auto">
        <div className="flex items-center gap-3 px-4 py-3">
          <div className="w-9 h-9 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold text-xs">
            {profile?.full_name?.charAt(0) || 'U'}
          </div>
          <div>
            <p className="font-medium text-sm">
              {profile?.full_name || 'User'}
            </p>
            <p className="text-xs text-gray-500 capitalize">
              {profile?.role || 'Loading...'}
            </p>
          </div>
        </div>
        <button
          onClick={signOut}
          className="flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 w-full rounded-xl text-sm font-medium"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </button>
      </div>
    </div>
  );
}