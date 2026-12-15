import React, { useEffect, useRef, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import {
  FREE_MAX_LEVEL,
  MemoryCardEntity,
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

export const MemoryMatchScreen: React.FC<Props> = ({
  userState,
  recordResultUseCase,
  onUpdateState,
  onToggleCalm,
  onOpenPaywall,
  onBack,
}) => {
  const { width: screenW } = useWindowDimensions();
  const prog = userState.progressByGame.memory_match;
  const [cards, setCards] = useState<MemoryCardEntity[]>([]);
  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [isLocked, setIsLocked] = useState(false);
  const [moves, setMoves] = useState(0);
  const [completed, setCompleted] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = () => {
    if (timerRef.current !== null) clearTimeout(timerRef.current);
  };

  const startBoard = (targetLevel: number) => {
    if (targetLevel > FREE_MAX_LEVEL && userState.plan === 'free') {
      onOpenPaywall();
      return;
    }
    clearTimer();
    setCards(AttentionGamesEngine.createMemoryDeck(targetLevel));
    setFlippedUids([]);
    setIsLocked(false);
    setMoves(0);
    setCompleted(false);
  };

  useEffect(() => {
    startBoard(prog.level);
    return clearTimer;
  }, []);

  const handleFlip = async (uid: string) => {
    if (isLocked || completed) return;
    const target = cards.find((c) => c.uid === uid);
    if (!target || target.isFlipped || target.isMatched) return;

    const updatedCards = cards.map((c) =>
      c.uid === uid ? { ...c, isFlipped: true } : c
    );
    const nextFlipped = [...flippedUids, uid];
    setCards(updatedCards);
    setFlippedUids(nextFlipped);

    if (nextFlipped.length < 2) return;

    setMoves((m) => m + 1);
    const first = updatedCards.find((c) => c.uid === nextFlipped[0])!;
    const second = updatedCards.find((c) => c.uid === nextFlipped[1])!;

    if (first.pairId === second.pairId) {
      const matchedDeck = updatedCards.map((c) =>
        c.pairId === first.pairId ? { ...c, isMatched: true } : c
      );
      setCards(matchedDeck);
      setFlippedUids([]);

      if (matchedDeck.every((c) => c.isMatched)) {
        setCompleted(true);
        const updatedState = await recordResultUseCase.execute({
          gameId: 'memory_match',
          isCorrect: true,
          currentState: userState,
        });
        onUpdateState(updatedState);
      }
    } else {
      setIsLocked(true);
      timerRef.current = setTimeout(() => {
        setCards((prev) =>
          prev.map((c) =>
            nextFlipped.includes(c.uid) ? { ...c, isFlipped: false } : c
          )
        );
        setFlippedUids([]);
        setIsLocked(false);
      }, 800);
    }
  };

  const containerW = Math.min(screenW - 32, 480);
  const columns = cards.length <= 6 ? 3 : 4;
  const gap = screenW < 380 ? 8 : 10;
  const cardWidth = Math.floor((containerW - gap * (columns - 1)) / columns);
  const emojiSize = screenW < 380 && columns === 4 ? 26 : 32;

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={[styles.container, { maxWidth: 480 }]}>
          <GameHeader
            title="Memorama Calma"
            level={prog.level}
            streak={prog.streak}
            sensory={userState.sensory}
            onBack={onBack}
            onToggleCalm={onToggleCalm}
          />

          <Text style={styles.hint}>
            {completed
              ? '¡Lo lograste en ' + moves + ' intentos! Todas las parejas encontradas.'
              : 'Encuentra las parejas iguales • Intentos: ' + moves}
          </Text>

          <View style={[styles.grid, { gap }]}>
            {cards.map((card) => {
              const revealed = card.isFlipped || card.isMatched;
              return (
                <Pressable
                  key={card.uid}
                  onPress={() => handleFlip(card.uid)}
                  style={[
                    styles.card,
                    {
                      width: cardWidth,
                      backgroundColor: card.isMatched
                        ? 'rgba(52, 211, 153, 0.16)'
                        : revealed
                        ? '#1E293B'
                        : '#111827',
                      borderColor: card.isMatched
                        ? '#34D399'
                        : revealed
                        ? '#A78BFA'
                        : '#334155',
                    },
                  ]}
                >
                  <Text style={{ fontSize: emojiSize }}>
                    {revealed ? card.emoji : '✨'}
                  </Text>
                  {revealed && (
                    <Text style={styles.cardLabel} numberOfLines={1}>
                      {card.label}
                    </Text>
                  )}
                </Pressable>
              );
            })}
          </View>

          {completed && (
            <Pressable
              style={styles.primaryBtn}
              onPress={() => startBoard(prog.level)}
            >
              <Text style={styles.primaryText}>
                Siguiente Nivel ({prog.level})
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
  container: { width: '100%', gap: 14 },
  hint: {
    color: '#CBD5E1',
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  card: {
    aspectRatio: 0.9,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
    gap: 4,
  },
  cardLabel: {
    color: '#E2E8F0',
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
  },
  primaryBtn: {
    backgroundColor: '#A78BFA',
    paddingVertical: 15,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 6,
  },
  primaryText: { color: '#0B1020', fontSize: 16, fontWeight: '800' },
});
