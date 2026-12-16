import { ListaProductoMapper } from './lista-producto.mapper';
import { ProductoMapper } from './producto.mapper';

const entity = {
  id: 'trj-crd',
  name: 'Tarjeta',
  description: 'Tarjeta de consumo',
  logo: 'logo.png',
  date_release: '2027-02-01T00:00:00.000+00:00',
  date_revision: '2028-02-01T00:00:00.000+00:00',
};

describe('ProductoMapper', () => {
  const mapper = new ProductoMapper();

  it('convierte la entidad de la API en modelo, sin la hora en las fechas', () => {
    expect(mapper.mapFrom(entity)).toEqual({
      id: 'trj-crd',
      nombre: 'Tarjeta',
      descripcion: 'Tarjeta de consumo',
      logo: 'logo.png',
      fechaLiberacion: '2027-02-01',
      fechaRevision: '2028-02-01',
    });
  });

  it('convierte la petición al formato que espera la API', () => {
    expect(mapper.mapRequestFrom(mapper.mapFrom(entity))).toEqual({
      body: { ...entity, date_release: '2027-02-01', date_revision: '2028-02-01' },
    });
  });

  it('convierte una lista de entidades', () => {
    expect(new ListaProductoMapper().mapFrom([entity])).toEqual([mapper.mapFrom(entity)]);
  });
});
