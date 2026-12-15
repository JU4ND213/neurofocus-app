import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { CollabBrandBar } from './CollabBrandBar';

interface Props {
  calmMode: boolean;
  onFinish: () => void;
}

export const CollabSplashScreen: React.FC<Props> = ({ calmMode, onFinish }) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.92)).current;
  const useNativeDriver = Platform.OS !== 'web';

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 700,
        easing: Easing.out(Easing.cubic),
        useNativeDriver,
      }),
      Animated.timing(scale, {
        toValue: 1,
        duration: 850,
        easing: Easing.out(Easing.cubic),
        useNativeDriver,
      }),
    ]).start();

    const timer = setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 0,
        duration: 420,
        easing: Easing.in(Easing.quad),
        useNativeDriver,
      }).start(() => onFinish());
    }, 2600);

    return () => clearTimeout(timer);
  }, [onFinish, opacity, scale, useNativeDriver]);

  return (
    <SafeAreaView style={styles.root}>
      <Animated.View
        style={[
          styles.content,
          {
            opacity,
            transform: [{ scale }],
          },
        ]}
      >
        <Text style={styles.kicker}>COLABORACIÓN OFICIAL</Text>

        <CollabBrandBar variant="splash" calmMode={calmMode} />

        <View style={styles.titleBlock}>
          <Text style={styles.appTitle}>NEUROFOCUS</Text>
          <Text style={styles.subtitle}>
            Juegos de atención para niños neurodiversos
          </Text>
          <Text style={styles.slogan}>
            Neurodivergente.ec × Dirgndive • Tecnología que evoluciona contigo
          </Text>
        </View>

        <Pressable style={styles.skipBtn} onPress={onFinish}>
          <Text style={styles.skipText}>Entrar ahora →</Text>
        </Pressable>
      </Animated.View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0B1020',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  content: {
    width: '100%',
    maxWidth: 440,
    alignItems: 'center',
    gap: 22,
  },
  kicker: {
    color: '#FBBF24',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2.5,
  },
  titleBlock: {
    alignItems: 'center',
    gap: 8,
  },
  appTitle: {
    color: '#F8FAFC',
    fontSize: 30,
    fontWeight: '900',
    letterSpacing: 4,
  },
  subtitle: {
    color: '#CBD5E1',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  slogan: {
    color: '#8B5CF6',
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: 0.6,
    marginTop: 4,
  },
  skipBtn: {
    marginTop: 10,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#334155',
    backgroundColor: '#111827',
  },
  skipText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '700',
  },
});
