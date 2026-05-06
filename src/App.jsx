import Sidebar from './components/Sidebar';
import AppNavbar from './components/AppNavbar';
import CanvasBoard from './components/CanvasBoard';
import SortingBoard from './components/SortingBoard';
import KnapsackBoard from './components/KnapsackBoard';
import { SortingProvider } from './context/SortingContext';
import { KnapsackProvider } from './context/KnapsackContext';
import { useAppContext } from './context/AppContext';
import { MODULES } from './lib/grid';

function MainContent() {
  const { moduleMode } = useAppContext();
  return (
    <main className="app-canvas">
      {moduleMode === MODULES.SORTING   && <SortingBoard />}
      {moduleMode === MODULES.KNAPSACK  && <KnapsackBoard />}
      {moduleMode !== MODULES.SORTING && moduleMode !== MODULES.KNAPSACK && <CanvasBoard />}
    </main>
  );
}

export default function App() {
  return (
    <SortingProvider>
      <KnapsackProvider>
        <div className="app-root">
          <AppNavbar />
          <div className="app-shell">
            <aside className="app-sidebar">
              <Sidebar />
            </aside>
            <div className="app-main">
              <MainContent />
            </div>
          </div>
        </div>
      </KnapsackProvider>
    </SortingProvider>
  );
}
