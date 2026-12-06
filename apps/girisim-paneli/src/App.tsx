import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { Styleguide } from './routes/Styleguide';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/styleguide" element={<Styleguide />} />
        <Route path="*" element={<Navigate to="/styleguide" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
