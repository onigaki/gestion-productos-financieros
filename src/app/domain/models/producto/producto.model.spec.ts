import { ProductoModel } from './producto.model';

describe('ProductoModel', () => {
  it('conserva los datos con los que se construye', () => {
    const data = {
      id: 'trj-crd',
      nombre: 'Tarjeta',
      descripcion: 'Tarjeta de consumo',
      logo: 'logo.png',
      fechaLiberacion: '2027-02-01',
      fechaRevision: '2028-02-01',
    };

    expect(new ProductoModel(data)).toEqual(data);
  });
});
