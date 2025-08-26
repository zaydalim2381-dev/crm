"use client";

import CRMLayout from "../../components/CRMLayout";

const cards = [
  { title: "Incoming Messages", value: 0 },
  { title: "Ongoing Conversations", value: 0 },
  { title: "Unanswered Conversations", value: 0 },
  { title: "Lead Sources", value: "—" },
  { title: "Median Reply Time", value: "0s" },
  { title: "Longest Awaiting Reply", value: "—" },
  { title: "Won Leads", value: 0 },
  { title: "Active Leads", value: 0 },
  { title: "Lost Leads", value: 0 },
  { title: "Leads Without Tasks", value: 0 },
  { title: "Tasks", value: 0 },
];

export default function DashboardPage() {
  return (
    <CRMLayout>
      <h1 className="text-2xl font-bold mb-4">Dashboard</h1>
      <div className="grid grid-cols-3 gap-4">
        {cards.map((c) => (
          <div key={c.title} className="bg-blue-950/60 rounded-lg p-4 shadow-lg">
            <div className="text-sm text-gray-300">{c.title}</div>
            <div className="text-2xl font-bold mt-2">{c.value}</div>
          </div>
        ))}
      </div>
    </CRMLayout>
  );
}
