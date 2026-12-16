/**
 * Contrato para convertir un dato de una forma a otra.
 *
 * @typeParam TOrigen - Tipo que se recibe.
 * @typeParam TDestino - Tipo que se entrega.
 */
export interface Mapper<TOrigen, TDestino> {
  /**
   * Convierte el dato de origen.
   *
   * @param origen - Dato que se va a convertir.
   * @returns El dato convertido.
   */
  mapFrom(origen: TOrigen): TDestino;
}
