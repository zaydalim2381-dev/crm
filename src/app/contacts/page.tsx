// src/app/contacts/page.tsx
"use client";
import CRMLayout from "../../components/CRMLayout";

import { useEffect, useState } from "react";
import { db } from "../../lib/firebase";
import { 
  addDoc,
  collection,
  DocumentData,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";

type Contact = {
  id: string;
  name: string;
  email: string;
  phone: string;
  createdAt?: any;
};

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  useEffect(() => {
    const q = query(collection(db, "contacts"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      const list: Contact[] = snap.docs.map((d) => {
        const data = d.data() as DocumentData;
        return {
          id: d.id,
          name: data.name ?? "",
          email: data.email ?? "",
          phone: data.phone ?? "",
          createdAt: data.createdAt,
        };
      });
      setContacts(list);
    });
    return () => unsub();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return alert("Name required");
    await addDoc(collection(db, "contacts"), {
      name,
      email,
      phone,
      createdAt: serverTimestamp(),
    });
    setName("");
    setEmail("");
    setPhone("");
  }

  return (
    <CRMLayout>
      <h1 className="text-xl font-bold mb-4">Contacts</h1>

      {/* Add form */}
      <form onSubmit={handleAdd} className="bg-white rounded shadow p-4 mb-4 grid grid-cols-1 md:grid-cols-4 gap-3">
        <input
          className="border rounded p-2"
          placeholder="Name *"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          className="border rounded p-2"
          placeholder="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          className="border rounded p-2"
          placeholder="Phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <button className="bg-blue-600 text-white px-4 py-2 rounded" type="submit">
          Add Contact
        </button>
      </form>

      {/* List */}
      <table className="w-full bg-white rounded shadow overflow-hidden">
        <thead className="bg-gray-200 text-left">
          <tr>
            <th className="p-2">Name</th>
            <th className="p-2">Email</th>
            <th className="p-2">Phone</th>
          </tr>
        </thead>
        <tbody>
          {contacts.map((c) => (
            <tr key={c.id} className="border-t">
              <td className="p-2">{c.name}</td>
              <td className="p-2">{c.email}</td>
              <td className="p-2">{c.phone}</td>
            </tr>
          ))}
          {!contacts.length && (
            <tr>
              <td className="p-2 text-gray-500" colSpan={3}>
                No contacts yet. Add one above.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </CRMLayout>
  );
}
