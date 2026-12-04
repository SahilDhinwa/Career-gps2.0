"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, limit, orderBy, query, Timestamp } from "firebase/firestore";
import { useAuth } from "../context/AuthContext";
import { db } from "../lib/firebase";

type Notice = { id: string; title: string; message: string; createdAt: Date | null };

export default function AccountNotifications() {
  const { user } = useAuth();
  const [notices, setNotices] = useState<Notice[]>([]);
  useEffect(() => {
    if (!user) { setNotices([]); return; }
    getDocs(query(collection(db, "users", user.uid, "notifications"), orderBy("createdAt", "desc"), limit(10)))
      .then((snapshot) => setNotices(snapshot.docs.map((document) => {
        const data = document.data();
        return { id: document.id, title: String(data.title || "Account update"), message: String(data.message || ""), createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : null };
      }))).catch(() => setNotices([]));
  }, [user]);
  if (!notices.length) return null;
  return (
    <section aria-labelledby="account-notifications" className="mb-8 rounded-xl border border-surfaceBorder bg-surface p-6">
      <h2 id="account-notifications" className="text-lg font-bold">Account notifications</h2>
      <ul className="mt-4 space-y-3">{notices.map((notice) => <li key={notice.id} className="rounded-lg border border-surfaceBorder p-3"><p className="font-bold">{notice.title}</p><p className="mt-1 text-sm text-foreground/75">{notice.message}</p>{notice.createdAt && <time className="mt-1 block text-xs text-foreground/50">{notice.createdAt.toLocaleString("en-IN")}</time>}</li>)}</ul>
    </section>
  );
}
