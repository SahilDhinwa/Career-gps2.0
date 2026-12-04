"use client";

import { useState } from "react";

export default function PrivacyControls() {
  const [message, setMessage] = useState("");
  const eraseAnalytics = async () => {
    setMessage("Deleting analytics identity…");
    const response = await fetch("/api/analytics/privacy", { method: "DELETE", credentials: "same-origin" });
    setMessage(response.ok ? "This browser's analytics identity was deleted." : "Deletion could not be completed. Contact support.");
  };
  return (
    <div className="rounded-xl border border-surfaceBorder bg-background p-4">
      <button type="button" onClick={eraseAnalytics} className="rounded-lg border border-primary px-4 py-2 font-bold text-primaryText">
        Delete this browser&apos;s analytics identity
      </button>
      {message && <p role="status" className="mt-2 text-sm">{message}</p>}
    </div>
  );
}
