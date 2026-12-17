import en from '../../../../public/assets/i18n/en.json';
import es from '../../../../public/assets/i18n/es.json';

/**
 * Rutas de todas las claves de un archivo de traducciones, como `productos.titulo`.
 */
const claves = (traducciones: object, prefijo = ''): string[] =>
  Object.entries(traducciones).flatMap(([clave, valor]) =>
    typeof valor === 'object' ? claves(valor, `${prefijo}${clave}.`) : [`${prefijo}${clave}`],
  );

describe('Traducciones', () => {
  it('el español y el inglés tienen las mismas claves', () => {
    expect(claves(en).sort()).toEqual(claves(es).sort());
  });

  it('ninguna traducción está vacía', () => {
    const vacias = [es, en].flatMap((idioma) =>
      claves(idioma).filter(
        (ruta) => !ruta.split('.').reduce<unknown>((nodo, parte) => (nodo as never)[parte], idioma),
      ),
    );

    expect(vacias).toEqual([]);
  });
});
