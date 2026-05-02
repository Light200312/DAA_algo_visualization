import Sidebar from './components/Sidebar';
import CanvasBoard from './components/CanvasBoard';
import AnalyticsDashboard from './components/AnalyticsDashboard';

export default function App() {
  return (
    <div className="grid min-h-screen grid-cols-[300px_minmax(0,1fr)] grid-rows-[minmax(0,1fr)_150px] bg-abyss text-white">
      <div className="row-span-2">
        <Sidebar />
      </div>
      <main className="min-h-0 min-w-0">
        <CanvasBoard />
      </main>
      <AnalyticsDashboard />
    </div>
  );
}
