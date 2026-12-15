import React, { useEffect, useRef, useState } from 'react';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  FREE_MAX_LEVEL,
  GestureItem,
  UserState,
} from '../../domain/entities/GameTypes';
import { AttentionGamesEngine } from '../../domain/services/AttentionGamesEngine';
import { RecordGameResultUseCase } from '../../application/use-cases/RecordGameResultUseCase';
import { GameHeader } from '../components/GameHeader';

type SeqPhase = 'idle' | 'showing' | 'repeating' | 'feedback';

interface Props {
  userState: UserState;
  recordResultUseCase: RecordGameResultUseCase;
  onUpdateState: (state: UserState) => void;
  onToggleCalm: () => void;
  onCycleSpeed: () => void;
  onOpenPaywall: () => void;
  onBack: () => void;
}

export const GestureSequenceScreen: React.FC<Props> = ({
  userState,
  recordResultUseCase,
  onUpdateState,
  onToggleCalm,
  onCycleSpeed,
  onOpenPaywall,
  onBack,
}) => {
  const prog = userState.progressByGame.gesture_sequence;
  const [phase, setPhase] = useState<SeqPhase>('idle');
  const [available, setAvailable] = useState<GestureItem[]>([]);
  const [sequence, setSequence] = useState<GestureItem[]>([]);
  const [activeShowIndex, setActiveShowIndex] = useState<number>(-1);
  const [userInput, setUserInput] = useState<GestureItem[]>([]);
  const [wasCorrect, setWasCorrect] = useState<boolean | null>(null);
  const timersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);

  const clearTimers = () => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  };

  useEffect(() => clearTimers, []);

  const playSequence = (seq: GestureItem[]) => {
    clearTimers();
    setPhase('showing');
    setUserInput([]);
    setActiveShowIndex(-1);

    const stepMs = Math.round(1250 / userState.sensory.speedScale);

    seq.forEach((_, idx) => {
      const t = setTimeout(() => {
        setActiveShowIndex(idx);
      }, 450 + idx * stepMs);
      timersRef.current.push(t);
    });

    const endTimer = setTimeout(() => {
      setActiveShowIndex(-1);
      setPhase('repeating');
    }, 450 + seq.length * stepMs);
    timersRef.current.push(endTimer);
  };

  const startRound = () => {
    if (prog.level > FREE_MAX_LEVEL && userState.plan === 'free') {
      onOpenPaywall();
      return;
    }
    const { availableGestures, sequence: nextSeq } =
      AttentionGamesEngine.createGestureSequence(prog.level);
    setAvailable(availableGestures);
    setSequence(nextSeq);
    setWasCorrect(null);
    playSequence(nextSeq);
  };

  const handleTapGesture = async (gesture: GestureItem) => {
    if (phase !== 'repeating') return;
    const nextInput = [...userInput, gesture];
    const currentIndex = nextInput.length - 1;
    setUserInput(nextInput);

    if (sequence[currentIndex].id !== gesture.id) {
      setWasCorrect(false);
      setPhase('feedback');
      const updated = await recordResultUseCase.execute({
        gameId: 'gesture_sequence',
        isCorrect: false,
        currentState: userState,
      });
      onUpdateState(updated);
      return;
    }

    if (nextInput.length === sequence.length) {
      setWasCorrect(true);
      setPhase('feedback');
      const updated = await recordResultUseCase.execute({
        gameId: 'gesture_sequence',
        isCorrect: true,
        currentState: userState,
      });
      onUpdateState(updated);
    }
  };

  const activeGesture = activeShowIndex >= 0 ? sequence[activeShowIndex] : null;

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.container}>
          <GameHeader
            title="Secuencia de Gestos"
            level={prog.level}
            streak={prog.streak}
            sensory={userState.sensory}
            onBack={onBack}
            onToggleCalm={onToggleCalm}
            onCycleSpeed={onCycleSpeed}
          />

          <Text style={styles.hint}>
            {phase === 'idle'
              ? 'Mira la secuencia de gestos y luego repítela en el mismo orden'
              : phase === 'showing'
              ? 'Observa atento (' +
                Math.max(1, activeShowIndex + 1) +
                ' de ' +
                sequence.length +
                ')'
              : phase === 'repeating'
              ? '¡Tu turno! Toca los gestos en orden (' +
                userInput.length +
                '/' +
                sequence.length +
                ')'
              : wasCorrect
              ? '¡Secuencia perfecta! Excelente memoria operativa.'
              : '¡Buen esfuerzo! Vamos a intentarlo con calma otra vez.'}
          </Text>

          {/* Escenario de demostración */}
          <View style={styles.stageBox}>
            {phase === 'showing' && activeGesture ? (
              <View style={styles.bigGesture}>
                <Text style={styles.bigEmoji}>{activeGesture.emoji}</Text>
                <Text style={styles.bigLabel}>{activeGesture.label}</Text>
              </View>
            ) : phase === 'repeating' || phase === 'feedback' ? (
              <View style={styles.sequencePreview}>
                <Text style={styles.seqSub}>
                  {phase === 'feedback' ? 'Secuencia correcta:' : 'Tus gestos:'}
                </Text>
                <View style={styles.seqChips}>
                  {(phase === 'feedback' ? sequence : userInput).map((g, idx) => (
                    <View key={g.id + '-' + idx} style={styles.seqChip}>
                      <Text style={styles.seqChipEmoji}>{g.emoji}</Text>
                    </View>
                  ))}
                  {phase === 'repeating' && userInput.length === 0 && (
                    <Text style={styles.placeholderText}>Toca el primer gesto abajo 👇</Text>
                  )}
                </View>
              </View>
            ) : (
              <Text style={styles.bigEmoji}>👏 🙋 🔄</Text>
            )}
          </View>

          {/* Botones de gestos */}
          {available.length > 0 && (
            <View style={styles.buttonsGrid}>
              {available.map((g) => {
                const bg = userState.sensory.calmMode ? g.calmColor : g.color;
                return (
                  <Pressable
                    key={g.id}
                    disabled={phase !== 'repeating'}
                    onPress={() => handleTapGesture(g)}
                    style={({ pressed }) => [
                      styles.gestureBtn,
                      {
                        borderColor: bg,
                        opacity: phase !== 'repeating' ? 0.5 : pressed ? 0.78 : 1,
                      },
                    ]}
                  >
                    <Text style={styles.btnEmoji}>{g.emoji}</Text>
                    <Text style={styles.btnLabel}>{g.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          )}

          {(phase === 'idle' || phase === 'feedback') && (
            <Pressable style={styles.primaryBtn} onPress={startRound}>
              <Text style={styles.primaryText}>
                {phase === 'idle'
                  ? 'Ver Secuencia'
                  : wasCorrect
                  ? 'Siguiente Nivel (' + prog.level + ')'
                  : 'Reintentar Secuencia'}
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
  stageBox: {
    backgroundColor: '#111827',
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#334155',
    minHeight: 170,
    padding: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bigGesture: { alignItems: 'center', gap: 6 },
  bigEmoji: { fontSize: 56 },
  bigLabel: { color: '#F8FAFC', fontSize: 20, fontWeight: '800' },
  sequencePreview: { alignItems: 'center', gap: 10 },
  seqSub: { color: '#94A3B8', fontSize: 13, fontWeight: '700' },
  seqChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  seqChip: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  seqChipEmoji: { fontSize: 26 },
  placeholderText: { color: '#64748B', fontSize: 14, fontWeight: '600' },
  buttonsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  gestureBtn: {
    width: '48%',
    backgroundColor: '#111827',
    borderRadius: 18,
    borderWidth: 2,
    paddingVertical: 16,
    alignItems: 'center',
    gap: 4,
  },
  btnEmoji: { fontSize: 34 },
  btnLabel: { color: '#F8FAFC', fontSize: 14, fontWeight: '700' },
  primaryBtn: {
    backgroundColor: '#FBBF24',
    paddingVertical: 15,
    borderRadius: 16,
    alignItems: 'center',
  },
  primaryText: { color: '#0B1020', fontSize: 16, fontWeight: '800' },
});
