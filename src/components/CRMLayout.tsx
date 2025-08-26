"use client";

import { ReactNode } from "react";
import { Home, MessageSquare, BarChart, Settings, Users } from "lucide-react"; // lowercase!
import Link from "next/link";

export default function CRMLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-screen w-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-600 text-white">
      {/* Sidebar */}
      <aside className="w-16 flex flex-col items-center py-4 bg-blue-950">
        <div className="mb-6 font-bold text-lg">K</div>
        <nav className="flex-1 flex flex-col gap-6">
          <Link href="/dashboard" title="Dashboard">
            <Home className="w-6 h-6 hover:text-blue-300" />
          </Link>
          <Link href="/inbox" title="Inbox">
            <MessageSquare className="w-6 h-6 hover:text-blue-300" />
          </Link>
          <Link href="/contacts" title="Contacts">
            <Users className="w-6 h-6 hover:text-blue-300" />
          </Link>
          <Link href="/pipeline" title="Pipeline">
            <BarChart className="w-6 h-6 hover:text-blue-300" />
          </Link>
          <Link href="/settings" title="Settings">
            <Settings className="w-6 h-6 hover:text-blue-300" />
          </Link>
        </nav>
      </aside>

      {/* Main Area */}
      <div className="flex-1 flex flex-col">
        {/* Topbar */}
        <header className="h-14 px-4 flex items-center justify-between bg-blue-950/40 backdrop-blur">
          <input
            className="w-[36ch] px-3 py-1 rounded bg-blue-900/50 placeholder-gray-300 outline-none"
            placeholder="Search..."
          />
          <div className="flex items-center gap-4">
            <span className="font-medium">basitchunawala786</span>
            <button className="bg-blue-700 px-3 py-1 rounded">Events</button>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
