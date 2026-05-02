function search(payload) {
  const { matrix } = payload;
  const targetCount = matrix.length;
  const visited = new Set([0]);
  const route = [0];
  const best = { cost: Number.POSITIVE_INFINITY, route: [] };
  let permutationsChecked = 0;
  let branchesPruned = 0;
  let lastEmit = performance.now();

  function dfs(current, costSoFar) {
    if (costSoFar >= best.cost) {
      branchesPruned += 1;
      return;
    }

    if (route.length === targetCount) {
      const returnCost = matrix[current][0];
      if (!Number.isFinite(returnCost)) return;

      const total = costSoFar + returnCost;
      permutationsChecked += 1;

      if (total < best.cost) {
        best.cost = total;
        best.route = [...route, 0];
      }
    } else {
      for (let next = 1; next < targetCount; next += 1) {
        if (visited.has(next)) continue;
        const stepCost = matrix[current][next];
        if (!Number.isFinite(stepCost)) continue;

        visited.add(next);
        route.push(next);

        const now = performance.now();
        if (now - lastEmit > 24) {
          self.postMessage({
            type: 'progress',
            activeRoute: [...route],
            bestCost: best.cost,
            permutationsChecked,
            branchesPruned,
          });
          lastEmit = now;
        }

        dfs(next, costSoFar + stepCost);
        route.pop();
        visited.delete(next);
      }
    }
  }

  const startedAt = performance.now();
  dfs(0, 0);

  self.postMessage({
    type: 'complete',
    bestCost: best.cost,
    route: best.route,
    permutationsChecked,
    branchesPruned,
    duration: performance.now() - startedAt,
  });
}

self.onmessage = (event) => {
  search(event.data);
};
