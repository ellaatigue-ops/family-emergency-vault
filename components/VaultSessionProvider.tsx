"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { VaultItemPlaintext, WrappedKeyBundle } from "@/lib/crypto";
import type { VaultCategory } from "@/lib/importers";
import { useAutoLock } from "@/hooks/useAutoLock";

export interface DecryptedVaultItem extends VaultItemPlaintext {
  id: string;
  category: VaultCategory;
  createdAt: string;
}

export interface KeyBundleRow {
  owner_id: string;
  key_version: number;
  master_wrapped_dek: WrappedKeyBundle;
  emergency_wrapped_dek: WrappedKeyBundle;
  emergency_key_fingerprint: string;
}

export type AutoLockMinutes = 5 | 10 | 15 | 30;
const VALID_AUTOLOCK_OPTIONS: AutoLockMinutes[] = [5, 10, 15, 30];
const AUTOLOCK_STORAGE_KEY = "vault_autolock_minutes";

interface VaultSessionContextValue {
  authChecked: boolean;
  userId: string | null;
  userEmail: string | null;
  isUnlocked: boolean;
  getDEK: () => CryptoKey | null;
  keyBundle: KeyBundleRow | null;
  setKeyBundle: React.Dispatch<React.SetStateAction<KeyBundleRow | null>>;
  items: DecryptedVaultItem[];
  setItems: React.Dispatch<React.SetStateAction<DecryptedVaultItem[]>>;
  autoLockNotice: boolean;
  setAutoLockNotice: React.Dispatch<React.SetStateAction<boolean>>;
  autoLockMinutes: AutoLockMinutes;
  setAutoLockMinutes: (mins: AutoLockMinutes) => void;
  freshEmergencyKey: string | null;
  setFreshEmergencyKey: React.Dispatch<React.SetStateAction<string | null>>;
  freshKeyBannerType: "setup" | "rotated";
  setFreshKeyBannerType: React.Dispatch<React.SetStateAction<"setup" | "rotated">>;
  unlockWithSession: (
    dek: CryptoKey,
    bundle: KeyBundleRow,
    decryptedItems: DecryptedVaultItem[]
  ) => void;
  lockVault: (isAuto?: boolean) => void;
  refreshAuthAndBundle: () => Promise<void>;
  signOutAndLock: () => Promise<void>;
}

const VaultSessionContext = createContext<VaultSessionContextValue | null>(null);

export function VaultSessionProvider({ children }: { children: React.ReactNode }) {
  const [authChecked, setAuthChecked] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  // Strictly RAM-only CryptoKey (never written to localStorage, sessionStorage, or cookies)
  const dekRef = useRef<CryptoKey | null>(null);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [keyBundle, setKeyBundle] = useState<KeyBundleRow | null>(null);
  const [items, setItems] = useState<DecryptedVaultItem[]>([]);
  const [autoLockNotice, setAutoLockNotice] = useState(false);
  const [autoLockMinutes, setAutoLockMinutesState] = useState<AutoLockMinutes>(10);
  const [freshEmergencyKey, setFreshEmergencyKey] = useState<string | null>(null);
  const [freshKeyBannerType, setFreshKeyBannerType] = useState<"setup" | "rotated">(
    "setup"
  );

  useEffect(() => {
    try {
      const saved = Number(window.localStorage.getItem(AUTOLOCK_STORAGE_KEY));
      if (VALID_AUTOLOCK_OPTIONS.includes(saved as AutoLockMinutes)) {
        setAutoLockMinutesState(saved as AutoLockMinutes);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setAutoLockMinutes = useCallback((mins: AutoLockMinutes) => {
    setAutoLockMinutesState(mins);
    try {
      window.localStorage.setItem(AUTOLOCK_STORAGE_KEY, String(mins));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const lockVault = useCallback((isAuto = false) => {
    dekRef.current = null;
    setIsUnlocked(false);
    setItems([]);
    setFreshEmergencyKey(null);
    setAutoLockNotice(isAuto);
  }, []);

  const handleAutoLock = useCallback(() => {
    lockVault(true);
  }, [lockVault]);

  // Configurable inactivity auto-lock active across all client-side routes (default 10 min)
  useAutoLock(isUnlocked, handleAutoLock, autoLockMinutes * 60 * 1000);

  const fetchBundleForUser = useCallback(async (uid: string) => {
    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from("vault_key_bundles")
        .select(
          "owner_id, key_version, master_wrapped_dek, emergency_wrapped_dek, emergency_key_fingerprint"
        )
        .eq("owner_id", uid)
        .maybeSingle();

      if (!error) {
        setKeyBundle((data as KeyBundleRow | null) || null);
      }
    } catch {
      // Handled gracefully when /vault explicitly loads
    }
  }, []);

  const refreshAuthAndBundle = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setAuthChecked(true);
      return;
    }
    try {
      const supabase = getSupabaseClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setUserId(null);
        setUserEmail(null);
        setKeyBundle(null);
        lockVault(false);
      } else {
        setUserId((prev) => {
          if (prev && prev !== user.id) {
            lockVault(false);
          }
          return user.id;
        });
        setUserEmail(user.email || null);
        await fetchBundleForUser(user.id);
      }
    } finally {
      setAuthChecked(true);
    }
  }, [fetchBundleForUser, lockVault]);

  useEffect(() => {
    void refreshAuthAndBundle();

    if (!isSupabaseConfigured) return;
    const supabase = getSupabaseClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      if (!nextUser) {
        setUserId(null);
        setUserEmail(null);
        setKeyBundle(null);
        lockVault(false);
      } else {
        setUserId((prev) => {
          if (prev && prev !== nextUser.id) {
            lockVault(false);
          }
          return nextUser.id;
        });
        setUserEmail(nextUser.email || null);
        void fetchBundleForUser(nextUser.id);
      }
      setAuthChecked(true);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [fetchBundleForUser, lockVault, refreshAuthAndBundle]);

  const unlockWithSession = useCallback(
    (
      dek: CryptoKey,
      bundle: KeyBundleRow,
      decryptedItems: DecryptedVaultItem[]
    ) => {
      dekRef.current = dek;
      setKeyBundle(bundle);
      setItems(decryptedItems);
      setAutoLockNotice(false);
      setIsUnlocked(true);
    },
    []
  );

  const signOutAndLock = useCallback(async () => {
    lockVault(false);
    setKeyBundle(null);
    setUserId(null);
    setUserEmail(null);
    if (isSupabaseConfigured) {
      await getSupabaseClient().auth.signOut();
    }
  }, [lockVault]);

  const getDEK = useCallback(() => dekRef.current, []);

  return (
    <VaultSessionContext.Provider
      value={{
        authChecked,
        userId,
        userEmail,
        isUnlocked,
        getDEK,
        keyBundle,
        setKeyBundle,
        items,
        setItems,
        autoLockNotice,
        setAutoLockNotice,
        autoLockMinutes,
        setAutoLockMinutes,
        freshEmergencyKey,
        setFreshEmergencyKey,
        freshKeyBannerType,
        setFreshKeyBannerType,
        unlockWithSession,
        lockVault,
        refreshAuthAndBundle,
        signOutAndLock,
      }}
    >
      {children}
    </VaultSessionContext.Provider>
  );
}

export function useVaultSession(): VaultSessionContextValue {
  const ctx = useContext(VaultSessionContext);
  if (!ctx) {
    throw new Error("useVaultSession must be used within VaultSessionProvider");
  }
  return ctx;
}
