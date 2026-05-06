/**
 * Knapsack algorithm frame generators.
 * Each function returns an array of "frames" that describe the state at each step.
 *
 * Frame types:
 *  Greedy:      { type: 'greedy', items, currentIdx, takenItems, weight, value, log }
 *  DP:          { type: 'dp', table, activeCell, solutionCells, phase, log }
 *  Backtracking:{ type: 'bt', tree, bestValue, bestItems, log }
 */

export const KNAPSACK_PRESETS = {
  classic: {
    label: 'Classic',
    items: [
      { name: 'Laptop', w: 4, v: 5 },
      { name: 'Camera', w: 3, v: 4 },
      { name: 'Watch',  w: 1, v: 3 },
      { name: 'Book',   w: 2, v: 2 },
      { name: 'Phone',  w: 1, v: 4 },
    ],
    capacity: 8,
  },
  tricky: {
    label: 'Tricky',
    items: [
      { name: 'ItemA', w: 2, v: 3 },
      { name: 'ItemB', w: 3, v: 4 },
      { name: 'ItemC', w: 4, v: 5 },
      { name: 'ItemD', w: 1, v: 2 },
      { name: 'ItemE', w: 5, v: 6 },
    ],
    capacity: 8,
  },
  tight: {
    label: 'Tight Fit',
    items: [
      { name: 'Ruby',   w: 1, v: 5 },
      { name: 'Gold',   w: 3, v: 7 },
      { name: 'Silver', w: 2, v: 4 },
      { name: 'Bronze', w: 4, v: 6 },
      { name: 'Pearl',  w: 2, v: 5 },
    ],
    capacity: 7,
  },
  adventure: {
    label: 'Adventure',
    items: [
      { name: 'Sword',  w: 3, v: 6 },
      { name: 'Shield', w: 2, v: 4 },
      { name: 'Potion', w: 1, v: 3 },
      { name: 'Map',    w: 1, v: 2 },
      { name: 'Ring',   w: 2, v: 5 },
      { name: 'Gem',    w: 4, v: 7 },
    ],
    capacity: 9,
  },
};

// ─── Greedy (Fractional) ──────────────────────────────────────────────────────
export function greedyKnapsackFrames(items, capacity) {
  const frames = [];
  // Sort by value/weight ratio descending
  const sorted = items
    .map((it, i) => ({ ...it, origIdx: i, ratio: it.v / it.w }))
    .sort((a, b) => b.ratio - a.ratio);

  const takenItems = []; // { name, w, v, fraction }
  let weight = 0;
  let value = 0;

  // Initial frame
  frames.push({
    type: 'greedy',
    phase: 'sort',
    sorted,
    currentIdx: -1,
    takenItems: [],
    weight: 0,
    value: 0,
    log: `Sorted ${items.length} items by v/w ratio ↓`,
  });

  for (let i = 0; i < sorted.length; i += 1) {
    const it = sorted[i];
    const remCap = capacity - weight;

    if (remCap <= 0) {
      frames.push({
        type: 'greedy',
        phase: 'skip',
        sorted,
        currentIdx: i,
        takenItems: [...takenItems],
        weight,
        value,
        log: `Bag full — skip ${it.name}`,
      });
      continue;
    }

    if (it.w <= remCap) {
      // Take fully
      weight += it.w;
      value += it.v;
      takenItems.push({ ...it, fraction: 1 });
      frames.push({
        type: 'greedy',
        phase: 'take',
        sorted,
        currentIdx: i,
        takenItems: [...takenItems],
        weight,
        value,
        log: `✓ Took ${it.name} fully (ratio ${it.ratio.toFixed(2)})`,
      });
    } else {
      // Take fraction
      const frac = remCap / it.w;
      value += frac * it.v;
      weight += remCap;
      takenItems.push({ ...it, fraction: frac });
      frames.push({
        type: 'greedy',
        phase: 'partial',
        sorted,
        currentIdx: i,
        takenItems: [...takenItems],
        weight,
        value,
        log: `~ ${(frac * 100).toFixed(0)}% of ${it.name} (bag now full)`,
      });
    }
  }

  frames.push({
    type: 'greedy',
    phase: 'done',
    sorted,
    currentIdx: -1,
    takenItems: [...takenItems],
    weight,
    value,
    log: `Done! Value = ${value.toFixed(2)}, Weight = ${weight.toFixed(2)}`,
  });

  return frames;
}

