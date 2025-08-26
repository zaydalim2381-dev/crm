// src/app/inbox/page.tsx
"use client";
import CRMLayout from "../../components/CRMLayout";

import { useCallback, useEffect, useMemo, useState } from "react";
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
  setDoc,
  updateDoc,
} from "firebase/firestore";

type Thread = {
  id: string;
  subject: string;
  participants: string[]; // simple emails/labels for now
  lastMessage?: string;
  updatedAt?: any;
  createdAt?: any;
};

type Message = {
  id: string;
  threadId: string;
  sender: string; // "me" or "customer" (for demo)
  body: string;
  createdAt?: any;
};

export default function InboxPage() {
  // UI state
  const [threads, setThreads] = useState<Thread[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);

  // New thread form
  const [newSubject, setNewSubject] = useState("");
  const [newParticipant, setNewParticipant] = useState("");

  // Compose box
  const [draft, setDraft] = useState("");

  // Load threads (ordered by updatedAt desc)
  useEffect(() => {
    const q = query(collection(db, "threads"), orderBy("updatedAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      const list: Thread[] = snap.docs.map((d) => {
        const data = d.data() as DocumentData;
        return {
          id: d.id,
          subject: (data.subject ?? "").toString(),
          participants: Array.isArray(data.participants) ? data.participants : [],
          lastMessage: (data.lastMessage ?? "").toString(),
          updatedAt: data.updatedAt,
          createdAt: data.createdAt,
        };
      });
      setThreads(list);
      // Auto-select first thread if none selected
      if (!activeId && list.length) {
        setActiveId(list[0].id);
      }
    });
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db]);

  // Load messages for active thread
  useEffect(() => {
    if (!activeId) {
      setMessages([]);
      return;
    }
    setIsLoadingMessages(true);
    const q = query(
      collection(db, "threads", activeId, "messages"),
      orderBy("createdAt", "asc")
    );
    const unsub = onSnapshot(q, (snap) => {
      const list: Message[] = snap.docs.map((d) => {
        const data = d.data() as DocumentData;
        return {
          id: d.id,
          threadId: activeId,
          sender: (data.sender ?? "me").toString(),
          body: (data.body ?? "").toString(),
          createdAt: data.createdAt,
        };
      });
      setMessages(list);
      setIsLoadingMessages(false);
    });
    return () => unsub();
  }, [activeId]);

  // Create a new thread
  const createThread = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    const subject = newSubject.trim();
    const participant = newParticipant.trim();

    if (!subject) return alert("Subject is required");
    if (!participant) return alert("At least one participant (e.g., email) is required");

    // Make a thread doc
    const threadRef = await addDoc(collection(db, "threads"), {
      subject,
      participants: [participant],
      lastMessage: "",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // (Optional) create an initial message
    await addDoc(collection(db, "threads", threadRef.id, "messages"), {
      sender: "me",
      body: `Started: ${subject}`,
      createdAt: serverTimestamp(),
    });

    // Update thread lastMessage
    await updateDoc(threadRef, {
      lastMessage: `Started: ${subject}`,
      updatedAt: serverTimestamp(),
    });

    setNewSubject("");
    setNewParticipant("");
    setActiveId(threadRef.id);
  }, [newSubject, newParticipant]);

  // Send a message to current thread
  const sendMessage = useCallback(async () => {
    if (!activeId) return alert("Select a thread first");
    const body = draft.trim();
    if (!body) return;

    await addDoc(collection(db, "threads", activeId, "messages"), {
      sender: "me",
      body,
      createdAt: serverTimestamp(),
    });

    await updateDoc(doc(db, "threads", activeId), {
      lastMessage: body,
      updatedAt: serverTimestamp(),
    });

    setDraft("");
  }, [activeId, draft]);

  // Derived: active thread info
  const activeThread = useMemo(
    () => threads.find((t) => t.id === activeId) || null,
    [threads, activeId]
  );

  return (
    <CRMLayout>
      <h1 className="text-xl font-bold mb-4">Inbox</h1>

      <div className="border rounded h-[600px] flex bg-white">
        {/* Threads column */}
        <div className="w-80 border-r flex flex-col">
          {/* New thread form */}
          <form onSubmit={createThread} className="p-3 border-b space-y-2">
            <div className="font-semibold">New Thread</div>
            <input
              className="border rounded w-full p-2"
              placeholder="Subject"
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value)}
            />
            <input
              className="border rounded w-full p-2"
              placeholder="Participant (e.g., email)"
              value={newParticipant}
              onChange={(e) => setNewParticipant(e.target.value)}
            />
            <button
              className="bg-blue-600 text-white px-3 py-1 rounded w-full"
              type="submit"
            >
              Create
            </button>
          </form>

          {/* Thread list */}
          <div className="flex-1 overflow-y-auto">
            {threads.map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveId(t.id)}
                className={`w-full text-left px-3 py-2 border-b hover:bg-gray-50 ${
                  activeId === t.id ? "bg-gray-100" : ""
                }`}
              >
                <div className="font-medium truncate">{t.subject || "(no subject)"}</div>
                <div className="text-xs text-gray-500 truncate">
                  {t.lastMessage || "No messages yet"}
                </div>
              </button>
            ))}
            {!threads.length && (
              <div className="p-3 text-gray-500">No threads yet. Create one above.</div>
            )}
          </div>
        </div>

        {/* Chat panel */}
        <div className="flex-1 flex flex-col">
          <div className="border-b p-3">
            <div className="font-semibold">
              {activeThread ? activeThread.subject : "Select a thread"}
            </div>
            {activeThread && (
              <div className="text-xs text-gray-500">
                Participants: {activeThread.participants.join(", ")}
              </div>
            )}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3">
            {isLoadingMessages && (
              <div className="text-gray-500">Loading messages…</div>
            )}
            {!isLoadingMessages && messages.length === 0 && activeThread && (
              <div className="text-gray-500">No messages here yet. Say hello 👋</div>
            )}
            {messages.map((m) => (
              <div
                key={m.id}
                className={`mb-2 max-w-[70%] rounded px-3 py-2 ${
                  m.sender === "me"
                    ? "bg-blue-600 text-white ml-auto"
                    : "bg-gray-200 text-gray-800"
                }`}
              >
                <div className="text-xs opacity-80 mb-1">{m.sender}</div>
                <div>{m.body}</div>
              </div>
            ))}
          </div>

          {/* Composer */}
          <div className="border-t p-3 flex gap-2">
            <input
              className="flex-1 border rounded px-3 py-2"
              placeholder={activeThread ? "Type a message…" : "Select a thread to type…"}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              disabled={!activeThread}
            />
            <button
              className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
              onClick={sendMessage}
              disabled={!activeThread || !draft.trim()}
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </CRMLayout>
  );
}
