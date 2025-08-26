// src/components/Layout.tsx
"use client";

import React from "react";
import Link from "next/link";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-900 text-white p-4">
        <h2 className="text-xl font-bold mb-6">MyCRM</h2>
        <nav className="space-y-3">
          <Link href="/dashboard" className="block hover:text-blue-400">📊 Dashboard</Link>
          <Link href="/inbox" className="block hover:text-blue-400">💬 Inbox</Link>
          <Link href="/pipeline" className="block hover:text-blue-400">📌 Pipeline</Link>
          <Link href="/contacts" className="block hover:text-blue-400">👤 Contacts</Link>
          <Link href="/settings" className="block hover:text-blue-400">⚙ Settings</Link>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 bg-gray-100 p-6 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
