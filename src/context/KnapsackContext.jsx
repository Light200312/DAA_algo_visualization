import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import {
  greedyKnapsackFrames,
  dpKnapsackFrames,
  btKnapsackFrames,
  KNAPSACK_PRESETS,
} from '../lib/algorithms/knapsack';
import { useAnimationLoop } from '../hooks/useAnimationLoop';

const KnapsackContext = createContext(null);

const DEFAULT_PRESET = 'classic';
const DEFAULT_LAYOUT = 'auto';

function cloneItems(items) {
  return items.map((item) => ({ ...item }));
}

function normalizeItem(item, index) {
  const fallbackName = `Item ${index + 1}`;
  return {
    name: item.name?.trim() || fallbackName,
    w: Math.max(1, Math.round(Number(item.w) || 1)),
    v: Math.max(0, Math.round(Number(item.v) || 0)),
  };
}

function makeInitialState() {
  return {
    greedy: { frameIndex: 0, frames: [], currentFrame: null, done: false },
    dp:     { frameIndex: 0, frames: [], currentFrame: null, done: false },
    bt:     { frameIndex: 0, frames: [], currentFrame: null, done: false },
  };
}

export function KnapsackProvider({ children }) {
  const [preset, setPreset] = useState(DEFAULT_PRESET);
  const [items, setItems] = useState(cloneItems(KNAPSACK_PRESETS[DEFAULT_PRESET].items));
  const [capacity, setCapacity] = useState(KNAPSACK_PRESETS[DEFAULT_PRESET].capacity);
  const [speed, setSpeed] = useState(5);
  const [isPlaying, setIsPlaying] = useState(false);
  const [algoStates, setAlgoStates] = useState(makeInitialState);
  const [hasRun, setHasRun] = useState(false);
  const [gridLayout, setGridLayout] = useState(DEFAULT_LAYOUT);

  // Frame queues in refs to avoid stale closures
  const queuesRef = useRef({ greedy: [], dp: [], bt: [] });

  const loadPreset = useCallback((key) => {
    const p = KNAPSACK_PRESETS[key];
    setPreset(key);
    setItems(cloneItems(p.items));
    setCapacity(p.capacity);
    setIsPlaying(false);
    setHasRun(false);
    queuesRef.current = { greedy: [], dp: [], bt: [] };
    setAlgoStates(makeInitialState());
  }, []);

  const stopAndResetBoards = useCallback(() => {
    setIsPlaying(false);
    setHasRun(false);
    queuesRef.current = { greedy: [], dp: [], bt: [] };
    setAlgoStates(makeInitialState());
  }, []);

  const updateCapacity = useCallback((value) => {
    setPreset('custom');
    setCapacity(Math.max(1, Math.round(Number(value) || 1)));
    stopAndResetBoards();
  }, [stopAndResetBoards]);

  const updateItem = useCallback((index, field, value) => {
    setPreset('custom');
    setItems((prev) => prev.map((item, itemIndex) => {
      if (itemIndex !== index) return item;
      if (field === 'name') {
        return { ...item, name: value };
      }
      const nextValue = field === 'w'
        ? Math.max(1, Math.round(Number(value) || 1))
        : Math.max(0, Math.round(Number(value) || 0));
      return { ...item, [field]: nextValue };
    }));
    stopAndResetBoards();
  }, [stopAndResetBoards]);

  const addItem = useCallback(() => {
    setPreset('custom');
    setItems((prev) => [
      ...prev,
      { name: `Item ${prev.length + 1}`, w: 1, v: 1 },
    ]);
    stopAndResetBoards();
  }, [stopAndResetBoards]);

  const removeItem = useCallback((index) => {
    setPreset('custom');
    setItems((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((_, itemIndex) => itemIndex !== index);
    });
    stopAndResetBoards();
  }, [stopAndResetBoards]);

  const play = useCallback(() => {
    const normalizedItems = items.map(normalizeItem);

    // Pre-compute all frames
    const gFrames = greedyKnapsackFrames(normalizedItems, capacity);
    const dFrames = dpKnapsackFrames(normalizedItems, capacity);
    const bFrames = btKnapsackFrames(normalizedItems, capacity);

    setItems(normalizedItems);

    queuesRef.current = {
      greedy: [...gFrames],
      dp:     [...dFrames],
      bt:     [...bFrames],
    };

    setAlgoStates({
      greedy: { frameIndex: 0, frames: gFrames, currentFrame: gFrames[0] ?? null, done: false },
      dp:     { frameIndex: 0, frames: dFrames, currentFrame: dFrames[0] ?? null, done: false },
      bt:     { frameIndex: 0, frames: bFrames, currentFrame: bFrames[0] ?? null, done: false },
    });

    setHasRun(true);
    setIsPlaying(true);
  }, [items, capacity]);

  const pause = useCallback(() => setIsPlaying(false), []);

  const reset = useCallback(() => {
    setIsPlaying(false);
    setHasRun(false);
    queuesRef.current = { greedy: [], dp: [], bt: [] };
    setAlgoStates(makeInitialState());
  }, []);

  // Animation loop — advance each algo by one frame per tick
  useAnimationLoop(isPlaying, () => {
    const queues = queuesRef.current;
    const keys = ['greedy', 'dp', 'bt'];
    const activeKeys = keys.filter((k) => queues[k] && queues[k].length > 0);

    if (activeKeys.length === 0) {
      setIsPlaying(false);
      return;
    }

    setAlgoStates((prev) => {
      const next = { ...prev };
      activeKeys.forEach((key) => {
        const q = queues[key];
        if (!q || q.length === 0) return;
        const frame = q.shift();
        const isDone = q.length === 0;
        next[key] = {
          ...prev[key],
          currentFrame: frame,
          done: isDone,
        };
        if (isDone) queues[key] = [];
      });
      return next;
    });
  }, speed);

  const value = useMemo(() => ({
    preset,
    items,
    capacity,
    setCapacity: updateCapacity,
    speed,
    setSpeed,
    isPlaying,
    algoStates,
    hasRun,
    gridLayout,
    setGridLayout,
    loadPreset,
    play,
    pause,
    reset,
    addItem,
    updateItem,
    removeItem,
    KNAPSACK_PRESETS,
  }), [
    preset, items, capacity, speed, isPlaying,
    algoStates, hasRun, gridLayout, loadPreset, play, pause, reset,
    updateCapacity, addItem, updateItem, removeItem,
  ]);

  return <KnapsackContext.Provider value={value}>{children}</KnapsackContext.Provider>;
}

export function useKnapsackContext() {
  const ctx = useContext(KnapsackContext);
  if (!ctx) throw new Error('useKnapsackContext must be used within KnapsackProvider');
  return ctx;
}
