import { BrowserRouter, Routes, Route } from "react-router-dom";

import Beranda from "./pages/Beranda";
import TambahTugas from "./pages/TambahTugas";
import Riwayat from "./pages/Riwayat";
import Pengaturan from "./pages/Pengaturan";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Beranda />} />
        <Route path="/tambah-tugas" element={<TambahTugas />} />
        <Route path="/riwayat" element={<Riwayat />} />
        <Route path="/pengaturan" element={<Pengaturan />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;