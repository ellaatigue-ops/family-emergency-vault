"use client";

import React, { useEffect, useState } from "react";
import EmergencyKitGenerator from "@/components/EmergencyKitGenerator";
import { useVaultSession } from "@/components/VaultSessionProvider";

interface HandoffKitData {
  ownerEmail?: string;
  emergencyKey?: string;
}

const HANDOFF_KEY = "family_vault_pending_kit";

export default function EmergencyKitPage() {
  const { userEmail } = useVaultSession();
  const [handoff, setHandoff] = useState<HandoffKitData | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(HANDOFF_KEY);
      if (raw) {
        window.sessionStorage.removeItem(HANDOFF_KEY);
        setHandoff(JSON.parse(raw) as HandoffKitData);
      }
    } catch {
      // Ignore storage access errors
    } finally {
      setReady(true);
    }
  }, []);

  if (!ready) {
    return null;
  }

  const isVaultLinked = Boolean(handoff?.emergencyKey);

  return (
    <main className="flex-1 py-8 print:bg-white print:py-0">
      <EmergencyKitGenerator
        initialOwnerEmail={handoff?.ownerEmail || userEmail || ""}
        initialEmergencyKey={handoff?.emergencyKey || ""}
        allowKeyRotation={!isVaultLinked}
        isVaultLinked={isVaultLinked}
        showSignedInStandaloneWarning={Boolean(userEmail) && !isVaultLinked}
      />
    </main>
  );
}
