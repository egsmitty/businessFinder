import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Search from './pages/Search';
import Leads from './pages/Leads';

export default function App() {
  return (
    <div className="app">
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Search />} />
          <Route path="/leads" element={<Leads />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
