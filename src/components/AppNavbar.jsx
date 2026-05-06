import { MODULES, PATH_ALGOS, TSP_ALGOS } from '../lib/grid';
import { useAppContext } from '../context/AppContext';
import { useSortingContext } from '../context/SortingContext';
import { SORT_META } from '../lib/algorithms/sorting';

function AlgoToggle({ label, color, checked, onChange }) {
  return (
    <label className="nav-algo-chip">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="algo-dot" style={{ background: color }} />
      <span>{label}</span>
    </label>
  );
}

export default function AppNavbar() {
  const {
    theme,
    setTheme,
    moduleMode,
    setModuleMode,
    pathAlgorithms,
    setPathAlgorithms,
    tspAlgorithms,
    setTspAlgorithms,
  } = useAppContext();
  const { enabledAlgos, setEnabledAlgos } = useSortingContext();

  const moduleOptions = [
    { value: MODULES.PATHFINDING, label: 'Pathfinding' },
    { value: MODULES.TSP, label: 'TSP' },
    { value: MODULES.SORTING, label: 'Sorting' },
    { value: MODULES.KNAPSACK, label: 'Knapsack' },
  ];

  const sortingItems = Object.keys(SORT_META).map((key) => ({
    key,
    label: SORT_META[key].label,
    checked: enabledAlgos[key],
    color: SORT_META[key].color,
    onChange: (checked) => setEnabledAlgos((prev) => ({ ...prev, [key]: checked })),
  }));

  const pathItems = [
    {
      key: PATH_ALGOS.DIJKSTRA,
      label: 'Dijkstra',
      checked: pathAlgorithms[PATH_ALGOS.DIJKSTRA],
      color: '#a855f7',
      onChange: (checked) => setPathAlgorithms((prev) => ({ ...prev, [PATH_ALGOS.DIJKSTRA]: checked })),
    },
    {
      key: PATH_ALGOS.ASTAR,
      label: 'A* Search',
      checked: pathAlgorithms[PATH_ALGOS.ASTAR],
      color: '#38bdf8',
      onChange: (checked) => setPathAlgorithms((prev) => ({ ...prev, [PATH_ALGOS.ASTAR]: checked })),
    },
    {
      key: PATH_ALGOS.FLOYD,
      label: 'Floyd-Warshall',
      checked: pathAlgorithms[PATH_ALGOS.FLOYD],
      color: '#3b82f6',
      onChange: (checked) => setPathAlgorithms((prev) => ({ ...prev, [PATH_ALGOS.FLOYD]: checked })),
    },
  ];

  const tspItems = [
    {
      key: TSP_ALGOS.GREEDY,
      label: 'Greedy Nearest Neighbor',
      checked: tspAlgorithms[TSP_ALGOS.GREEDY],
      color: '#f59e0b',
      onChange: (checked) => setTspAlgorithms((prev) => ({ ...prev, [TSP_ALGOS.GREEDY]: checked })),
    },
    {
      key: TSP_ALGOS.BACKTRACKING,
      label: 'Backtracking',
      checked: tspAlgorithms[TSP_ALGOS.BACKTRACKING],
      color: '#10b981',
      onChange: (checked) => setTspAlgorithms((prev) => ({ ...prev, [TSP_ALGOS.BACKTRACKING]: checked })),
    },
  ];

  const activeAlgoItems = moduleMode === MODULES.SORTING
    ? sortingItems
    : moduleMode === MODULES.PATHFINDING
      ? pathItems
      : moduleMode === MODULES.TSP
        ? tspItems
        : [];

  return (
    <header className="app-navbar">
      <div className="app-navbar-main">
        <div className="app-brand">
          <p className="app-brand-tag">DAA Algorithm Visualization</p>
          <h1 className="app-brand-title">The Algorithmic Colosseum</h1>
        </div>

        <nav className="app-module-nav" aria-label="Modules">
          {moduleOptions.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              onClick={() => setModuleMode(value)}
              className={`app-module-tab ${moduleMode === value ? 'app-module-tab--active' : ''}`}
            >
              {label}
            </button>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="theme-toggle"
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
        >
          {theme === 'dark' ? 'Light' : 'Dark'}
        </button>
      </div>

      <div className="app-navbar-sub">
        <div className="nav-sub-label">Algorithms</div>
        {activeAlgoItems.length > 0 ? (
          <div className="nav-algo-row">
            {activeAlgoItems.map((item) => (
              <AlgoToggle
                key={item.key}
                label={item.label}
                color={item.color}
                checked={item.checked}
                onChange={item.onChange}
              />
            ))}
          </div>
        ) : (
          <div className="nav-sub-note">
            Knapsack compares Greedy, Dynamic Programming, and Backtracking together.
          </div>
        )}
      </div>
    </header>
  );
}
