import { MODULES, PATH_ALGOS, TOOLS, TSP_ALGOS } from '../lib/grid';
import { useAppContext } from '../context/AppContext';

function Card({ title, children }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-panel/90 p-4 shadow-glow">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.22em] text-white/70">{title}</h2>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function ToolButton({ active, label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full rounded-xl border px-3 py-2 text-left transition ${
        active
          ? 'border-accent bg-accent text-white'
          : 'border-white/10 bg-white/5 text-white/80 hover:border-white/20 hover:bg-white/10'
      }`}
    >
      {label}
    </button>
  );
}

export default function Sidebar() {
  const {
    moduleMode,
    setModuleMode,
    pathAlgorithms,
    setPathAlgorithms,
    tspAlgorithms,
    setTspAlgorithms,
    activeTool,
    setActiveTool,
    clearGrid,
    generateMaze,
    play,
    pause,
    stepForward,
    clearRun,
    speed,
    setSpeed,
    isPlaying,
    artifacts,
    nextPlacement,
  } = useAppContext();

  return (
    <aside className="flex h-full w-full max-w-[300px] flex-col gap-4 border-r border-white/10 bg-[#10162f] p-4">
      <header className="rounded-2xl border border-accent/40 bg-gradient-to-br from-panel via-panel to-[#1c2c59] p-4">
        <p className="text-xs uppercase tracking-[0.3em] text-accent/80">Interactive SRS Build</p>
        <h1 className="mt-2 text-2xl font-semibold text-white">The Algorithmic Colosseum</h1>
        <p className="mt-2 text-sm text-white/70">
          Compare algorithmic paradigms on the exact same battlefield.
        </p>
      </header>

      <Card title="Module Selector">
        <label className="block text-sm text-white/75">Module</label>
        <select
          value={moduleMode}
          onChange={(event) => setModuleMode(event.target.value)}
          className="w-full rounded-xl border border-white/10 bg-[#0f1b3d] px-3 py-2 text-white outline-none"
        >
          <option value={MODULES.PATHFINDING}>Pathfinding (Start to End)</option>
          <option value={MODULES.TSP}>TSP (Collect Artifacts)</option>
        </select>
      </Card>

      <Card title="Algorithm Configuration">
        {moduleMode === MODULES.PATHFINDING ? (
          <>
            <label className="flex items-center gap-3 text-sm text-white/80">
              <input
                type="checkbox"
                checked={pathAlgorithms[PATH_ALGOS.DIJKSTRA]}
                onChange={(event) =>
                  setPathAlgorithms((current) => ({
                    ...current,
                    [PATH_ALGOS.DIJKSTRA]: event.target.checked,
                  }))
                }
              />
              Dijkstra
            </label>
            <label className="flex items-center gap-3 text-sm text-white/80">
              <input
                type="checkbox"
                checked={pathAlgorithms[PATH_ALGOS.FLOYD]}
                onChange={(event) =>
                  setPathAlgorithms((current) => ({
                    ...current,
                    [PATH_ALGOS.FLOYD]: event.target.checked,
                  }))
                }
              />
              Floyd-Warshall
            </label>
          </>
        ) : (
          <>
            <label className="flex items-center gap-3 text-sm text-white/80">
              <input
                type="checkbox"
                checked={tspAlgorithms[TSP_ALGOS.GREEDY]}
                onChange={(event) =>
                  setTspAlgorithms((current) => ({
                    ...current,
                    [TSP_ALGOS.GREEDY]: event.target.checked,
                  }))
                }
              />
              Greedy Nearest Neighbor
            </label>
            <label className="flex items-center gap-3 text-sm text-white/80">
              <input
                type="checkbox"
                checked={tspAlgorithms[TSP_ALGOS.BACKTRACKING]}
                onChange={(event) =>
                  setTspAlgorithms((current) => ({
                    ...current,
                    [TSP_ALGOS.BACKTRACKING]: event.target.checked,
                  }))
                }
              />
              Backtracking
            </label>
          </>
        )}
      </Card>

      <Card title="Grid Tools">
        <ToolButton active={activeTool === TOOLS.WALL} label="Draw Walls" onClick={() => setActiveTool(TOOLS.WALL)} />
        <ToolButton active={activeTool === TOOLS.ERASE} label="Erase" onClick={() => setActiveTool(TOOLS.ERASE)} />
        {moduleMode === MODULES.PATHFINDING ? (
          <ToolButton
            active={activeTool === TOOLS.START_END}
            label={`Place Start/End (${nextPlacement})`}
            onClick={() => setActiveTool(TOOLS.START_END)}
          />
        ) : (
          <ToolButton
            active={activeTool === TOOLS.ARTIFACT}
            label={`Place Artifacts (${artifacts.length}/8)`}
            onClick={() => setActiveTool(TOOLS.ARTIFACT)}
          />
        )}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={clearGrid}
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/80"
          >
            Clear Grid
          </button>
          <button
            type="button"
            onClick={generateMaze}
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/80"
          >
            Random Maze
          </button>
        </div>
      </Card>

      <Card title="Playback Controls">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={play}
            className="rounded-xl bg-accent px-3 py-2 font-medium text-white"
          >
            {isPlaying ? 'Resume' : 'Play'}
          </button>
          <button
            type="button"
            onClick={pause}
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white/80"
          >
            Pause
          </button>
          <button
            type="button"
            onClick={stepForward}
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white/80"
          >
            Step
          </button>
          <button
            type="button"
            onClick={clearRun}
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white/80"
          >
            Reset
          </button>
        </div>

        <label className="block text-sm text-white/75">
          Animation Speed: <span className="text-white">{speed}x</span>
        </label>
        <input
          type="range"
          min="1"
          max="10"
          value={speed}
          onChange={(event) => setSpeed(Number(event.target.value))}
          className="w-full accent-accent"
        />
      </Card>
    </aside>
  );
}
