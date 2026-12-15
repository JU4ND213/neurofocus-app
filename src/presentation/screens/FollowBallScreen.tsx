import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  BallEntity,
  GamePhase,
  Point2D,
  RoundConfig,
  SlotPosition,
  UserState,
} from '../../domain/entities/GameTypes';
import { ArenaBounds, TrackingEngine } from '../../domain/services/TrackingEngine';
import { StartTrackingRoundUseCase } from '../../application/use-cases/StartTrackingRoundUseCase';
import { EvaluateAnswerUseCase } from '../../application/use-cases/EvaluateAnswerUseCase';
import { SilhouetteStage } from '../components/SilhouetteStage';
import { GameHeader } from '../components/GameHeader';

interface Props {
  userState: UserState;
  startRoundUseCase: StartTrackingRoundUseCase;
  evaluateAnswerUseCase: EvaluateAnswerUseCase;
  onUpdateState: (state: UserState) => void;
  onToggleCalm: () => void;
  onCycleSpeed: () => void;
  onOpenPaywall: () => void;
  onBack: () => void;
}

export const FollowBallScreen: React.FC<Props> = ({
  userState,
  startRoundUseCase,
  evaluateAnswerUseCase,
  onUpdateState,
  onToggleCalm,
  onCycleSpeed,
  onOpenPaywall,
  onBack,
}) => {
  const { width: screenW, height: screenH } = useWindowDimensions();
  const stageWidth = Math.max(280, Math.min(screenW - 32, 460));
  const stageHeight = Math.max(300, Math.min(screenH - 255, 430));
  const bounds: ArenaBounds = useMemo(
    () => ({ width: stageWidth, height: stageHeight }),
    [stageWidth, stageHeight]
  );

  const progressData = userState.progressByGame.follow_ball;

  const [phase, setPhase] = useState<GamePhase>('idle');
  const [roundConfig, setRoundConfig] = useState<RoundConfig | null>(null);
  const [slots, setSlots] = useState<SlotPosition[]>([]);
  const [balls, setBalls] = useState<BallEntity[]>([]);
  const [positions, setPositions] = useState<Record<string, Point2D>>({});
  const [progress, setProgress] = useState(0);
  const [isCamouflaged, setIsCamouflaged] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string>('');
  const [lastResultCorrect, setLastResultCorrect] = useState<boolean | null>(null);

  const previousEndSlotRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    if (timerRef.current !== null) clearTimeout(timerRef.current);
  };

  useEffect(() => clearTimers, []);

  const launchRound = useCallback(() => {
    clearTimers();
    setSelectedSlot(null);
    setLastResultCorrect(null);
    setFeedbackMsg('');
    setProgress(0);
    setIsCamouflaged(false);

    const res = startRoundUseCase.execute({
      level: progressData.level,
      plan: userState.plan,
      sensory: userState.sensory,
      previousTargetEndSlot: previousEndSlotRef.current,
      bounds,
    });

    if (res.requiresSubscription) {
      onOpenPaywall();
      return;
    }

    const nextBalls = res.balls!;
    const nextSlots = res.slots!;
    const nextConfig = res.config!;

    const targetBall = nextBalls.find((b) => b.isTarget);
    if (targetBall) {
      previousEndSlotRef.current = targetBall.endSlot;
    }

    const initialPositions: Record<string, Point2D> = {};
    nextBalls.forEach((b) => {
      initialPositions[b.id] = b.waypoints[0];
    });

    setRoundConfig(nextConfig);
    setSlots(nextSlots);
    setBalls(nextBalls);
    setPositions(initialPositions);
    setPhase('preview');

    timerRef.current = setTimeout(() => {
      setPhase('moving');
      const startTime = performance.now();

      const tick = (now: number) => {
        const elapsed = now - startTime;
        const p = Math.min(elapsed / nextConfig.durationMs, 1);
        setProgress(p);

        if (nextConfig.enableCamouflage && p >= nextConfig.camouflageAtProgress) {
          setIsCamouflaged(true);
        }

        const framePositions: Record<string, Point2D> = {};
        nextBalls.forEach((b) => {
          framePositions[b.id] = TrackingEngine.getBallPositionAt(b, p, bounds);
        });
        setPositions(framePositions);

        if (p < 1) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          setPhase('choosing');
        }
      };

      rafRef.current = requestAnimationFrame(tick);
    }, 2200);
  }, [
    bounds,
    onOpenPaywall,
    progressData.level,
    startRoundUseCase,
    userState.plan,
    userState.sensory,
  ]);

  const handleSelectSlot = async (slotIndex: number) => {
    if (phase !== 'choosing') return;

    setSelectedSlot(slotIndex);
    const evaluation = await evaluateAnswerUseCase.execute({
      selectedSlotIndex: slotIndex,
      balls,
      currentState: userState,
    });

    onUpdateState(evaluation.updatedState);
    setLastResultCorrect(evaluation.isCorrect);
    setPhase('feedback');

    if (evaluation.isCorrect) {
      setFeedbackMsg(
        '¡Excelente atención! La pelota estaba en el #' + (evaluation.targetEndSlot + 1) + '.'
      );
    } else {
      setFeedbackMsg(
        '¡Buen intento! Estaba en el #' + (evaluation.targetEndSlot + 1) + '. Probemos otra vez.'
      );
    }
  };

  const phaseHint =
    phase === 'idle'
      ? 'Presiona Iniciar para seguir la pelota roja'
      : phase === 'preview'
      ? 'Observa la pelota roja con el puntero...'
      : phase === 'moving'
      ? roundConfig?.enableCamouflage && isCamouflaged
        ? '¡Sigue su movimiento con la mirada!'
        : 'Mantén tu mirada en la pelota objetivo'
      : phase === 'choosing'
      ? '¿En qué número quedó la pelota roja?'
      : feedbackMsg;

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={styles.scrollContent} bounces={false}>
        <View style={[styles.container, { maxWidth: 492 }]}>
          <GameHeader
            title="Sigue la Pelota"
            level={progressData.level}
            streak={progressData.streak}
            sensory={userState.sensory}
            onBack={onBack}
            onToggleCalm={onToggleCalm}
            onCycleSpeed={onCycleSpeed}
          />

          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                {
                  width: Math.round(progress * 100) + '%',
                  backgroundColor: userState.sensory.calmMode ? '#38BDF8' : '#8B5CF6',
                },
              ]}
            />
          </View>

          <Text style={styles.phaseHint}>{phaseHint}</Text>

          <SilhouetteStage
            bounds={bounds}
            phase={phase}
            balls={balls}
            positions={positions}
            slots={slots}
            isCamouflaged={isCamouflaged}
            sensory={userState.sensory}
            selectedSlot={selectedSlot}
            onSelectSlot={handleSelectSlot}
          />

          <View style={styles.footer}>
            {(phase === 'idle' || phase === 'feedback') && (
              <Pressable style={styles.primaryBtn} onPress={launchRound}>
                <Text style={styles.primaryBtnText}>
                  {phase === 'idle'
                    ? 'Iniciar Juego'
                    : lastResultCorrect
                    ? 'Siguiente Nivel (' + progressData.level + ')'
                    : 'Reintentar (Nueva Posición)'}
                </Text>
              </Pressable>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0B1020' },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  container: {
    width: '100%',
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  progressTrack: {
    width: '100%',
    height: 8,
    backgroundColor: '#1E293B',
    borderRadius: 999,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressFill: { height: '100%', borderRadius: 999 },
  phaseHint: {
    color: '#CBD5E1',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 10,
    minHeight: 22,
  },
  footer: {
    width: '100%',
    marginTop: 14,
    minHeight: 54,
    justifyContent: 'center',
  },
  primaryBtn: {
    backgroundColor: '#38BDF8',
    paddingVertical: 15,
    borderRadius: 16,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#0B1020', fontSize: 16, fontWeight: '800' },
});
