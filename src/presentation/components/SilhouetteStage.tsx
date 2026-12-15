import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from 'react-native-svg';
import {
  BallEntity,
  GamePhase,
  Point2D,
  SensoryProfile,
  SlotPosition,
} from '../../domain/entities/GameTypes';
import { ArenaBounds } from '../../domain/services/TrackingEngine';

interface Props {
  bounds: ArenaBounds;
  phase: GamePhase;
  balls: BallEntity[];
  positions: Record<string, Point2D>;
  slots: SlotPosition[];
  isCamouflaged: boolean;
  sensory: SensoryProfile;
  selectedSlot: number | null;
  onSelectSlot: (slotIndex: number) => void;
}

export const SilhouetteStage: React.FC<Props> = ({
  bounds,
  phase,
  balls,
  positions,
  slots,
  isCamouflaged,
  sensory,
  selectedSlot,
  onSelectSlot,
}) => {
  const palette = sensory.calmMode
    ? {
        bg: '#111827',
        border: '#334155',
        silhouette: 'rgba(148, 163, 184, 0.25)',
        target: '#F87171',
        decoy: '#34D399',
        camo: '#60A5FA',
      }
    : {
        bg: '#090D1A',
        border: '#6366F1',
        silhouette: 'rgba(139, 92, 246, 0.45)',
        target: '#EF4444',
        decoy: '#22C55E',
        camo: '#A855F7',
      };

  const getBallColor = (ball: BallEntity) => {
    if (phase === 'feedback') {
      return ball.isTarget ? palette.target : '#475569';
    }
    if (phase === 'moving' || phase === 'choosing') {
      if (isCamouflaged) return palette.camo;
    }
    return ball.isTarget ? palette.target : palette.decoy;
  };

  const curvePath =
    'M ' +
    bounds.width * 0.22 +
    ' ' +
    bounds.height * 0.72 +
    ' Q ' +
    bounds.width / 2 +
    ' ' +
    bounds.height * 0.34 +
    ' ' +
    bounds.width * 0.78 +
    ' ' +
    bounds.height * 0.72;

  return (
    <View
      style={[
        styles.stage,
        {
          width: bounds.width,
          height: bounds.height,
          backgroundColor: palette.bg,
          borderColor: palette.border,
        },
      ]}
    >
      <Svg width={bounds.width} height={bounds.height}>
        <Defs>
          <RadialGradient id="aura" cx="50%" cy="40%" r="55%">
            <Stop
              offset="0%"
              stopColor={sensory.calmMode ? '#38BDF8' : '#8B5CF6'}
              stopOpacity={sensory.calmMode ? '0.08' : '0.18'}
            />
            <Stop offset="100%" stopColor={palette.bg} stopOpacity="0" />
          </RadialGradient>
        </Defs>

        <Circle
          cx={bounds.width / 2}
          cy={bounds.height * 0.4}
          r={bounds.width * 0.55}
          fill="url(#aura)"
        />

        <Circle
          cx={bounds.width / 2}
          cy={bounds.height * 0.24}
          r={34}
          stroke={palette.silhouette}
          strokeWidth={2}
          fill="none"
        />
        <Path d={curvePath} stroke={palette.silhouette} strokeWidth={2} fill="none" />

        {slots.map((slot) => (
          <Circle
            key={'slot-ring-' + slot.slotIndex}
            cx={slot.x}
            cy={slot.y}
            r={28}
            stroke={
              selectedSlot === slot.slotIndex
                ? '#FACC15'
                : 'rgba(148, 163, 184, 0.35)'
            }
            strokeWidth={2}
            strokeDasharray="6 4"
            fill="rgba(255,255,255,0.03)"
          />
        ))}

        {balls.map((ball) => {
          const pos = positions[ball.id];
          if (!pos) return null;
          const color = getBallColor(ball);
          const showTargetPointer =
            (phase === 'preview' || phase === 'feedback') && ball.isTarget;
          const pointerPath =
            'M ' +
            pos.x +
            ' ' +
            (pos.y - 30) +
            ' L ' +
            (pos.x - 9) +
            ' ' +
            (pos.y - 44) +
            ' L ' +
            (pos.x + 9) +
            ' ' +
            (pos.y - 44) +
            ' Z';

          return (
            <React.Fragment key={ball.id}>
              <Circle
                cx={pos.x}
                cy={pos.y}
                r={26}
                fill={color}
                opacity={sensory.calmMode ? 0.18 : 0.32}
              />
              <Circle cx={pos.x} cy={pos.y} r={19} fill={color} />
              <Circle cx={pos.x - 6} cy={pos.y - 6} r={5} fill="#FFFFFF" opacity={0.45} />

              {showTargetPointer && <Path d={pointerPath} fill={palette.target} />}
            </React.Fragment>
          );
        })}
      </Svg>

      {slots.map((slot) => {
        const isInteractive = phase === 'choosing';
        return (
          <Pressable
            key={'slot-hit-' + slot.slotIndex}
            disabled={!isInteractive}
            onPress={() => onSelectSlot(slot.slotIndex)}
            style={({ pressed }) => [
              styles.slotTouchTarget,
              {
                left: slot.x - 32,
                top: slot.y - 32,
                opacity: pressed ? 0.75 : 1,
                borderColor: isInteractive ? '#38BDF8' : 'transparent',
              },
            ]}
          >
            <Text style={styles.slotNumber}>{slot.slotIndex + 1}</Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  stage: {
    borderRadius: 24,
    borderWidth: 1.5,
    overflow: 'hidden',
    position: 'relative',
  },
  slotTouchTarget: {
    position: 'absolute',
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 2,
  },
  slotNumber: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '700',
    backgroundColor: 'rgba(15, 23, 42, 0.78)',
    paddingHorizontal: 7,
    paddingVertical: 1,
    borderRadius: 8,
    overflow: 'hidden',
  },
});
