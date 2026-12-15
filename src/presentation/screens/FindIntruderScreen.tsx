import React, { useEffect, useRef, useState } from 'react';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  FREE_MAX_LEVEL,
  IntruderRound,
  UserState,
} from '../../domain/entities/GameTypes';
import { AttentionGamesEngine } from '../../domain/services/AttentionGamesEngine';
import { RecordGameResultUseCase } from '../../application/use-cases/RecordGameResultUseCase';
import { GameHeader } from '../components/GameHeader';

interface Props {
  userState: UserState;
  recordResultUseCase: RecordGameResultUseCase;
  onUpdateState: (state: UserState) => void;
  onToggleCalm: () => void;
  onOpenPaywall: () => void;
  onBack: () => void;
}

export const FindIntruderScreen: React.FC<Props> = ({
  userState,
  recordResultUseCase,
  onUpdateState,
  onToggleCalm,
  onOpenPaywall,
  onBack,
}) => {
  const prog = userState.progressByGame.find_intruder;
  const [round, setRound] = useState<IntruderRound | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [wasCorrect, setWasCorrect] = useState<boolean | null>(null);
  const prevCatRef = useRef<string | null>(null);

  const loadRound = () => {
    if (prog.level > FREE_MAX_LEVEL && userState.plan === 'free') {
      onOpenPaywall();
      return;
    }
    const next = AttentionGamesEngine.createIntruderRound(prog.level, prevCatRef.current);
    prevCatRef.current = next.categoryName;
    setRound(next);
    setSelectedId(null);
    setWasCorrect(null);
  };

  useEffect(() => {
    if (!round) loadRound();
  }, []);

  const handleSelect = async (itemId: string) => {
    if (!round || selectedId !== null) return;
    const isCorrect = itemId === round.intruderId;
    setSelectedId(itemId);
    setWasCorrect(isCorrect);

    const updated = await recordResultUseCase.execute({
      gameId: 'find_intruder',
      isCorrect,
      currentState: userState,
    });
    onUpdateState(updated);
  };

  const intruderItem = round?.items.find((i) => i.id === round.intruderId);

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.container}>
          <GameHeader
            title="Encuentra el Intruso"
            level={prog.level}
            streak={prog.streak}
            sensory={userState.sensory}
            onBack={onBack}
            onToggleCalm={onToggleCalm}
          />

          <Text style={styles.hint}>
            {selectedId === null
              ? '¿Cuál de estos dibujos NO pertenece al mismo grupo?'
              : wasCorrect
              ? '¡Genial! ' +
                intruderItem?.label +
                ' es el intruso. Los demás son ' +
                round?.categoryName +
                '.'
              : '¡Buen intento! El intruso era ' +
                intruderItem?.emoji +
                ' ' +
                intruderItem?.label +
                ' (los demás son ' +
                round?.categoryName +
                ').'}
          </Text>

          {round && (
            <View style={styles.grid}>
              {round.items.map((item) => {
                const isIntruder = item.id === round.intruderId;
                const isPicked = item.id === selectedId;
                let borderColor = '#334155';
                let bg = '#111827';

                if (selectedId !== null) {
                  if (isIntruder) {
                    borderColor = '#34D399';
                    bg = 'rgba(52, 211, 153, 0.14)';
                  } else if (isPicked) {
                    borderColor = '#F59E0B';
                    bg = 'rgba(245, 158, 11, 0.14)';
                  }
                }

                return (
                  <Pressable
                    key={item.id}
                    disabled={selectedId !== null}
                    onPress={() => handleSelect(item.id)}
                    style={[styles.card, { borderColor, backgroundColor: bg }]}
                  >
                    <Text style={styles.emoji}>{item.emoji}</Text>
                    <Text style={styles.label}>{item.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          )}

          {selectedId !== null && (
            <Pressable style={styles.primaryBtn} onPress={loadRound}>
              <Text style={styles.primaryText}>
                {wasCorrect ? 'Siguiente Nivel (' + prog.level + ')' : 'Otra Ronda'}
              </Text>
            </Pressable>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0B1020' },
  scrollContent: { alignItems: 'center', padding: 16 },
  container: { width: '100%', maxWidth: 480, gap: 16 },
  hint: {
    color: '#CBD5E1',
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
    minHeight: 44,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  card: {
    width: '48%',
    borderRadius: 20,
    borderWidth: 2,
    paddingVertical: 24,
    alignItems: 'center',
    gap: 8,
  },
  emoji: { fontSize: 44 },
  label: { color: '#F8FAFC', fontSize: 15, fontWeight: '700' },
  primaryBtn: {
    backgroundColor: '#34D399',
    paddingVertical: 15,
    borderRadius: 16,
    alignItems: 'center',
  },
  primaryText: { color: '#0B1020', fontSize: 16, fontWeight: '800' },
});
