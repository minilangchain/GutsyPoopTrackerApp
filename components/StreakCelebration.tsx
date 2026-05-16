import * as Haptics from 'expo-haptics';
import React, { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

const MILESTONE_COPY: Record<number, string> = {
  3: 'Three consistent days builds a clearer pattern.',
  7: 'A full week of tracking — nicely done.',
  14: 'Two weeks steady. Keep it up.',
  30: 'A month of signal. Huge win.',
};

type Props = {
  visible: boolean;
  milestone: number;
  streakLength: number;
  onDismiss: () => void;
};

export default function StreakCelebration({ visible, milestone, streakLength, onDismiss }: Props) {
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
  }, []);

  useEffect(() => {
    if (!visible) return;
    if (!reduceMotion) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    else Haptics.selectionAsync().catch(() => undefined);
  }, [visible, reduceMotion]);

  return (
    <Modal transparent visible={visible} animationType={reduceMotion ? 'fade' : 'slide'} statusBarTranslucent>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          {!reduceMotion && <Text style={styles.bigEmoji}>🎉</Text>}
          <Text style={styles.title}>{milestone}-day streak</Text>
          <Text style={styles.sub}>{MILESTONE_COPY[milestone] ?? 'Great rhythm.'}</Text>
          <Text style={styles.streakDetail}>Total consecutive days logged: {streakLength}</Text>
          <Pressable style={styles.button} onPress={onDismiss}>
            <Text style={styles.buttonLabel}>Nice</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.45)',
    padding: 28,
  },
  card: {
    backgroundColor: '#fffdf8',
    borderRadius: 20,
    padding: 28,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 6 },
  },
  bigEmoji: { fontSize: 48, textAlign: 'center', marginBottom: 12 },
  title: { fontSize: 26, fontWeight: '700', textAlign: 'center', marginBottom: 8, color: '#1c1c1e' },
  sub: {
    fontSize: 17,
    lineHeight: 24,
    textAlign: 'center',
    color: '#48484a',
    marginBottom: 12,
  },
  streakDetail: { fontSize: 15, textAlign: 'center', color: '#636366', marginBottom: 22 },
  button: {
    backgroundColor: '#3d6638',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  buttonLabel: { color: '#fff', fontSize: 17, fontWeight: '600' },
});
