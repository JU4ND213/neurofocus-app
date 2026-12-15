import {
  GestureItem,
  IntruderRound,
  MemoryCardEntity,
  MissingObjectRound,
  VisualItem,
} from '../entities/GameTypes';

const ITEM_BANK: VisualItem[] = [
  // Frutas
  { id: 'apple', emoji: '🍎', label: 'Manzana', category: 'Frutas' },
  { id: 'watermelon', emoji: '🍉', label: 'Sandía', category: 'Frutas' },
  { id: 'pear', emoji: '🍐', label: 'Pera', category: 'Frutas' },
  { id: 'strawberry', emoji: '🍓', label: 'Fresa', category: 'Frutas' },
  { id: 'cherries', emoji: '🍒', label: 'Cerezas', category: 'Frutas' },
  { id: 'banana', emoji: '🍌', label: 'Plátano', category: 'Frutas' },
  // Vehículos
  { id: 'car', emoji: '🚗', label: 'Auto', category: 'Vehículos' },
  { id: 'plane', emoji: '✈️', label: 'Avión', category: 'Vehículos' },
  { id: 'boat', emoji: '⛵', label: 'Barco', category: 'Vehículos' },
  { id: 'ambulance', emoji: '🚑', label: 'Ambulancia', category: 'Vehículos' },
  { id: 'bus', emoji: '🚌', label: 'Autobús', category: 'Vehículos' },
  { id: 'bike', emoji: '🚲', label: 'Bicicleta', category: 'Vehículos' },
  // Animales
  { id: 'dog', emoji: '🐶', label: 'Perro', category: 'Animales' },
  { id: 'cat', emoji: '🐱', label: 'Gato', category: 'Animales' },
  { id: 'turtle', emoji: '🐢', label: 'Tortuga', category: 'Animales' },
  { id: 'elephant', emoji: '🐘', label: 'Elefante', category: 'Animales' },
  { id: 'dolphin', emoji: '🐬', label: 'Delfín', category: 'Animales' },
  { id: 'owl', emoji: '🦉', label: 'Búho', category: 'Animales' },
  // Cocina
  { id: 'spoon', emoji: '🥄', label: 'Cuchara', category: 'Cocina' },
  { id: 'fork', emoji: '🍴', label: 'Cubiertos', category: 'Cocina' },
  { id: 'cup', emoji: '☕', label: 'Taza', category: 'Cocina' },
  { id: 'bowl', emoji: '🥣', label: 'Tazón', category: 'Cocina' },
  { id: 'pot', emoji: '🍲', label: 'Olla', category: 'Cocina' },
  { id: 'plate', emoji: '🍽️', label: 'Plato', category: 'Cocina' },
  // Escuela
  { id: 'book', emoji: '📘', label: 'Libro', category: 'Escuela' },
  { id: 'pencil', emoji: '✏️', label: 'Lápiz', category: 'Escuela' },
  { id: 'backpack', emoji: '🎒', label: 'Mochila', category: 'Escuela' },
  { id: 'ruler', emoji: '📏', label: 'Regla', category: 'Escuela' },
  { id: 'scissors', emoji: '✂️', label: 'Tijeras', category: 'Escuela' },
  { id: 'palette', emoji: '🎨', label: 'Pintura', category: 'Escuela' },
  // Objetos diarios
  { id: 'toothbrush', emoji: '🪥', label: 'Cepillo', category: 'Higiene' },
  { id: 'soap', emoji: '🧼', label: 'Jabón', category: 'Higiene' },
  { id: 'glasses', emoji: '👓', label: 'Lentes', category: 'Accesorios' },
  { id: 'flower', emoji: '🌺', label: 'Flor', category: 'Naturaleza' },
  { id: 'ball', emoji: '⚽', label: 'Pelota', category: 'Deportes' },
  { id: 'cookie', emoji: '🍪', label: 'Galleta', category: 'Comida' },
];

export const GESTURE_CATALOG: GestureItem[] = [
  { id: 'clap', emoji: '👏', label: 'Aplaudir', color: '#F59E0B', calmColor: '#D97706' },
  { id: 'head', emoji: '🙋', label: 'Cabeza', color: '#38BDF8', calmColor: '#0284C7' },
  { id: 'spin', emoji: '🔄', label: 'Girar', color: '#A855F7', calmColor: '#7C3AED' },
  { id: 'wave', emoji: '👋', label: 'Saludar', color: '#22C55E', calmColor: '#059669' },
  { id: 'star', emoji: '⭐', label: 'Saltar', color: '#EC4899', calmColor: '#DB2777' },
  { id: 'breathe', emoji: '🌬️', label: 'Soplar', color: '#14B8A6', calmColor: '#0D9488' },
];

