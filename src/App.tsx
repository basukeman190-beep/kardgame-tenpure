import { Routes, Route, Navigate } from 'react-router-dom';
import HomePage from './pages/HomePage';
import CardEditorPage from './pages/CardEditorPage';
import PrintPage from './pages/PrintPage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/cards/new" element={<CardEditorPage />} />
      <Route path="/cards/:id/edit" element={<CardEditorPage />} />
      <Route path="/print" element={<PrintPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
