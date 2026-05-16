import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LogSheet from '../components/LogSheet';
import StreakCelebration from '../components/StreakCelebration';
import { useLogs } from '../context/LogsContext';
import { formatRelativeSince } from '../lib/format';
import type { PoopLog, PoopLogInput } from '../lib/models';
import {
  computeCurrentStreak,
  lastFlareLog,
  logsInRollingDays,
  shouldCelebrateMilestone,
} from '../lib/stats';

export default function HomeScreen({ onOpenHistory }: { onOpenHistory: () => void }) {
  const { logs, loading, addLog } = useLogs();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [celebration, setCelebration] = useState<{ milestone: number; streakLength: number } | null>(
    null
  );

  const last7Count = useMemo(() => logsInRollingDays(logs, 7).length, [logs]);
  const streak = useMemo(() => computeCurrentStreak(logs), [logs]);
  const lastLog = logs[0];
  const flareLog = useMemo(() => lastFlareLog(logs), [logs]);

  async function handleSaveNew(input: PoopLogInput) {
    const optimistic: PoopLog = { ...input, id: '__pending__' };
    const streakBefore = computeCurrentStreak(logs);
    const streakAfter = computeCurrentStreak([optimistic, ...logs]);
    const milestone = shouldCelebrateMilestone(streakBefore, streakAfter);
    await addLog(input);
    if (milestone) {
      setCelebration({ milestone, streakLength: streakAfter });
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.topRow}>
          <Text style={styles.appTitle}>Gutsy</Text>
          <Pressable onPress={onOpenHistory} hitSlop={12}>
            <Text style={styles.historyLink}>History</Text>
          </Pressable>
        </View>

        {loading ? (
          <ActivityIndicator style={{ marginTop: 40 }} />
        ) : (
          <View style={styles.hero}>
            <Text style={styles.heroLabel}>This week</Text>
            <Text style={styles.heroBig}>{last7Count}</Text>
            <Text style={styles.heroSub}>movements in the last 7 days</Text>
            <View style={styles.heroRow}>
              <View style={styles.heroStat}>
                <Text style={styles.statLabel}>Streak</Text>
                <Text style={styles.statValue}>{streak} days</Text>
              </View>
              <View style={styles.heroStat}>
                <Text style={styles.statLabel}>Last log</Text>
                <Text style={styles.statValue}>
                  {lastLog ? formatRelativeSince(lastLog.occurredAt) : '—'}
                </Text>
              </View>
            </View>
            {flareLog ? (
              <Text style={styles.flareLine}>
                Last rough day marked: {formatRelativeSince(flareLog.occurredAt)}
              </Text>
            ) : (
              <Text style={styles.flareLineMuted}>No rough days marked yet</Text>
            )}
          </View>
        )}

        <Pressable style={styles.primaryCta} onPress={() => setSheetOpen(true)}>
          <Text style={styles.primaryCtaText}>Log movement</Text>
        </Pressable>

        <Text style={styles.footerHint}>Saved only on this device.</Text>
      </ScrollView>

      <LogSheet visible={sheetOpen} onClose={() => setSheetOpen(false)} onSaveNew={handleSaveNew} />

      <StreakCelebration
        visible={celebration !== null}
        milestone={celebration?.milestone ?? 0}
        streakLength={celebration?.streakLength ?? 0}
        onDismiss={() => setCelebration(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f7f4ef' },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 48,
    paddingTop: 8,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  appTitle: { fontSize: 28, fontWeight: '800', color: '#1c1c1e', letterSpacing: -0.5 },
  historyLink: { color: '#3d6638', fontSize: 17, fontWeight: '600' },
  hero: {
    backgroundColor: '#fffdf8',
    borderRadius: 20,
    padding: 24,
    marginBottom: 28,
    borderWidth: 1,
    borderColor: '#e8e6e2',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  heroLabel: { fontSize: 13, color: '#8e8e93', fontWeight: '600', textTransform: 'uppercase' },
  heroBig: { fontSize: 56, fontWeight: '700', color: '#2c4a29', marginVertical: 4 },
  heroSub: { fontSize: 16, color: '#636366' },
  heroRow: { flexDirection: 'row', marginTop: 22, gap: 20 },
  heroStat: { flex: 1 },
  statLabel: { fontSize: 13, color: '#8e8e93', marginBottom: 4 },
  statValue: { fontSize: 18, fontWeight: '700', color: '#1c1c1e' },
  flareLine: { marginTop: 18, fontSize: 14, color: '#48484a' },
  flareLineMuted: { marginTop: 18, fontSize: 14, color: '#aeaeb2', fontStyle: 'italic' },
  primaryCta: {
    backgroundColor: '#3d6638',
    borderRadius: 16,
    paddingVertical: 20,
    alignItems: 'center',
  },
  primaryCtaText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  footerHint: {
    marginTop: 28,
    textAlign: 'center',
    fontSize: 13,
    color: '#aeaeb2',
  },
});
