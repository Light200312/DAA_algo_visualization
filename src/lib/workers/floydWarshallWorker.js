self.onmessage = (event) => {
  const { matrix, openNodes, startIndex, endIndex } = event.data;
  const size = matrix.length;

  // Replace Infinity with a large finite sentinel so arithmetic doesn't produce NaN
  const INF = 1e9;
  const dist = matrix.map((row) =>
    row.map((v) => (Number.isFinite(v) ? v : INF)),
  );

  // Predecessor matrix for path reconstruction.
  // next[i][j] = the first hop from i on the shortest path to j.
  // Initialise: if there is a direct edge i→j, next[i][j] = j; otherwise null.
  const next = Array.from({ length: size }, (_, i) =>
    Array.from({ length: size }, (_, j) => {
      if (i === j) return i;
      return dist[i][j] < INF ? j : null;
    }),
  );

  const startedAt = performance.now();

  for (let k = 0; k < size; k += 1) {
    for (let i = 0; i < size; i += 1) {
      if (dist[i][k] >= INF) continue;
      for (let j = 0; j < size; j += 1) {
        const throughK = dist[i][k] + dist[k][j];
        if (throughK < dist[i][j]) {
          dist[i][j] = throughK;
          next[i][j] = next[i][k]; // route i→j now goes through k first
        }
      }
    }
  }

  const duration = performance.now() - startedAt;

  // ── Centrality heatmap ──────────────────────────────────
  const centrality = openNodes.map((node, index) => {
    let total = 0;
    let count = 0;
    for (let j = 0; j < size; j += 1) {
      if (index !== j && dist[index][j] < INF) {
        total += dist[index][j];
        count += 1;
      }
    }
    return {
      ...node,
      score: count > 0 ? total / count : Number.POSITIVE_INFINITY,
    };
  });

  // ── Path reconstruction ─────────────────────────────────
  let pathIndices = [];
  const rawCost =
    startIndex !== null && endIndex !== null ? dist[startIndex][endIndex] : INF;

  if (startIndex !== null && endIndex !== null && rawCost < INF) {
    let cur = startIndex;
    pathIndices.push(cur);
    while (cur !== endIndex) {
      cur = next[cur][endIndex];
      if (cur === null) { pathIndices = []; break; } // safety guard
      pathIndices.push(cur);
    }
  }

  self.postMessage({
    duration,
    centrality,
    pathCost: rawCost < INF ? rawCost : Number.POSITIVE_INFINITY,
    explored: size,
    pathIndices, // array of openNodes indices forming the shortest path
    // Visit order: cells sorted by avg distance (most central first) for animation
    visitOrder: centrality
      .map((node, idx) => ({ ...node, idx }))
      .filter((n) => Number.isFinite(n.score))
      .sort((a, b) => a.score - b.score)
      .map((n) => n.idx),
  });
};
