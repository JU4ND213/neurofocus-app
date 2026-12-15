import React, { useEffect, useRef, useState } from 'react';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  FREE_MAX_LEVEL,
  MissingObjectRound,
  UserState,
} from '../../domain/entities/GameTypes';
import { AttentionGamesEngine } from '../../domain/services/AttentionGamesEngine';
import { RecordGameResultUseCase } from '../../application/use-cases/RecordGameResultUseCase';
import { GameHeader } from '../components/GameHeader';

type StagePhase = 'idle' | 'preview' | 'hiding' | 'choosing' | 'feedback';

interface Props {
  userState: UserState;
  recordResultUseCase: RecordGameResultUseCase;
  onUpdateState: (state: UserState) => void;
  onToggleCalm: () => void;
  onCycleSpeed: () => void;
  onOpenPaywall: () => void;
  onBack: () => void;
}

export const MissingObjectScreen: React.FC<Props> = ({
  userState,
  recordResultUseCase,
  onUpdateState,
  onToggleCalm,
  onCycleSpeed,
  onOpenPaywall,
  onBack,
}) => {
  const prog = userState.progressByGame.missing_object;
  const [phase, setPhase] = useState<StagePhase>('idle');
  const [round, setRound] = useState<MissingObjectRound | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [wasCorrect, setWasCorrect] = useState<boolean | null>(null);
  const previousMissingRef = useRef<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = () => {
    if (timerRef.current !== null) clearTimeout(timerRef.current);
  };

  useEffect(() => clearTimer, []);

  const startRound = () => {
    if (prog.level > FREE_MAX_LEVEL && userState.plan === 'free') {
      onOpenPaywall();
      return;
    }

    clearTimer();
    const nextRound = AttentionGamesEngine.createMissingObjectRound(
      prog.level,
      userState.sensory.speedScale,
      previousMissingRef.current
    );
    previousMissingRef.current = nextRound.missingItem.id;
    setRound(nextRound);
    setSelectedId(null);
    setWasCorrect(null);
    setPhase('preview');

    timerRef.current = setTimeout(() => {
      setPhase('hiding');
      timerRef.current = setTimeout(() => {
        setPhase('choosing');
      }, 1500);
    }, nextRound.previewMs);
  };

  const handleChoose = async (itemId: string) => {
    if (phase !== 'choosing' || !round) return;
    const isCorrect = itemId === round.missingItem.id;
    setSelectedId(itemId);
    setWasCorrect(isCorrect);
    setPhase('feedback');

    const updated = await recordResultUseCase.execute({
      gameId: 'missing_object',
      isCorrect,
      currentState: userState,
    });
    onUpdateState(updated);
  };

  const visibleTableItems =
    phase === 'preview' ? round?.allItems ?? [] : round?.remainingItems ?? [];

  const hintText =
    phase === 'idle'
      ? 'Observa bien todos los objetos en la mesa'
      : phase === 'preview'
      ? '¡Memoriza los objetos! En unos segundos uno desaparecerá...'
      : phase === 'hiding'
      ? '🙈 Cierra los ojos... estamos quitando un objeto'
      : phase === 'choosing'
      ? '¿Qué objeto desapareció de la mesa?'
      : wasCorrect
      ? '¡Excelente ojo! Faltaba: ' + round?.missingItem.emoji + ' ' + round?.missingItem.label
      : '¡Casi! El que faltaba era: ' + round?.missingItem.emoji + ' ' + round?.missingItem.label;

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.container}>
          <GameHeader
            title="¿Qué Objeto Falta?"
            level={prog.level}
            streak={prog.streak}
            sensory={userState.sensory}
            onBack={onBack}
            onToggleCalm={onToggleCalm}
            onCycleSpeed={onCycleSpeed}
          />

          <Text style={styles.hint}>{hintText}</Text>

          {/* Mesa de objetos */}
          <View style={styles.tableBox}>
            {phase === 'idle' ? (
              <Text style={styles.idleEmoji}>🧠✨</Text>
            ) : phase === 'hiding' ? (
              <View style={styles.hidingWrap}>
                <Text style={styles.hidingEmoji}>🙈</Text>
                <Text style={styles.hidingLabel}>Tapando la mesa...</Text>
              </View>
            ) : (
              <View style={styles.itemsGrid}>
                {visibleTableItems.map((item) => (
                  <View key={item.id} style={styles.tableTile}>
                    <Text style={styles.tileEmoji}>{item.emoji}</Text>
                    <Text style={styles.tileLabel}>{item.label}</Text>
                  </View>
                ))}
                {(phase === 'choosing' || phase === 'feedback') && (
                  <View style={[styles.tableTile, styles.missingSlot]}>
                    <Text style={styles.tileEmoji}>
                      {phase === 'feedback' ? round?.missingItem.emoji : '❓'}
                    </Text>
                    <Text style={styles.tileLabel}>
                      {phase === 'feedback' ? round?.missingItem.label : '¿Cuál falta?'}
                    </Text>
                  </View>
                )}
              </View>
            )}
          </View>

          {/* Opciones de respuesta */}
          {(phase === 'choosing' || phase === 'feedback') && round && (
            <View style={styles.optionsWrap}>
              <Text style={styles.sectionLabel}>Elige el objeto que desapareció:</Text>
              <View style={styles.optionsGrid}>
                {round.options.map((opt) => {
                  const isMissing = opt.id === round.missingItem.id;
                  const isPicked = opt.id === selectedId;
                  let borderColor = '#334155';
                  if (phase === 'feedback') {
                    if (isMissing) borderColor = '#34D399';
                    else if (isPicked) borderColor = '#F59E0B';
                  }

                  return (
                    <Pressable
                      key={opt.id}
                      disabled={phase !== 'choosing'}
                      onPress={() => handleChoose(opt.id)}
                      style={[styles.optionBtn, { borderColor }]}
                    >
                      <Text style={styles.optionEmoji}>{opt.emoji}</Text>
                      <Text style={styles.optionLabel}>{opt.label}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}

          {(phase === 'idle' || phase === 'feedback') && (
            <Pressable style={styles.primaryBtn} onPress={startRound}>
              <Text style={styles.primaryText}>
                {phase === 'idle'
                  ? 'Empezar Ronda'
                  : wasCorrect
                  ? 'Siguiente Nivel (' + prog.level + ')'
                  : 'Intentar de nuevo'}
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
  container: { width: '100%', maxWidth: 480, gap: 14 },
  hint: {
    color: '#CBD5E1',
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
    minHeight: 40,
  },
  tableBox: {
    backgroundColor: '#111827',
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#334155',
    padding: 18,
    minHeight: 220,
    alignItems: 'center',
    justifyContent: 'center',
  },
  idleEmoji: { fontSize: 54 },
  hidingWrap: { alignItems: 'center', gap: 8 },
  hidingEmoji: { fontSize: 58 },
  hidingLabel: { color: '#38BDF8', fontSize: 16, fontWeight: '700' },
  itemsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
  },
  tableTile: {
    width: 86,
    paddingVertical: 12,
    borderRadius: 16,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    gap: 4,
  },
  missingSlot: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#38BDF8',
    backgroundColor: 'rgba(56, 189, 248, 0.08)',
  },
  tileEmoji: { fontSize: 32 },
  tileLabel: { color: '#E2E8F0', fontSize: 11, fontWeight: '700' },
  optionsWrap: { gap: 10 },
  sectionLabel: { color: '#94A3B8', fontSize: 13, fontWeight: '700', textAlign: 'center' },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  optionBtn: {
    width: '48%',
    backgroundColor: '#111827',
    borderRadius: 16,
    borderWidth: 2,
    paddingVertical: 14,
    alignItems: 'center',
    gap: 4,
  },
  optionEmoji: { fontSize: 34 },
  optionLabel: { color: '#F8FAFC', fontSize: 14, fontWeight: '700' },
  primaryBtn: {
    backgroundColor: '#38BDF8',
    paddingVertical: 15,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 6,
  },
  primaryText: { color: '#0B1020', fontSize: 16, fontWeight: '800' },
});
