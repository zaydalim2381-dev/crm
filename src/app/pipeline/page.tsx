// src/app/pipeline/page.tsx
"use client";
import CRMLayout from "../../components/CRMLayout";
import { useEffect, useMemo, useState } from "react";
import { db } from "../../lib/firebase";
import {
  addDoc,
  collection,
  doc,
  DocumentData,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";

type Stage = {
  id: string;
  name: string;
  order: number;
};

type Deal = {
  id: string;
  title: string;
  value: number;
  stageId: string | null;
  createdAt?: any;
};

export default function PipelinePage() {
  const [stages, setStages] = useState<Stage[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);

  // Add stage form
  const [stageName, setStageName] = useState("");

  // Add deal form
  const [dealTitle, setDealTitle] = useState("");
  const [dealValue, setDealValue] = useState<number>(0);
  const [dealStageId, setDealStageId] = useState<string>("");

  // Load stages (ordered)
  useEffect(() => {
    const q = query(collection(db, "stages"), orderBy("order", "asc"));
    const unsub = onSnapshot(q, (snap) => {
      const list: Stage[] = snap.docs.map((d, idx) => {
        const data = d.data() as DocumentData;
        return {
          id: d.id,
          name: (data.name ?? "").toString(),
          order: typeof data.order === "number" ? data.order : idx,
        };
      });
      setStages(list);
      // Default selection for "Add Deal" stage picker
      if (list.length && !dealStageId) setDealStageId(list[0].id);
    });
    return () => unsub();
  }, [db]); // eslint-disable-line react-hooks/exhaustive-deps

  // Load deals
  useEffect(() => {
    const q = query(collection(db, "deals"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      const list: Deal[] = snap.docs.map((d) => {
        const data = d.data() as DocumentData;
        return {
          id: d.id,
          title: (data.title ?? "").toString(),
          value: Number(data.value ?? 0),
          stageId: (data.stageId ?? null) as string | null,
          createdAt: data.createdAt,
        };
      });
      setDeals(list);
    });
    return () => unsub();
  }, [db]);

  // Group deals by stage
  const dealsByStage = useMemo(() => {
    const map: Record<string, Deal[]> = {};
    stages.forEach((s) => (map[s.id] = []));
    deals.forEach((d) => {
      if (d.stageId && map[d.stageId]) map[d.stageId].push(d);
    });
    return map;
  }, [stages, deals]);

  async function addStage(e: React.FormEvent) {
    e.preventDefault();
    const name = stageName.trim();
    if (!name) return alert("Stage name is required");
    // Find next order index
    const nextOrder = stages.length ? Math.max(...stages.map((s) => s.order)) + 1 : 0;
    await addDoc(collection(db, "stages"), { name, order: nextOrder, createdAt: serverTimestamp() });
    setStageName("");
  }

  async function addDeal(e: React.FormEvent) {
    e.preventDefault();
    const title = dealTitle.trim();
    if (!title) return alert("Deal title is required");
    if (!dealStageId) return alert("Choose a stage");
    await addDoc(collection(db, "deals"), {
      title,
      value: Number(isNaN(dealValue) ? 0 : dealValue),
      stageId: dealStageId,
      createdAt: serverTimestamp(),
    });
    setDealTitle("");
    setDealValue(0);
  }

  async function moveDeal(deal: Deal, dir: "left" | "right") {
    if (!deal.stageId) return;
    const idx = stages.findIndex((s) => s.id === deal.stageId);
    if (idx < 0) return;

    const nextIndex = dir === "left" ? idx - 1 : idx + 1;
    if (nextIndex < 0 || nextIndex >= stages.length) return;

    const nextStage = stages[nextIndex];
    await updateDoc(doc(db, "deals", deal.id), { stageId: nextStage.id });
  }

  return (
    <CRMLayout>
      <h1 className="text-xl font-bold mb-4">Pipeline</h1>

      {/* Add Stage */}
      <section className="bg-white rounded shadow p-4 mb-4">
        <h2 className="text-lg font-semibold mb-3">Add Stage</h2>
        <form onSubmit={addStage} className="flex gap-2">
          <input
            className="border rounded px-2 py-2 flex-1"
            placeholder="Stage name (e.g., Leads)"
            value={stageName}
            onChange={(e) => setStageName(e.target.value)}
          />
          <button className="bg-blue-600 text-white px-4 rounded" type="submit">
            Add
          </button>
        </form>
      </section>

      {/* Add Deal */}
      <section className="bg-white rounded shadow p-4 mb-6">
        <h2 className="text-lg font-semibold mb-3">Add Deal</h2>
        <form onSubmit={addDeal} className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            className="border rounded px-2 py-2"
            placeholder="Deal title"
            value={dealTitle}
            onChange={(e) => setDealTitle(e.target.value)}
          />
          <input
            className="border rounded px-2 py-2"
            placeholder="Value"
            type="number"
            value={dealValue}
            onChange={(e) => setDealValue(Number(e.target.value))}
          />
          <select
            className="border rounded px-2 py-2"
            value={dealStageId}
            onChange={(e) => setDealStageId(e.target.value)}
          >
            {stages.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <button className="bg-green-600 text-white px-4 rounded" type="submit">
            Create
          </button>
        </form>
      </section>

      {/* Kanban Columns */}
      <div className="flex gap-4">
        {stages.length === 0 && (
          <div className="text-gray-600">No stages yet. Add one above.</div>
        )}

        {stages.map((stage) => (
          <div key={stage.id} className="w-1/3 bg-gray-100 rounded p-3 shadow">
            <h3 className="text-lg font-semibold mb-2">{stage.name}</h3>

            <div className="space-y-2">
              {(dealsByStage[stage.id] || []).map((deal) => (
                <div key={deal.id} className="bg-white rounded p-3 shadow">
                  <div className="font-medium">{deal.title}</div>
                  <div className="text-sm text-gray-600">₹ {deal.value}</div>

                  <div className="flex gap-2 mt-2">
                    <button
                      className="px-2 py-1 text-xs rounded bg-gray-200"
                      onClick={() => moveDeal(deal, "left")}
                      title="Move to previous stage"
                    >
                      ◀︎
                    </button>
                    <button
                      className="px-2 py-1 text-xs rounded bg-gray-200"
                      onClick={() => moveDeal(deal, "right")}
                      title="Move to next stage"
                    >
                      ▶︎
                    </button>
                  </div>
                </div>
              ))}

              {(dealsByStage[stage.id] || []).length === 0 && (
                <div className="text-sm text-gray-500">No deals in this stage.</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </CRMLayout>
  );
}
