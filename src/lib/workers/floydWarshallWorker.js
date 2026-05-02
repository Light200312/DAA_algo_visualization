self.onmessage = (event) => {
  const { matrix, openNodes, startIndex, endIndex } = event.data;
  const size = matrix.length;
  const dist = matrix.map((row) => [...row]);

  const startedAt = performance.now();
  for (let k = 0; k < size; k += 1) {
    for (let i = 0; i < size; i += 1) {
      for (let j = 0; j < size; j += 1) {
        const throughK = dist[i][k] + dist[k][j];
        if (throughK < dist[i][j]) {
          dist[i][j] = throughK;
        }
      }
    }
  }

  const centrality = openNodes.map((node, index) => {
    let total = 0;
    let count = 0;
    for (let j = 0; j < size; j += 1) {
      if (index !== j && Number.isFinite(dist[index][j])) {
        total += dist[index][j];
        count += 1;
      }
    }

    return {
      ...node,
      score: count > 0 ? total / count : Number.POSITIVE_INFINITY,
    };
  });

  self.postMessage({
    completedAt: performance.now(),
    duration: performance.now() - startedAt,
    centrality,
    pathCost:
      startIndex !== null && endIndex !== null && Number.isFinite(dist[startIndex][endIndex])
        ? dist[startIndex][endIndex]
        : Number.POSITIVE_INFINITY,
    explored: size,
  });
};