const MAIN_CATEGORIES = ['Frutas', 'Vehículos', 'Animales', 'Cocina', 'Escuela'];

export class AttentionGamesEngine {
  static shuffle<T>(list: T[]): T[] {
    const arr = [...list];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  /**
   * Juego 1 del video: ¿Qué objeto no está?
   */
  static createMissingObjectRound(
    level: number,
    speedScale: number,
    previousMissingId: string | null
  ): MissingObjectRound {
    const objectCount = Math.min(4 + Math.floor((level - 1) / 2), 9);
    const shuffled = this.shuffle(ITEM_BANK);
    const allItems = shuffled.slice(0, objectCount);

    const eligibleMissing = allItems.filter((item) => item.id !== previousMissingId);
    const missingItem =
      eligibleMissing[Math.floor(Math.random() * eligibleMissing.length)] ?? allItems[0];

    const remainingItems = allItems.filter((item) => item.id !== missingItem.id);

    // Distractores que NO estaban en la mesa para que el niño recuerde el faltante
    const outsideItems = shuffled.slice(objectCount, objectCount + 3);
    const options = this.shuffle([missingItem, ...outsideItems]);

    const basePreviewMs = Math.max(2800, 5200 - (level - 1) * 320);
    const previewMs = Math.round(basePreviewMs / speedScale);

    return {
      level,
      allItems,
      remainingItems,
      missingItem,
      options,
      previewMs,
    };
  }

  /**
   * Juego 2 del video: Encuentra el intruso (categorías)
   */
  static createIntruderRound(
    level: number,
    previousCategory: string | null
  ): IntruderRound {
    const availableCats = MAIN_CATEGORIES.filter((c) => c !== previousCategory);
    const chosenCat =
      availableCats[Math.floor(Math.random() * availableCats.length)] ?? MAIN_CATEGORIES[0];

    const totalItems = level <= 2 ? 4 : level <= 4 ? 5 : 6;
    const sameCategoryItems = this.shuffle(
      ITEM_BANK.filter((item) => item.category === chosenCat)
    ).slice(0, totalItems - 1);

    const intruderPool = this.shuffle(
      ITEM_BANK.filter((item) => item.category !== chosenCat)
    );
    const intruder = intruderPool[0];

    return {
      level,
      categoryName: chosenCat,
      items: this.shuffle([...sameCategoryItems, intruder]),
      intruderId: intruder.id,
    };
  }

  /**
   * Juego 3 del video: Secuencia de gestos (memoria operativa)
   */
  static createGestureSequence(level: number): {
    availableGestures: GestureItem[];
    sequence: GestureItem[];
  } {
    const catalogCount = level <= 2 ? 4 : 6;
    const availableGestures = GESTURE_CATALOG.slice(0, catalogCount);
    const sequenceLength = Math.min(2 + (level - 1), 7);

    const sequence: GestureItem[] = [];
    for (let i = 0; i < sequenceLength; i++) {
      const prevId = i > 0 ? sequence[i - 1].id : null;
      const pool = availableGestures.filter((g) => g.id !== prevId);
      const next = pool[Math.floor(Math.random() * pool.length)] ?? availableGestures[0];
      sequence.push(next);
    }

    return { availableGestures, sequence };
  }

  /**
   * Extra solicitado: Memorama Calma (pares visuales)
   */
  static createMemoryDeck(level: number): MemoryCardEntity[] {
    const pairCount = level === 1 ? 3 : level === 2 ? 4 : level === 3 ? 6 : 8;
    const chosen = this.shuffle(ITEM_BANK).slice(0, pairCount);

    const cards: MemoryCardEntity[] = [];
    chosen.forEach((item) => {
      cards.push({
        uid: item.id + '-a',
        pairId: item.id,
        emoji: item.emoji,
        label: item.label,
        isFlipped: false,
        isMatched: false,
      });
      cards.push({
        uid: item.id + '-b',
        pairId: item.id,
        emoji: item.emoji,
        label: item.label,
        isFlipped: false,
        isMatched: false,
      });
    });

    return this.shuffle(cards);
  }
}
