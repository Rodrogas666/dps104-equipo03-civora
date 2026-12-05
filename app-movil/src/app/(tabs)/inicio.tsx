import { router } from 'expo-router';

import { CreacionDeReportes } from '@/components/reportes/lista/CreacionDeReportes';
import { useReportes } from '@/context/ReportesContext';
import { useSesion } from '@/context/SesionContext';
import { rutaDetalleReporte, RUTAS_CIVORA } from '@/types/rutas';

export default function InicioScreen() {
  const { reportes, cargando, error, recargar } = useReportes();
  const { nombre, residencial, rol } = useSesion();
  const inicialUsuario = nombre.trim().charAt(0).toUpperCase() || 'V';

  return (
    <CreacionDeReportes
      nombreResidencial={residencial}
      inicialUsuario={inicialUsuario}
      rol={rol}
      reportes={reportes}
      cargando={cargando}
      error={error}
      alReintentar={() => void recargar()}
      alPresionarReportar={() => router.push(RUTAS_CIVORA.nuevoReporte)}
      alPresionarPerfil={() => router.push(RUTAS_CIVORA.perfil)}
      alSeleccionarReporte={(reporte) => router.push(rutaDetalleReporte(reporte.id))}
    />
  );
}
