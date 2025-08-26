"use client";

import CRMLayout from "../components/CRMLayout";

export default function HomePage() {
  return (
    <CRMLayout>
      <h1 className="text-2xl font-bold mb-4">Welcome to MyCRM</h1>
      <p className="text-white/80">
        Use the sidebar to navigate (Dashboard, Inbox, Pipeline, Contacts, Settings).
      </p>
    </CRMLayout>
  );
}
