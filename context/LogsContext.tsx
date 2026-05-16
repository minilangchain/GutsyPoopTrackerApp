import { randomUUID } from 'expo-crypto';
import { useSQLiteContext } from 'expo-sqlite';
import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { deleteLog, fetchAllLogs, insertLog, updateLog } from '../lib/db';
import type { PoopLog, PoopLogInput } from '../lib/models';

type LogsContextValue = {
  logs: PoopLog[];
  loading: boolean;
  refresh: () => Promise<void>;
  addLog: (input: PoopLogInput) => Promise<void>;
  saveLog: (id: string, input: PoopLogInput) => Promise<void>;
  removeLog: (id: string) => Promise<void>;
};

const LogsContext = createContext<LogsContextValue | null>(null);

export function LogsProvider({ children }: { children: React.ReactNode }) {
  const db = useSQLiteContext();
  const [logs, setLogs] = useState<PoopLog[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const rows = await fetchAllLogs(db);
    setLogs(rows);
  }, [db]);

  const addLog = useCallback(
    async (input: PoopLogInput) => {
      await insertLog(db, randomUUID(), input);
      await refresh();
    },
    [db, refresh]
  );

  const saveLog = useCallback(
    async (id: string, input: PoopLogInput) => {
      await updateLog(db, id, input);
      await refresh();
    },
    [db, refresh]
  );

  const removeLog = useCallback(
    async (id: string) => {
      await deleteLog(db, id);
      await refresh();
    },
    [db, refresh]
  );

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      await refresh().catch(() => undefined);
      if (!cancelled) setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [refresh]);

  const value = useMemo(
    () => ({ logs, loading, refresh, addLog, saveLog, removeLog }),
    [logs, loading, refresh, addLog, saveLog, removeLog]
  );

  return <LogsContext.Provider value={value}>{children}</LogsContext.Provider>;
}

export function useLogs() {
  const ctx = useContext(LogsContext);
  if (!ctx) throw new Error('useLogs must be used inside LogsProvider');
  return ctx;
}
