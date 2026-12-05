export type EstadoPermiso = 'sin-decidir' | 'concedido' | 'negado' | 'negado-definitivo';

export interface PermisoNativo {
  estado: EstadoPermiso;
  pedir: () => Promise<void>;
  abrirAjustes: () => void;
}
