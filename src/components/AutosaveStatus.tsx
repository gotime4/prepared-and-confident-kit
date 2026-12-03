import { useEffect, useState } from "react";
import { Check, Cloud, CloudOff, LoaderCircle } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useSupply } from "@/contexts/SupplyContext";

const AutosaveStatus = () => {
  const { isAuthenticated } = useAuth();
  const { isSyncing, lastSavedAt, lastSyncedAt, syncError } = useSupply();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!lastSavedAt && !isSyncing) return;
    setVisible(true);
    if (isSyncing || syncError) return;
    const timeout = window.setTimeout(() => setVisible(false), 2800);
    return () => window.clearTimeout(timeout);
  }, [isSyncing, lastSavedAt, lastSyncedAt, syncError]);

  if ((!lastSavedAt && !isSyncing) || !visible) return null;

  const label = isSyncing
    ? "Saving…"
    : syncError
      ? "Saved on device; cloud sync needs attention"
      : isAuthenticated && lastSyncedAt
        ? "Synced"
        : "Saved on this device";
  const Icon = isSyncing
    ? LoaderCircle
    : syncError
      ? CloudOff
      : isAuthenticated
        ? Cloud
        : Check;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-20 right-3 z-40 inline-flex min-h-9 items-center gap-1.5 rounded-full border bg-white/95 px-3 py-1.5 text-xs font-medium shadow-sm backdrop-blur lg:bottom-5 lg:right-5 ${
        syncError ? "border-amber-300 text-amber-800" : "border-emerald-200 text-emerald-800"
      }`}
    >
      <Icon className={`h-3.5 w-3.5 ${isSyncing ? "animate-spin" : ""}`} />
      {label}
    </div>
  );
};

export default AutosaveStatus;
