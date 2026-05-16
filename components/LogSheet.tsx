import DateTimePicker, {
  DateTimePickerAndroid,
} from '@react-native-community/datetimepicker';
import * as Haptics from 'expo-haptics';
import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { formatFullDateTime } from '../lib/format';
import type { PoopLog, PoopLogInput } from '../lib/models';

const BRISTOL_HINTS = [
  '1 — Separate hard lumps',
  '2 — Lumpy sausage',
  '3 — Cracked sausage',
  '4 — Smooth snake',
  '5 — Soft blobs',
  '6 — Fluffy mush',
  '7 — Liquid',
] as const;

type Props = {
  visible: boolean;
  onClose: () => void;
  onSaveNew?: (input: PoopLogInput) => void;
  onUpdate?: (id: string, input: PoopLogInput) => void;
  onDelete?: (id: string) => void;
  existing?: PoopLog | null;
};

export default function LogSheet({ visible, onClose, onSaveNew, onUpdate, onDelete, existing }: Props) {
  const [occurredAt, setOccurredAt] = useState(() => new Date());
  const [adjustingTime, setAdjustingTime] = useState(false);
  const [bristol, setBristol] = useState<1 | 2 | 3 | 4 | 5 | 6 | 7>(4);
  const [urgency, setUrgency] = useState<number | null>(null);
  const [blood, setBlood] = useState(false);
  const [mucus, setMucus] = useState(false);
  const [flare, setFlare] = useState(false);
  const [notes, setNotes] = useState('');
  const [extrasOpen, setExtrasOpen] = useState(false);
  useEffect(() => {
    if (!visible) {
      setAdjustingTime(false);
      setExtrasOpen(false);
      return;
    }
    if (existing) {
      setOccurredAt(new Date(existing.occurredAt));
      setBristol(existing.bristol);
      setUrgency(existing.urgency);
      setBlood(existing.blood);
      setMucus(existing.mucus);
      setFlare(existing.flare);
      setNotes(existing.notes ?? '');
    } else {
      setOccurredAt(new Date());
      setBristol(4);
      setUrgency(null);
      setBlood(false);
      setMucus(false);
      setFlare(false);
      setNotes('');
    }
    setAdjustingTime(false);
  }, [visible, existing]);

  function buildPayload(): PoopLogInput {
    return {
      occurredAt: occurredAt.getTime(),
      bristol,
      urgency,
      blood,
      mucus,
      flare,
      notes: notes.trim() === '' ? null : notes.trim(),
    };
  }

  function handlePrimarySave() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
    const payload = buildPayload();
    if (existing) onUpdate?.(existing.id, payload);
    else onSaveNew?.(payload);
    onClose();
  }

  function handleDeletePress() {
    if (!existing || !onDelete) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => undefined);
    onDelete(existing.id);
  }

  function openAndroidDatetimePicker(from: Date) {
    DateTimePickerAndroid.open({
      value: from,
      mode: 'date',
      onChange: (event, pickedDate) => {
        if (event.type !== 'set' || !pickedDate) return;
        const withDate = new Date(from.getTime());
        withDate.setFullYear(pickedDate.getFullYear(), pickedDate.getMonth(), pickedDate.getDate());
        DateTimePickerAndroid.open({
          value: withDate,
          mode: 'time',
          is24Hour: false,
          onChange: (e2, pickedTime) => {
            if (e2.type !== 'set' || !pickedTime) return;
            const next = new Date(withDate.getTime());
            next.setHours(pickedTime.getHours(), pickedTime.getMinutes(), 0, 0);
            setOccurredAt(next);
          },
        });
      },
    });
  }

  function toggleAdjustTime() {
    if (Platform.OS === 'android') {
      openAndroidDatetimePicker(occurredAt);
      return;
    }
    setAdjustingTime(!adjustingTime);
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboard}
          keyboardVerticalOffset={56}
        >
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scrollInner}>
            <View style={styles.headerRow}>
              <Pressable hitSlop={12} onPress={onClose}>
                <Text style={styles.headerCancel}>Cancel</Text>
              </Pressable>
              <Text style={styles.headerTitle}>{existing ? 'Edit log' : 'Log movement'}</Text>
              <Pressable hitSlop={12} onPress={handlePrimarySave}>
                <Text style={styles.headerSave}>Save</Text>
              </Pressable>
            </View>

            <Text style={styles.sectionLabel}>When</Text>
            <Text style={styles.whenReadable}>{formatFullDateTime(occurredAt.getTime())}</Text>
            <Pressable style={styles.secondaryBtn} onPress={toggleAdjustTime}>
              <Text style={styles.secondaryBtnText}>
                {Platform.OS === 'ios' && adjustingTime ? 'Hide date & time' : 'Adjust date & time'}
              </Text>
            </Pressable>

            {Platform.OS === 'ios' && adjustingTime ? (
              <DateTimePicker
                themeVariant="light"
                value={occurredAt}
                mode="datetime"
                display="spinner"
                onChange={(_, picked) => {
                  if (picked) setOccurredAt(picked);
                }}
              />
            ) : null}

            <Text style={[styles.sectionLabel, { marginTop: 22 }]}>Type (Bristol)</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bristolScroller}>
              {([1, 2, 3, 4, 5, 6, 7] as const).map((n) => (
                <Pressable
                  key={n}
                  onPress={() => {
                    setBristol(n);
                    Haptics.selectionAsync().catch(() => undefined);
                  }}
                  style={[styles.bChip, n === bristol && styles.bChipOn]}
                >
                  <Text style={[styles.bChipNum, n === bristol && styles.bChipNumOn]}>{n}</Text>
                </Pressable>
              ))}
            </ScrollView>
            <Text style={styles.bHint}>{BRISTOL_HINTS[bristol - 1]}</Text>

            <Pressable style={[styles.secondaryBtn, { marginTop: 16 }]} onPress={() => setExtrasOpen(!extrasOpen)}>
              <Text style={styles.secondaryBtnText}>{extrasOpen ? 'Fewer details' : 'More details'}</Text>
            </Pressable>

            {extrasOpen ? (
              <View style={styles.extras}>
                <Text style={styles.miniLabel}>Urgency</Text>
                <View style={styles.rowBtns}>
                  <Pressable
                    style={[styles.pill, urgency === null && styles.pillOn]}
                    onPress={() => setUrgency(null)}
                  >
                    <Text style={[styles.pillTxt, urgency === null && styles.pillTxtOn]}>Skip</Text>
                  </Pressable>
                  <Pressable style={[styles.pill, urgency === 0 && styles.pillOn]} onPress={() => setUrgency(0)}>
                    <Text style={[styles.pillTxt, urgency === 0 && styles.pillTxtOn]}>Mild</Text>
                  </Pressable>
                  <Pressable style={[styles.pill, urgency === 1 && styles.pillOn]} onPress={() => setUrgency(1)}>
                    <Text style={[styles.pillTxt, urgency === 1 && styles.pillTxtOn]}>Med</Text>
                  </Pressable>
                  <Pressable style={[styles.pill, urgency === 2 && styles.pillOn]} onPress={() => setUrgency(2)}>
                    <Text style={[styles.pillTxt, urgency === 2 && styles.pillTxtOn]}>High</Text>
                  </Pressable>
                </View>
                <View style={styles.switchRow}>
                  <Text>Blood noticeable</Text>
                  <Switch value={blood} onValueChange={setBlood} accessibilityLabel="Blood noticeable" />
                </View>
                <View style={styles.switchRow}>
                  <Text>Mucus</Text>
                  <Switch value={mucus} onValueChange={setMucus} accessibilityLabel="Mucus present" />
                </View>
                <View style={styles.switchRow}>
                  <Text>Mark as rough/flare day</Text>
                  <Switch value={flare} onValueChange={setFlare} accessibilityLabel="Rough or flare day" />
                </View>
                <Text style={styles.miniLabel}>Notes</Text>
                <TextInput
                  value={notes}
                  onChangeText={setNotes}
                  placeholder="Anything you want future-you to remember"
                  multiline
                  style={styles.notesInput}
                  maxLength={2000}
                  scrollEnabled={false}
                />
              </View>
            ) : null}

            {existing && onDelete ? (
              <Pressable style={styles.deleteBtn} onPress={handleDeletePress}>
                <Text style={styles.deleteTxt}>Delete this log</Text>
              </Pressable>
            ) : null}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fffdf8' },
  keyboard: { flex: 1 },
  scrollInner: { padding: 20, paddingBottom: 40 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  headerCancel: { color: '#007aff', fontSize: 17 },
  headerTitle: { fontSize: 17, fontWeight: '600', color: '#1c1c1e' },
  headerSave: { color: '#007aff', fontSize: 17, fontWeight: '600' },
  sectionLabel: { fontSize: 13, fontWeight: '600', color: '#8e8e93', textTransform: 'uppercase', letterSpacing: 0.6 },
  whenReadable: { fontSize: 20, fontWeight: '600', color: '#1c1c1e', marginTop: 6 },
  secondaryBtn: {
    marginTop: 8,
    alignSelf: 'flex-start',
    paddingVertical: 10,
    paddingHorizontal: 4,
  },
  secondaryBtnText: { color: '#3d6638', fontSize: 16, fontWeight: '600' },
  bristolScroller: { marginTop: 10, flexGrow: 0 },
  bChip: {
    width: 48,
    height: 52,
    borderRadius: 12,
    marginRight: 8,
    backgroundColor: '#f2f2f7',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  bChipOn: { borderColor: '#3d6638', backgroundColor: '#eaf3e8' },
  bChipNum: { fontSize: 18, fontWeight: '600', color: '#48484a' },
  bChipNumOn: { color: '#2c4a29' },
  bHint: { marginTop: 10, fontSize: 14, color: '#636366' },
  extras: { marginTop: 8 },
  miniLabel: { fontSize: 13, color: '#8e8e93', marginTop: 14, marginBottom: 8 },
  rowBtns: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#f2f2f7',
  },
  pillOn: { backgroundColor: '#eaf3e8', borderWidth: 1, borderColor: '#3d6638' },
  pillTxt: { color: '#636366', fontSize: 15 },
  pillTxtOn: { color: '#2c4a29', fontWeight: '600' },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingVertical: 4,
  },
  notesInput: {
    minHeight: 88,
    borderRadius: 12,
    padding: 14,
    backgroundColor: '#f2f2f7',
    fontSize: 16,
    textAlignVertical: 'top',
    color: '#1c1c1e',
  },
  deleteBtn: { marginTop: 36, alignItems: 'center', paddingVertical: 12 },
  deleteTxt: { color: '#c53d3d', fontSize: 16, fontWeight: '600' },
});
