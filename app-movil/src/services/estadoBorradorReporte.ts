import type { CategoriaReporte, EstadoReporte } from '@/types/reportes';

export interface ResumenReporteEnviado {
  codigo: string;
  categoria: CategoriaReporte;
  titulo: string;
  ubicacion: string;
  fechaHora: string;
  estado: EstadoReporte;
}

type ListenerUbicacion = (ubicacion: string) => void;
type ListenerReporteEnviado = (reporte: ResumenReporteEnviado) => void;

// Sin ubicación al empezar: el usuario debe usar el GPS o escribirla (es obligatoria).
const UBICACION_INICIAL = '';

/** Coordenadas del GPS. Son opcionales: si la dirección se escribe a mano, no hay. */
export interface CoordenadasBorrador {
  latitud: number;
  longitud: number;
}

let ubicacionActual = UBICACION_INICIAL;
let coordenadasActuales: CoordenadasBorrador | null = null;
let contadorReportes = 248;

let ultimoReporteEnviado: ResumenReporteEnviado = {
  codigo: 'REPORTE #0248',
  categoria: 'bache',
  titulo: 'Bache · Pasaje 5',
  ubicacion: 'Pasaje 5, Polígono C',
  fechaHora: '16 nov 2026 · 08:40',
  estado: 'pendiente',
};

const listenersUbicacion = new Set<ListenerUbicacion>();
const listenersReporteEnviado = new Set<ListenerReporteEnviado>();

const ETIQUETA_CATEGORIA: Record<CategoriaReporte, string> = {
  bache: 'Bache',
  basura: 'Basura',
  alumbrado: 'Alumbrado',
  otro: 'Otro',
};

export function obtenerUbicacionBorrador(): string {
  return ubicacionActual;
}

/**
 * Guarda la dirección (texto) y, si vienen del GPS, sus coordenadas.
 * Llamarla solo con el texto borra las coordenadas anteriores.
 */
export function actualizarUbicacionBorrador(
  nuevaUbicacion: string,
  coordenadas: CoordenadasBorrador | null = null
): void {
  ubicacionActual = nuevaUbicacion;
  coordenadasActuales = coordenadas;
  listenersUbicacion.forEach((listener) => listener(nuevaUbicacion));
}

export function obtenerCoordenadasBorrador(): CoordenadasBorrador | null {
  return coordenadasActuales;
}

export function suscribirUbicacionBorrador(listener: ListenerUbicacion): () => void {
  listenersUbicacion.add(listener);
  return () => {
    listenersUbicacion.delete(listener);
  };
}

/** Devuelve la ubicación del borrador a su valor inicial (tras enviar un reporte). */
export function reiniciarUbicacionBorrador(): void {
  // Sin coordenadas: se reinician junto con el texto.
  actualizarUbicacionBorrador(UBICACION_INICIAL);
}

export function obtenerUltimoReporteEnviado(): ResumenReporteEnviado {
  return ultimoReporteEnviado;
}

export function registrarReporteEnviado(
  categoria: CategoriaReporte,
  ubicacion: string
): ResumenReporteEnviado {
  const parteCorta = ubicacion.split(',')[0]?.trim() || 'Residencial';
  const codigo = `REPORTE #${String(contadorReportes).padStart(4, '0')}`;
  contadorReportes += 1;

  ultimoReporteEnviado = {
    codigo,
    categoria,
    titulo: `${ETIQUETA_CATEGORIA[categoria]} · ${parteCorta}`,
    ubicacion: ubicacion || 'Residencial Las Palmas',
    fechaHora: '16 nov 2026 · 08:40',
    estado: 'pendiente',
  };

  listenersReporteEnviado.forEach((listener) => listener(ultimoReporteEnviado));
  return ultimoReporteEnviado;
}

export function suscribirUltimoReporteEnviado(listener: ListenerReporteEnviado): () => void {
  listenersReporteEnviado.add(listener);
  return () => {
    listenersReporteEnviado.delete(listener);
  };
}
