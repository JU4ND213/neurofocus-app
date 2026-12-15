import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { FREE_MAX_LEVEL } from '../../domain/entities/GameTypes';
import { CollabBrandBar } from './CollabBrandBar';

interface Props {
  visible: boolean;
  onActivatePro: () => void;
  onClose: () => void;
}

export const PaywallModal: React.FC<Props> = ({
  visible,
  onActivatePro,
  onClose,
}) => {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <CollabBrandBar variant="footer" calmMode />

          <Text style={styles.badge}>PLAN FAMILIAR / TERAPEUTA</Text>
          <Text style={styles.title}>Desbloquea NeuroFocus PRO</Text>
          <Text style={styles.desc}>
            Completaste los {FREE_MAX_LEVEL} niveles gratuitos. Suscríbete para jugar sin límites en los 5 juegos de atención, memoria operativa y seguimiento visual.
          </Text>

          <View style={styles.featureList}>
            <Text style={styles.featureItem}>• Niveles ilimitados en los 5 juegos</Text>
            <Text style={styles.featureItem}>• Modo Calma y velocidad personalizada</Text>
            <Text style={styles.featureItem}>• Respaldado por Neurodivergente.ec × Dirgndive</Text>
          </View>

          <Pressable style={styles.primaryBtn} onPress={onActivatePro}>
            <Text style={styles.primaryText}>Activar Suscripción (Demo PRO)</Text>
          </Pressable>
          <Pressable style={styles.secondaryBtn} onPress={onClose}>
            <Text style={styles.secondaryText}>Seguir en plan gratuito</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.84)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 390,
    backgroundColor: '#111827',
    borderRadius: 24,
    padding: 22,
    borderWidth: 1,
    borderColor: '#334155',
    gap: 12,
  },
  badge: {
    color: '#38BDF8',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
    textAlign: 'center',
    marginTop: 4,
  },
  title: {
    color: '#F8FAFC',
    fontSize: 21,
    fontWeight: '800',
    textAlign: 'center',
  },
  desc: {
    color: '#94A3B8',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  featureList: {
    backgroundColor: '#0F172A',
    borderRadius: 14,
    padding: 12,
    gap: 6,
  },
  featureItem: {
    color: '#E2E8F0',
    fontSize: 13,
    fontWeight: '600',
  },
  primaryBtn: {
    backgroundColor: '#38BDF8',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  primaryText: {
    color: '#0B1020',
    fontSize: 15,
    fontWeight: '800',
  },
  secondaryBtn: {
    paddingVertical: 8,
    alignItems: 'center',
  },
  secondaryText: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '600',
  },
});
