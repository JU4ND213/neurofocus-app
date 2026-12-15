import React, { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

interface Props {
  variant?: 'splash' | 'header' | 'footer';
  calmMode?: boolean;
}

export const CollabBrandBar: React.FC<Props> = ({
  variant = 'header',
  calmMode = true,
}) => {
  const [neuroImgFailed, setNeuroImgFailed] = useState(false);
  const [dirgnImgFailed, setDirgnImgFailed] = useState(false);

  const isSplash = variant === 'splash';
  const isFooter = variant === 'footer';

  const neuroWidth = isSplash ? 168 : isFooter ? 104 : 126;
  const neuroHeight = isSplash ? 58 : isFooter ? 36 : 44;
  const dirgnSize = isSplash ? 52 : isFooter ? 30 : 38;

  return (
    <View
      style={[
        styles.wrapper,
        isSplash && styles.wrapperSplash,
        isFooter && styles.wrapperFooter,
        {
          borderColor: calmMode
            ? 'rgba(148, 163, 184, 0.22)'
            : 'rgba(139, 92, 246, 0.45)',
        },
      ]}
    >
      {/* Logo 1: Neurodivergente.ec */}
      <View
        style={[
          styles.neuroFrame,
          { width: neuroWidth, height: neuroHeight },
        ]}
      >
        {!neuroImgFailed ? (
          <Image
            source={{ uri: '/logos/neurodivergente.jpg' }}
            style={styles.neuroImage}
            resizeMode="cover"
            onError={() => setNeuroImgFailed(true)}
            accessibilityLabel="Logo Neurodivergente.ec"
          />
        ) : (
          <View style={styles.fallbackNeuro}>
            <Text style={styles.fallbackNeuroWhite}>neur</Text>
            <Text style={styles.fallbackNeuroAmber}>o</Text>
            <Text style={styles.fallbackNeuroSub}>.ec</Text>
          </View>
        )}
      </View>

      {/* Conector Collab */}
      <Text style={[styles.cross, isSplash && styles.crossSplash]}>×</Text>

      {/* Logo 2: Dirgndive */}
      <View style={styles.dirgnGroup}>
        <View
          style={[
            styles.dirgnFrame,
            { width: dirgnSize, height: dirgnSize },
          ]}
        >
          {!dirgnImgFailed ? (
            <Image
              source={{ uri: '/logos/dirgndive.jpg' }}
              style={styles.dirgnImage}
              resizeMode="cover"
              onError={() => setDirgnImgFailed(true)}
              accessibilityLabel="Logo Dirgndive"
            />
          ) : (
            <Text style={styles.fallbackDirgnIcon}>D</Text>
          )}
        </View>
        <View>
          <Text
            style={[
              styles.dirgnTitle,
              isSplash && styles.dirgnTitleSplash,
              isFooter && styles.dirgnTitleFooter,
            ]}
          >
            DIRGNDIV
            <Text style={styles.dirgnAccent}>E</Text>
          </Text>
          {isSplash && <Text style={styles.dirgnTag}>TECH LAB</Text>}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0A0D1C',
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 12,
  },
  wrapperSplash: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 24,
    gap: 16,
  },
  wrapperFooter: {
    backgroundColor: 'rgba(10, 13, 28, 0.72)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
    gap: 10,
  },
  neuroFrame: {
    backgroundColor: '#000000',
    borderRadius: 12,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(251, 191, 36, 0.25)',
  },
  neuroImage: {
    width: '100%',
    height: '100%',
  },
  fallbackNeuro: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  fallbackNeuroWhite: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
  },
  fallbackNeuroAmber: {
    color: '#FBBF24',
    fontSize: 16,
    fontWeight: '900',
  },
  fallbackNeuroSub: {
    color: '#FBBF24',
    fontSize: 11,
    fontWeight: '800',
  },
  cross: {
    color: '#64748B',
    fontSize: 18,
    fontWeight: '700',
  },
  crossSplash: {
    fontSize: 24,
    color: '#94A3B8',
  },
  dirgnGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dirgnFrame: {
    backgroundColor: '#0B061B',
    borderRadius: 12,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.45)',
  },
  dirgnImage: {
    width: '100%',
    height: '100%',
  },
  fallbackDirgnIcon: {
    color: '#8B5CF6',
    fontSize: 18,
    fontWeight: '900',
  },
  dirgnTitle: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1.8,
  },
  dirgnTitleSplash: {
    fontSize: 16,
    letterSpacing: 2.2,
  },
  dirgnTitleFooter: {
    fontSize: 11,
    letterSpacing: 1.4,
  },
  dirgnAccent: {
    color: '#8B5CF6',
  },
  dirgnTag: {
    color: '#94A3B8',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.8,
    marginTop: 2,
  },
});
