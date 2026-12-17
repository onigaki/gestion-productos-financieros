/**
 * Variables del entorno de producción.
 */
export const environment = {
  /**
   * Indica si es la versión de producción.
   */
  production: true,
  /**
   * Prefijo de la API; es relativo para que el proxy o el mismo dominio la atiendan.
   */
  apiUrl: '/bp',
  /**
   * Autor que exige el contrato de la API; no es un secreto.
   */
  authorId: '1001',
};
