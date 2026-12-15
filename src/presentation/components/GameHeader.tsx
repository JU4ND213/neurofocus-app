import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SensoryProfile } from '../../domain/entities/GameTypes';

interface Props {
  title: string;
  level: number;
  streak: number;
  sensory: SensoryProfile;
  onBack: () => void;
  onToggleCalm: () => void;
  onCycleSpeed?: () => void;
}

export const GameHeader: React.FC<Props> = ({
  title,
  level,
  streak,
  sensory,
  onBack,
  onToggleCalm,
  onCycleSpeed,
}) => {
  return (
    <View style={styles.header}>
      <View style={styles.leftCol}>
        <Pressable style={styles.backBtn} onPress={onBack}>
          <Text style={styles.backText}>← Menú</Text>
        </Pressable>
        <View style={styles.titleWrap}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          <Text style={styles.subtitle}>
            Nivel {level} • Racha {streak}
          </Text>
        </View>
      </View>

      <View style={styles.controls}>
        <Pressable style={styles.pillBtn} onPress={onToggleCalm}>
          <Text style={styles.pillText}>
            {sensory.calmMode ? 'Calma' : 'Neón'}
          </Text>
        </Pressable>
        {onCycleSpeed && (
          <Pressable style={styles.pillBtn} onPress={onCycleSpeed}>
            <Text style={styles.pillText}>{sensory.speedScale}x</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    rowGap: 8,
    columnGap: 8,
  },
  leftCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 1,
    minWidth: 190,
  },
  titleWrap: {
    flexShrink: 1,
  },
  backBtn: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  backText: {
    color: '#38BDF8',
    fontSize: 13,
    fontWeight: '700',
  },
  title: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '800',
  },
  subtitle: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
  },
  controls: {
    flexDirection: 'row',
    gap: 6,
  },
  pillBtn: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#334155',
  },
  pillText: {
    color: '#E2E8F0',
    fontSize: 12,
    fontWeight: '600',
  },
});
