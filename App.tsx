import React, { useEffect, useMemo, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { GameId, UserState } from './src/domain/entities/GameTypes';
import { LocalUserStateRepository } from './src/infrastructure/storage/LocalUserStateRepository';
import { StartTrackingRoundUseCase } from './src/application/use-cases/StartTrackingRoundUseCase';
import { RecordGameResultUseCase } from './src/application/use-cases/RecordGameResultUseCase';
import { EvaluateAnswerUseCase } from './src/application/use-cases/EvaluateAnswerUseCase';
import { CollabSplashScreen } from './src/presentation/components/CollabSplashScreen';
import { HomeHubScreen } from './src/presentation/screens/HomeHubScreen';
import { FollowBallScreen } from './src/presentation/screens/FollowBallScreen';
import { MissingObjectScreen } from './src/presentation/screens/MissingObjectScreen';
import { FindIntruderScreen } from './src/presentation/screens/FindIntruderScreen';
import { GestureSequenceScreen } from './src/presentation/screens/GestureSequenceScreen';
import { MemoryMatchScreen } from './src/presentation/screens/MemoryMatchScreen';
import { PaywallModal } from './src/presentation/components/PaywallModal';

export default function App() {
  const deps = useMemo(() => {
    const userStateRepo = new LocalUserStateRepository();
    const startRoundUseCase = new StartTrackingRoundUseCase();
    const recordResultUseCase = new RecordGameResultUseCase(userStateRepo);
    const evaluateAnswerUseCase = new EvaluateAnswerUseCase(recordResultUseCase);
    return {
      userStateRepo,
      startRoundUseCase,
      recordResultUseCase,
      evaluateAnswerUseCase,
    };
  }, []);

  const [userState, setUserState] = useState<UserState | null>(null);
  const [showSplash, setShowSplash] = useState(true);
  const [activeGame, setActiveGame] = useState<GameId | null>(null);
  const [showPaywall, setShowPaywall] = useState(false);

  useEffect(() => {
    deps.userStateRepo.load().then(setUserState);
  }, [deps.userStateRepo]);

  const handleToggleCalm = async () => {
    if (!userState) return;
    const updated: UserState = {
      ...userState,
      sensory: { ...userState.sensory, calmMode: !userState.sensory.calmMode },
    };
    setUserState(updated);
    await deps.userStateRepo.save(updated);
  };

  const handleCycleSpeed = async () => {
    if (!userState) return;
    const speeds = [0.65, 0.85, 1.0, 1.2];
    const nextSpeed = speeds[(speeds.indexOf(userState.sensory.speedScale) + 1) % speeds.length];
    const updated: UserState = {
      ...userState,
      sensory: { ...userState.sensory, speedScale: nextSpeed },
    };
    setUserState(updated);
    await deps.userStateRepo.save(updated);
  };

  const handleActivatePro = async () => {
    if (!userState) return;
    const updated: UserState = { ...userState, plan: 'pro' };
    setUserState(updated);
    await deps.userStateRepo.save(updated);
    setShowPaywall(false);
  };

  if (!userState) return null;

  if (showSplash) {
    return (
      <>
        <StatusBar style="light" />
        <CollabSplashScreen
          calmMode={userState.sensory.calmMode}
          onFinish={() => setShowSplash(false)}
        />
      </>
    );
  }

  return (
    <>
      <StatusBar style="light" />

      {activeGame === null && (
        <HomeHubScreen
          userState={userState}
          onSelectGame={setActiveGame}
          onToggleCalm={handleToggleCalm}
          onCycleSpeed={handleCycleSpeed}
          onOpenPaywall={() => setShowPaywall(true)}
        />
      )}

      {activeGame === 'follow_ball' && (
        <FollowBallScreen
          userState={userState}
          startRoundUseCase={deps.startRoundUseCase}
          evaluateAnswerUseCase={deps.evaluateAnswerUseCase}
          onUpdateState={setUserState}
          onToggleCalm={handleToggleCalm}
          onCycleSpeed={handleCycleSpeed}
          onOpenPaywall={() => setShowPaywall(true)}
          onBack={() => setActiveGame(null)}
        />
      )}

      {activeGame === 'missing_object' && (
        <MissingObjectScreen
          userState={userState}
          recordResultUseCase={deps.recordResultUseCase}
          onUpdateState={setUserState}
          onToggleCalm={handleToggleCalm}
          onCycleSpeed={handleCycleSpeed}
          onOpenPaywall={() => setShowPaywall(true)}
          onBack={() => setActiveGame(null)}
        />
      )}

      {activeGame === 'find_intruder' && (
        <FindIntruderScreen
          userState={userState}
          recordResultUseCase={deps.recordResultUseCase}
          onUpdateState={setUserState}
          onToggleCalm={handleToggleCalm}
          onOpenPaywall={() => setShowPaywall(true)}
          onBack={() => setActiveGame(null)}
        />
      )}

      {activeGame === 'gesture_sequence' && (
        <GestureSequenceScreen
          userState={userState}
          recordResultUseCase={deps.recordResultUseCase}
          onUpdateState={setUserState}
          onToggleCalm={handleToggleCalm}
          onCycleSpeed={handleCycleSpeed}
          onOpenPaywall={() => setShowPaywall(true)}
          onBack={() => setActiveGame(null)}
        />
      )}

      {activeGame === 'memory_match' && (
        <MemoryMatchScreen
          userState={userState}
          recordResultUseCase={deps.recordResultUseCase}
          onUpdateState={setUserState}
          onToggleCalm={handleToggleCalm}
          onOpenPaywall={() => setShowPaywall(true)}
          onBack={() => setActiveGame(null)}
        />
      )}

      <PaywallModal
        visible={showPaywall}
        onActivatePro={handleActivatePro}
        onClose={() => setShowPaywall(false)}
      />
    </>
  );
}
