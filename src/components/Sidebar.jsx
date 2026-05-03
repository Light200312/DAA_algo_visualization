import { MODULES, PATH_ALGOS, TOOLS, TSP_ALGOS } from '../lib/grid';
import { useAppContext } from '../context/AppContext';

function Card({ title, children }) {
  return (
    <section className="sidebar-card">
      <h2 className="sidebar-card-title">{title}</h2>
      <div className="sidebar-card-body">{children}</div>
    </section>
  );
}

function ToolButton({ active, label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`tool-btn ${active ? 'tool-btn--active' : ''}`}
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
    <aside className="sidebar">
      <header className="sidebar-header">
        <p className="sidebar-tag">DAA Algorithm Visualization</p>
        <h1 className="sidebar-title">The Algorithmic Colosseum</h1>
        <p className="sidebar-subtitle">
          Compare algorithms on the exact same maze — side by side.
        </p>
      </header>

      <div className="sidebar-scroll">
        <Card title="Module">
          <select
            value={moduleMode}
            onChange={(event) => setModuleMode(event.target.value)}
            className="sidebar-select"
          >
            <option value={MODULES.PATHFINDING}>Pathfinding (Start → End)</option>
            <option value={MODULES.TSP}>TSP (Collect Artifacts)</option>
          </select>
        </Card>

        <Card title="Algorithms">
          {moduleMode === MODULES.PATHFINDING ? (
            <>
              <label className="algo-checkbox">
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
                <span className="algo-dot" style={{ background: '#a855f7' }} />
                Dijkstra
              </label>
              <label className="algo-checkbox">
                <input
                  type="checkbox"
                  checked={pathAlgorithms[PATH_ALGOS.ASTAR]}
                  onChange={(event) =>
                    setPathAlgorithms((current) => ({
                      ...current,
                      [PATH_ALGOS.ASTAR]: event.target.checked,
                    }))
                  }
                />
                <span className="algo-dot" style={{ background: '#38bdf8' }} />
                A* Search
              </label>
              <label className="algo-checkbox">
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
                <span className="algo-dot" style={{ background: '#3b82f6' }} />
                Floyd-Warshall
              </label>
            </>
          ) : (
            <>
              <label className="algo-checkbox">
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
              <label className="algo-checkbox">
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

        <Card title="Tools">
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
          <div className="sidebar-btn-row">
            <button type="button" onClick={clearGrid} className="sidebar-btn">
              Clear Grid
            </button>
            <button type="button" onClick={generateMaze} className="sidebar-btn">
              Generate Maze
            </button>
          </div>
        </Card>

        <Card title="Playback">
          <div className="sidebar-btn-row">
            <button type="button" onClick={play} className="sidebar-btn sidebar-btn--accent">
              {isPlaying ? 'Resume' : '▶ Play'}
            </button>
            <button type="button" onClick={pause} className="sidebar-btn">
              Pause
            </button>
          </div>
          <div className="sidebar-btn-row">
            <button type="button" onClick={stepForward} className="sidebar-btn">
              Step →
            </button>
            <button type="button" onClick={clearRun} className="sidebar-btn">
              Reset
            </button>
          </div>

          <label className="speed-label">
            Speed: <span className="speed-value">{speed}x</span>
          </label>
          <input
            type="range"
            min="1"
            max="10"
            value={speed}
            onChange={(event) => setSpeed(Number(event.target.value))}
            className="speed-slider"
          />
        </Card>
      </div>
    </aside>
  );
}