// ─── Dynamic Programming (0/1) ────────────────────────────────────────────────
export function dpKnapsackFrames(items, capacity) {
  const n = items.length;
  const W = capacity;
  const frames = [];

  // Build full DP table first (for reference), then replay with frames
  const dp = Array.from({ length: n + 1 }, () => new Array(W + 1).fill(0));

  // Initial frame — empty table
  frames.push({
    type: 'dp',
    phase: 'init',
    table: dp.map((r) => [...r]),
    activeCell: null,
    solutionCells: [],
    selectedItems: [],
    log: `DP table: ${n + 1} rows × ${W + 1} cols`,
  });

  for (let i = 1; i <= n; i += 1) {
    const it = items[i - 1];
    for (let w = 0; w <= W; w += 1) {
      if (it.w > w) {
        dp[i][w] = dp[i - 1][w];
      } else {
        const withIt = dp[i - 1][w - it.w] + it.v;
        const without = dp[i - 1][w];
        dp[i][w] = Math.max(without, withIt);
      }

      frames.push({
        type: 'dp',
        phase: 'fill',
        table: dp.map((r) => [...r]),
        activeCell: { i, w },
        solutionCells: [],
        selectedItems: [],
        log:
          it.w > w
            ? `i=${i}(${it.name}) w=${w}: too heavy → copy ${dp[i - 1][w]}`
            : `i=${i} w=${w}: take(${dp[i - 1][w - it.w] + it.v}) vs skip(${dp[i - 1][w]}) → ${dp[i][w]}`,
      });
    }
  }

  // Backtrack to find selected items
  const solutionCells = [];
  const selectedItems = [];
  let w = W;
  for (let i = n; i >= 1; i -= 1) {
    if (dp[i][w] !== dp[i - 1][w]) {
      solutionCells.push({ i, w });
      selectedItems.push(items[i - 1].name);
      w -= items[i - 1].w;
    }
  }

  frames.push({
    type: 'dp',
    phase: 'done',
    table: dp.map((r) => [...r]),
    activeCell: null,
    solutionCells,
    selectedItems,
    log: `Optimal = ${dp[n][W]}. Items: [${selectedItems.join(', ')}]`,
  });

  return frames;
}

// ─── Backtracking (0/1) with tree ────────────────────────────────────────────
export function btKnapsackFrames(items, capacity) {
  const frames = [];
  const n = items.length;

  // Upper-bound function (fractional relaxation)
  function bound(idx, remCap, curVal) {
    let b = curVal;
    let c = remCap;
    // Use remaining items sorted by ratio
    const remaining = items
      .slice(idx)
      .map((it, j) => ({ ...it, oi: idx + j }))
      .sort((a, x) => x.v / x.w - a.v / a.w);
    for (const it of remaining) {
      if (c <= 0) break;
      if (it.w <= c) {
        b += it.v;
        c -= it.w;
      } else {
        b += (c / it.w) * it.v;
        c = 0;
      }
    }
    return b;
  }

  // Tree nodes: { id, parentId, label, type, depth, value, weight, pruned, best }
  let nodeId = 0;
  const tree = [];
  let bestValue = 0;
  let bestItems = [];

  function addNode(parentId, label, type, depth, value, weight) {
    const id = nodeId;
    nodeId += 1;
    tree.push({ id, parentId, label, type, depth, value, weight, pruned: false, best: false });
    return id;
  }

  // Root node
  const rootId = addNode(null, 'Start', 'root', 0, 0, 0);

  function bt(idx, remCap, curVal, curItems, parentId, depth) {
    if (curVal > bestValue) {
      bestValue = curVal;
      bestItems = [...curItems];
      // Mark best on current node
      const node = tree.find((n) => n.id === parentId);
      if (node) node.best = true;
      frames.push({
        type: 'bt',
        phase: 'best',
        tree: tree.map((n) => ({ ...n })),
        bestValue,
        bestItems: [...bestItems],
        log: `★ New best = ${bestValue} [${bestItems.join(', ')}]`,
      });
    }

    if (idx >= n || remCap <= 0) return;

    const ub = bound(idx, remCap, curVal);
    if (ub <= bestValue) {
      const node = tree.find((n) => n.id === parentId);
      if (node) node.pruned = true;
      frames.push({
        type: 'bt',
        phase: 'prune',
        tree: tree.map((n) => ({ ...n })),
        bestValue,
        bestItems: [...bestItems],
        log: `✗ Prune: bound=${ub.toFixed(1)} ≤ best=${bestValue}`,
      });
      return;
    }

    const it = items[idx];

    // Include branch
    if (remCap >= it.w) {
      const inclId = addNode(parentId, `+${it.name}`, 'include', depth + 1, curVal + it.v, capacity - remCap + it.w);
      frames.push({
        type: 'bt',
        phase: 'include',
        tree: tree.map((n) => ({ ...n })),
        bestValue,
        bestItems: [...bestItems],
        activeNodeId: inclId,
        log: `Include ${it.name} → val=${curVal + it.v}, cap left=${remCap - it.w}`,
      });
      bt(idx + 1, remCap - it.w, curVal + it.v, [...curItems, it.name], inclId, depth + 1);
    }

    // Exclude branch
    const exclId = addNode(parentId, `-${it.name}`, 'exclude', depth + 1, curVal, capacity - remCap);
    frames.push({
      type: 'bt',
      phase: 'exclude',
      tree: tree.map((n) => ({ ...n })),
      bestValue,
      bestItems: [...bestItems],
      activeNodeId: exclId,
      log: `Exclude ${it.name}`,
    });
    bt(idx + 1, remCap, curVal, [...curItems], exclId, depth + 1);
  }

  frames.push({
    type: 'bt',
    phase: 'start',
    tree: tree.map((n) => ({ ...n })),
    bestValue: 0,
    bestItems: [],
    activeNodeId: rootId,
    log: 'Starting backtracking search…',
  });

  bt(0, capacity, 0, [], rootId, 0);

  // Final frame
  frames.push({
    type: 'bt',
    phase: 'done',
    tree: tree.map((n) => ({ ...n })),
    bestValue,
    bestItems: [...bestItems],
    log: `✓ Optimal = ${bestValue} [${bestItems.join(', ')}]`,
  });

  return frames;
}
