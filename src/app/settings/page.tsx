// src/app/settings/page.tsx
"use client";
import CRMLayout from "../../components/CRMLayout";
import { useState } from "react";

export default function SettingsPage() {
  // Local (client-only) form state — no backend yet
  const [orgName, setOrgName] = useState("My Company");
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [userName, setUserName] = useState("Junaid Ansari");
  const [email, setEmail] = useState("you@example.com");
  const [notifications, setNotifications] = useState(true);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    // For now just a demo; later we’ll persist to Firestore
    alert("Settings saved (demo):\n" +
      JSON.stringify({ orgName, timezone, userName, email, notifications }, null, 2)
    );
  }

  return (
    <CRMLayout>
      <h1 className="text-2xl font-bold mb-6">Settings</h1>

      {/* Organization Settings */}
      <section className="bg-white rounded shadow p-4 mb-6">
        <h2 className="text-lg font-semibold mb-4">Organization</h2>
        <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Organization Name</label>
            <input
              className="border rounded w-full p-2"
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              placeholder="Enter organization name"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1">Default Timezone</label>
            <select
              className="border rounded w-full p-2"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
            >
              <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
              <option value="Asia/Dubai">Asia/Dubai</option>
              <option value="Europe/London">Europe/London</option>
              <option value="America/New_York">America/New_York</option>
            </select>
          </div>
        </form>
      </section>

      {/* User Settings */}
      <section className="bg-white rounded shadow p-4 mb-6">
        <h2 className="text-lg font-semibold mb-4">Profile</h2>
        <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Your Name</label>
              <input
                className="border rounded w-full p-2"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="Enter your name"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Email</label>
              <input
                type="email"
                className="border rounded w-full p-2"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              id="notif"
              type="checkbox"
              checked={notifications}
              onChange={(e) => setNotifications(e.target.checked)}
            />
            <label htmlFor="notif" className="text-sm text-gray-700">
              Email notifications
            </label>
          </div>
        </form>
      </section>

      {/* Actions */}
      <div className="flex gap-3">
        <button
          className="bg-blue-600 text-white px-4 py-2 rounded"
          onClick={handleSave}
        >
          Save Changes
        </button>
        <button
          className="bg-gray-200 text-gray-800 px-4 py-2 rounded"
          onClick={() => {
            setOrgName("My Company");
            setTimezone("Asia/Kolkata");
            setUserName("Junaid Ansari");
            setEmail("you@example.com");
            setNotifications(true);
          }}
        >
          Reset
        </button>
      </div>
    </CRMLayout>
  );
}
