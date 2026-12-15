import React from 'react';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FREE_MAX_LEVEL, GameId, UserState } from '../../domain/entities/GameTypes';
import { CollabBrandBar } from '../components/CollabBrandBar';

interface Props {
  userState: UserState;
  onSelectGame: (gameId: GameId) => void;
  onToggleCalm: () => void;
  onCycleSpeed: () => void;
  onOpenPaywall: () => void;
}

interface GameCatalogCard {
  id: GameId;
  emoji: string;
  title: string;
  skill: string;
  desc: string;
  accent: string;
}

const GAMES: GameCatalogCard[] = [
  {
    id: 'follow_ball',
    emoji: '🔴',
    title: 'Sigue la Pelota',
    skill: 'Atención sostenida • Rastreo visual',
    desc: 'Sigue la esfera objetivo mientras se mezcla con los señuelos y descubre en qué número quedó.',
    accent: '#F87171',
  },
  {
    id: 'missing_object',
    emoji: '🙈',
    title: '¿Qué Objeto Falta?',
    skill: 'Observación • Memoria rápida',
    desc: 'Observa la mesa unos segundos, cierra los ojos y descubre qué objeto desapareció.',
    accent: '#38BDF8',
  },
  {
    id: 'find_intruder',
    emoji: '🔍',
    title: 'Encuentra el Intruso',
    skill: 'Atención selectiva • Categorías',
    desc: 'Todos los dibujos pertenecen a la misma familia menos uno. Toca el intruso.',
    accent: '#34D399',
  },
  {
    id: 'gesture_sequence',
    emoji: '👏',
    title: 'Secuencia de Gestos',
    skill: 'Concentración • Memoria operativa',
    desc: 'Observa el orden de los gestos y repítelos exactamente igual paso a paso.',
    accent: '#FBBF24',
  },
  {
    id: 'memory_match',
    emoji: '🃏',
    title: 'Memorama Calma',
    skill: 'Memoria visual • Emparejamiento',
    desc: 'Encuentra las parejas de tarjetas a tu propio ritmo, sin cronómetros estresantes.',
    accent: '#A78BFA',
  },
];

export const HomeHubScreen: React.FC<Props> = ({
  userState,
  onSelectGame,
  onToggleCalm,
  onCycleSpeed,
  onOpenPaywall,
}) => {
  const isPro = userState.plan === 'pro';

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.container}>
          {/* Banner Oficial Collab */}
          <CollabBrandBar variant="header" calmMode={userState.sensory.calmMode} />

          <View style={styles.topRow}>
            <View>
              <Text style={styles.brand}>NEUROFOCUS</Text>
              <Text style={styles.heading}>Juegos de Atención</Text>
            </View>

            <Pressable
              style={[styles.planBadge, isPro ? styles.planPro : styles.planFree]}
              onPress={isPro ? undefined : onOpenPaywall}
            >
              <Text style={isPro ? styles.planProText : styles.planFreeText}>
                {isPro ? '★ PRO ACTIVO' : 'Plan Gratis → PRO'}
              </Text>
            </Pressable>
          </View>

          <Text style={styles.lead}>
            Entrenamiento suave y sin frustración diseñado para niños neurodiversos.
          </Text>

          {/* Barra de Perfil Sensorial Global */}
          <View style={styles.sensoryBar}>
            <Text style={styles.sensoryTitle}>Perfil Sensorial</Text>
            <View style={styles.sensoryActions}>
              <Pressable style={styles.pillBtn} onPress={onToggleCalm}>
                <Text style={styles.pillText}>
                  {userState.sensory.calmMode ? 'Modo Calma: ON' : 'Modo Neón: ON'}
                </Text>
              </Pressable>
              <Pressable style={styles.pillBtn} onPress={onCycleSpeed}>
                <Text style={styles.pillText}>Ritmo: {userState.sensory.speedScale}x</Text>
              </Pressable>
            </View>
          </View>

          {/* Lista de Juegos */}
          <View style={styles.grid}>
            {GAMES.map((game) => {
              const prog = userState.progressByGame[game.id];
              const isLockedNext = !isPro && prog.level > FREE_MAX_LEVEL;

              return (
                <Pressable
                  key={game.id}
                  onPress={() => onSelectGame(game.id)}
                  style={({ pressed }) => [
                    styles.card,
                    {
                      borderColor: userState.sensory.calmMode ? '#334155' : game.accent,
                      opacity: pressed ? 0.88 : 1,
                    },
                  ]}
                >
                  <View style={styles.cardHeader}>
                    <View
                      style={[
                        styles.iconWrap,
                        { backgroundColor: 'rgba(148, 163, 184, 0.12)' },
                      ]}
                    >
                      <Text style={styles.emoji}>{game.emoji}</Text>
                    </View>
                    <View style={styles.cardMeta}>
                      <Text style={styles.cardTitle}>{game.title}</Text>
                      <Text style={[styles.cardSkill, { color: game.accent }]}>
                        {game.skill}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.cardDesc}>{game.desc}</Text>

                  <View style={styles.cardFooter}>
                    <Text style={styles.progressBadge}>
                      Nivel {prog.level} • Racha {prog.streak}
                    </Text>
                    <Text style={styles.playCta}>
                      {isLockedNext ? 'Desbloquear PRO →' : 'Jugar →'}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          {/* Footer Collab */}
          <View style={styles.footer}>
            <CollabBrandBar variant="footer" calmMode={userState.sensory.calmMode} />
            <Text style={styles.footerCopy}>
              Una colaboración de Neurodivergente.ec × Dirgndive
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0B1020',
  },
  scrollContent: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  container: {
    width: '100%',
    maxWidth: 520,
    gap: 14,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
  },
  brand: {
    color: '#38BDF8',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 2,
  },
  heading: {
    color: '#F8FAFC',
    fontSize: 24,
    fontWeight: '800',
  },
  lead: {
    color: '#94A3B8',
    fontSize: 14,
    lineHeight: 20,
  },
  planBadge: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  planPro: {
    backgroundColor: 'rgba(56, 189, 248, 0.16)',
    borderColor: '#38BDF8',
  },
  planFree: {
    backgroundColor: '#1E293B',
    borderColor: '#F59E0B',
  },
  planProText: {
    color: '#38BDF8',
    fontSize: 12,
    fontWeight: '800',
  },
  planFreeText: {
    color: '#FBBF24',
    fontSize: 12,
    fontWeight: '700',
  },
  sensoryBar: {
    backgroundColor: '#111827',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#1F2937',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  sensoryTitle: {
    color: '#CBD5E1',
    fontSize: 13,
    fontWeight: '700',
  },
  sensoryActions: {
    flexDirection: 'row',
    gap: 8,
  },
  pillBtn: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#334155',
  },
  pillText: {
    color: '#E2E8F0',
    fontSize: 12,
    fontWeight: '600',
  },
  grid: {
    gap: 12,
    marginTop: 4,
  },
  card: {
    backgroundColor: '#111827',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1.5,
    gap: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 26,
  },
  cardMeta: {
    flex: 1,
  },
  cardTitle: {
    color: '#F8FAFC',
    fontSize: 17,
    fontWeight: '800',
  },
  cardSkill: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
  },
  cardDesc: {
    color: '#94A3B8',
    fontSize: 13,
    lineHeight: 19,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
  },
  progressBadge: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '700',
  },
  playCta: {
    color: '#38BDF8',
    fontSize: 13,
    fontWeight: '800',
  },
  footer: {
    marginTop: 16,
    paddingTop: 12,
    alignItems: 'center',
    gap: 8,
  },
  footerCopy: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
});
