import { Route } from 'react-router';
import { AnaSayfa } from '../features/ana-sayfa/AnaSayfa';
import { Basarilar } from '../features/basarilar/Basarilar';
import { Firsatlar } from '../features/firsatlar/Firsatlar';
import { Kpi } from '../features/kpi/Kpi';
import { YolHaritasi } from '../features/yol-haritasi/YolHaritasi';

/** The panel screens, shared by a startup user and an admin's read-only view. */
export function panelRoutes() {
  return (
    <>
      <Route index element={<AnaSayfa />} />
      <Route path="yol-haritasi" element={<YolHaritasi />} />
      <Route path="kpi" element={<Kpi />} />
      <Route path="basarilar" element={<Basarilar />} />
      <Route path="firsatlar" element={<Firsatlar />} />
    </>
  );
}
