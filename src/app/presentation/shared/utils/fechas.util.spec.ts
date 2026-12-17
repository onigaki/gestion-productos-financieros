import { aFechaTexto, sumarUnAnio } from './fechas.util';

describe('fechas', () => {
  it('formatea la fecha local sin hora', () => {
    expect(aFechaTexto(new Date(2027, 0, 5, 23, 59))).toBe('2027-01-05');
  });

  it.each([
    ['2027-03-15', '2028-03-15'],
    ['2028-02-29', '2029-02-28'],
    ['', ''],
  ])('un año después de "%s" es "%s"', (fecha, esperada) => {
    expect(sumarUnAnio(fecha)).toBe(esperada);
  });
});
