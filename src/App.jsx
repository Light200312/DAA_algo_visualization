import Sidebar from './components/Sidebar';
import CanvasBoard from './components/CanvasBoard';
import SortingBoard from './components/SortingBoard';
import { SortingProvider } from './context/SortingContext';
import { useAppContext } from './context/AppContext';
import { MODULES } from './lib/grid';

function MainContent() {
  const { moduleMode } = useAppContext();
  return (
    <main className="app-canvas">
      {moduleMode === MODULES.SORTING ? <SortingBoard /> : <CanvasBoard />}
    </main>
  );
}

export default function App() {
  return (
    <SortingProvider>
      <div className="app-shell">
        <aside className="app-sidebar">
          <Sidebar />
        </aside>
        <div className="app-main">
          <MainContent />
        </div>
      </div>
    </SortingProvider>
  );
}
