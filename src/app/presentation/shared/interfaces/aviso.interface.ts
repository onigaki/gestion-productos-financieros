import { TipoAviso } from '../types';

/**
 * Aviso breve que confirma una acción terminada.
 */
export interface Aviso {
  /**
   * Identificador único; permite animar de nuevo un aviso que reemplaza a otro.
   */
  id: number;
  /**
   * Acción confirmada.
   */
  tipo: TipoAviso;
  /**
   * Clave de traducción del mensaje.
   */
  clave: string;
  /**
   * Valores que completan el mensaje.
   */
  parametros?: object;
}
