import React, { useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LogSheet from '../components/LogSheet';
import { useLogs } from '../context/LogsContext';
import { formatFullDateTime } from '../lib/format';
import type { PoopLog, PoopLogInput } from '../lib/models';

export default function HistoryScreen({ onBack }: { onBack: () => void }) {
  const { logs, saveLog, removeLog } = useLogs();
  const [editing, setEditing] = useState<PoopLog | null>(null);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Pressable hitSlop={12} onPress={onBack}>
          <Text style={styles.back}>← Home</Text>
        </Pressable>
        <Text style={styles.title}>History</Text>
        <View style={{ width: 72 }} />
      </View>

      <FlatList
        data={logs}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listPad}
        ListEmptyComponent={
          <Text style={styles.empty}>Nothing logged yet. Tap Log on Home to add one.</Text>
        }
        renderItem={({ item }) => (
          <Pressable style={styles.row} onPress={() => setEditing(item)}>
            <View>
              <Text style={styles.rowDate}>{formatFullDateTime(item.occurredAt)}</Text>
              <Text style={styles.rowSub}>
                Bristol {item.bristol}
                {item.flare ? ' · rough day' : ''}
              </Text>
            </View>
            <Text style={styles.chev}>Edit</Text>
          </Pressable>
        )}
      />

      <LogSheet
        visible={editing !== null}
        onClose={() => setEditing(null)}
        existing={editing}
        onUpdate={(id, input: PoopLogInput) => saveLog(id, input)}
        onDelete={(id) => {
          Alert.alert('Delete log?', 'This cannot be undone.', [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Delete',
              style: 'destructive',
              onPress: () => {
                void removeLog(id);
                setEditing(null);
              },
            },
          ]);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f7f4ef' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  back: { color: '#3d6638', fontSize: 17, fontWeight: '600' },
  title: { fontSize: 17, fontWeight: '700', color: '#1c1c1e' },
  listPad: { paddingHorizontal: 20, paddingBottom: 40 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fffdf8',
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e8e6e2',
  },
  rowDate: { fontSize: 16, fontWeight: '600', color: '#1c1c1e' },
  rowSub: { fontSize: 14, color: '#636366', marginTop: 4 },
  chev: { color: '#3d6638', fontWeight: '600', fontSize: 15 },
  empty: { textAlign: 'center', marginTop: 48, paddingHorizontal: 32, fontSize: 16, color: '#8e8e93' },
});
