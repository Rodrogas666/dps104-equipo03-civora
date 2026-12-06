import { router } from 'expo-router';
import { useState } from 'react';

import { CreacionDeReportes } from '@/components/reportes/lista/CreacionDeReportes';
import { useReportes } from '@/context/ReportesContext';
import { useSesion } from '@/context/SesionContext';
import { rutaDetalleReporte, RUTAS_CIVORA } from '@/types/rutas';

export default function InicioScreen() {
  const { reportes, cargando, error, recargar } = useReportes();
  const { nombre, residencial, rol } = useSesion();
  const [recargando, setRecargando] = useState(false);
  const inicialUsuario = nombre.trim().charAt(0).toUpperCase() || 'V';

  const manejarRecargar = async () => {
    setRecargando(true);
    try {
      await recargar();
    } finally {
      setRecargando(false);
    }
  };

  return (
    <CreacionDeReportes
      nombreResidencial={residencial}
      inicialUsuario={inicialUsuario}
      rol={rol}
      reportes={reportes}
      cargando={cargando}
      recargando={recargando}
      error={error}
      alRecargar={() => void manejarRecargar()}
      alReintentar={() => void recargar()}
      alPresionarReportar={() => router.push(RUTAS_CIVORA.nuevoReporte)}
      alPresionarPerfil={() => router.push(RUTAS_CIVORA.perfil)}
      alSeleccionarReporte={(reporte) => router.push(rutaDetalleReporte(reporte.id))}
    />
  );
}
