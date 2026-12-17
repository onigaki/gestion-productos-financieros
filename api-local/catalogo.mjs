/**
 * Productos de ejemplo con los que arranca la API.
 *
 * @remarks
 * Los datos son ficticios. Cada grupo usa uno de los iconos incluidos en la aplicación y los
 * productos se intercalan por grupo para que el listado no quede ordenado por tipo.
 *
 * @packageDocumentation
 */

import { sumarUnAnio } from './validacion.mjs';

/**
 * Productos por icono: identificador, nombre y descripción.
 */
const GRUPOS = {
  'tarjeta-credito': [
    ['trj-crd', 'Tarjeta de crédito', 'Tarjeta de consumo bajo la modalidad de crédito'],
    ['trj-clas', 'Tarjeta de crédito Clásica', 'Cupo inicial para compras del día a día'],
    ['trj-oro', 'Tarjeta de crédito Oro', 'Mayor cupo y seguro de compras incluido'],
    ['trj-plat', 'Tarjeta de crédito Platinum', 'Acceso a salas VIP y asistencia en viajes'],
    ['trj-blk', 'Tarjeta de crédito Black', 'Beneficios exclusivos y atención personalizada'],
    ['trj-emp', 'Tarjeta empresarial', 'Tarjeta de crédito para gastos de la empresa'],
    ['trj-viaj', 'Tarjeta Viajero', 'Acumula millas por cada compra en el exterior'],
    ['trj-cash', 'Tarjeta Cashback', 'Devuelve un porcentaje de cada compra al mes'],
    ['trj-univ', 'Tarjeta Universitaria', 'Primer crédito para estudiantes con cupo bajo'],
    ['trj-pyme', 'Tarjeta de crédito Pyme', 'Financia compras de pequeñas empresas'],
    ['trj-cor', 'Tarjeta Corporativa', 'Control de gastos de viaje del personal'],
    ['trj-vrt', 'Tarjeta de crédito Virtual', 'Compras en línea con número temporal seguro'],
    ['trj-cmb', 'Tarjeta Combustible', 'Descuentos en estaciones de servicio afiliadas'],
    ['trj-sal', 'Tarjeta Salud', 'Pagos en farmacias y clínicas a plazos sin interés'],
    ['trj-mil', 'Tarjeta Millas Plus', 'Duplica las millas en aerolíneas aliadas'],
    ['trj-dig', 'Tarjeta Digital', 'Tarjeta sin plástico que se gestiona desde el móvil'],
    ['trj-adi', 'Tarjeta adicional', 'Comparte el cupo con un familiar autorizado'],
  ],
  'tarjeta-debito': [
    ['trj-deb', 'Tarjeta de débito', 'Tarjeta para pagar con el saldo de la cuenta'],
    ['trj-pre', 'Tarjeta prepago', 'Tarjeta recargable sin cuenta asociada'],
    ['deb-jov', 'Tarjeta de débito Joven', 'Sin costo de mantenimiento hasta los 25 años'],
    ['deb-emp', 'Tarjeta de débito Empresarial', 'Retiros y pagos con la cuenta de la empresa'],
    ['deb-int', 'Tarjeta de débito Internacional', 'Retiros en cajeros de todo el mundo'],
    ['deb-cnt', 'Tarjeta de débito sin contacto', 'Pagos rápidos acercando la tarjeta al lector'],
    ['deb-vrt', 'Tarjeta de débito Virtual', 'Pagos en línea directamente desde la cuenta'],
    ['pre-reg', 'Tarjeta de regalo', 'Monto prepagado para obsequiar en cualquier ocasión'],
    ['pre-via', 'Tarjeta prepago Viajes', 'Carga dólares o euros antes de viajar'],
    ['pre-nom', 'Tarjeta prepago de nómina', 'Recibe el sueldo sin abrir una cuenta'],
    ['pre-ado', 'Tarjeta prepago Adolescentes', 'Mesada controlada por los padres desde la app'],
    ['pre-trn', 'Tarjeta prepago Transporte', 'Pago del transporte público con recarga en línea'],
  ],
  'cuenta-ahorros': [
    ['cta-aho', 'Cuenta de ahorros', 'Cuenta que genera intereses sobre el saldo'],
    ['cta-met', 'Cuenta de ahorro programado', 'Ahorro mensual con una meta definida'],
    ['aho-inf', 'Cuenta de ahorro Infantil', 'Primera cuenta para menores con un tutor'],
    ['aho-jov', 'Cuenta de ahorro Joven', 'Sin monto mínimo de apertura para jóvenes'],
    ['aho-dig', 'Cuenta de ahorro Digital', 'Apertura en minutos desde el teléfono'],
    ['aho-viv', 'Ahorro para vivienda', 'Acumula la entrada para comprar una casa'],
    ['aho-edu', 'Ahorro educativo', 'Reserva fondos para estudios universitarios'],
    ['aho-jub', 'Ahorro para la jubilación', 'Aportes periódicos para el retiro'],
    ['aho-vac', 'Ahorro para vacaciones', 'Separa dinero cada mes para el próximo viaje'],
    ['aho-dol', 'Cuenta de ahorro en dólares', 'Protege el ahorro en moneda extranjera'],
    ['aho-eur', 'Cuenta de ahorro en euros', 'Ahorro en euros con intereses mensuales'],
    ['aho-mig', 'Ahorro para migrantes', 'Recibe remesas del exterior sin comisiones'],
    ['aho-nav', 'Ahorro navideño', 'Ahorro con retiro disponible en diciembre'],
    ['aho-emg', 'Fondo de emergencia', 'Reserva líquida para imprevistos del hogar'],
    ['aho-sen', 'Cuenta de ahorro Senior', 'Beneficios para clientes mayores de 65 años'],
    ['aho-prm', 'Cuenta de ahorro Premium', 'Tasa preferencial para saldos altos'],
    ['aho-gru', 'Ahorro grupal', 'Cuenta compartida para metas entre amigos'],
  ],
  'cuenta-corriente': [
    ['cta-cor', 'Cuenta corriente', 'Cuenta para manejar pagos y cheques'],
    ['cta-nom', 'Cuenta de nómina', 'Cuenta para recibir el sueldo sin costo'],
    ['cor-pym', 'Cuenta corriente Pyme', 'Pagos a proveedores y cobros de clientes'],
    ['cor-emp', 'Cuenta corriente Empresarial', 'Gestión de tesorería para grandes empresas'],
    ['cor-pro', 'Cuenta corriente Profesional', 'Pensada para profesionales independientes'],
    ['cor-prm', 'Cuenta corriente Premium', 'Sobregiro preaprobado y chequera sin costo'],
    ['cor-dig', 'Cuenta corriente Digital', 'Operaciones sin papeles desde la banca en línea'],
    ['cor-ong', 'Cuenta para fundaciones', 'Cuenta para organizaciones sin fines de lucro'],
    ['cor-con', 'Cuenta de condominio', 'Administra las alícuotas de un edificio'],
    ['cor-rec', 'Cuenta recaudadora', 'Concentra cobros de varios puntos de venta'],
    ['cor-gar', 'Cuenta en garantía', 'Custodia fondos hasta cumplir un contrato'],
    ['cor-mul', 'Cuenta multimoneda', 'Opera en dólares, euros y pesos en una sola cuenta'],
    ['cor-agr', 'Cuenta corriente Agrícola', 'Cobros y pagos para productores del campo'],
  ],
  prestamo: [
    ['prs-con', 'Préstamo de consumo', 'Crédito para gastos personales a plazo fijo'],
    ['prs-viv', 'Préstamo de vivienda', 'Crédito hipotecario para compra de casa'],
    ['prs-aut', 'Crédito automotriz', 'Financia un vehículo nuevo o usado'],
    ['prs-edu', 'Crédito educativo', 'Paga matrículas y estudios de posgrado'],
    ['prs-pym', 'Crédito Pyme', 'Capital para hacer crecer un pequeño negocio'],
    ['prs-mic', 'Microcrédito', 'Montos pequeños para emprendedores'],
    ['prs-agr', 'Crédito agrícola', 'Financia siembras, cosechas y maquinaria'],
    ['prs-rem', 'Crédito de remodelación', 'Mejoras y ampliaciones del hogar'],
    ['prs-cnv', 'Consolidación de deudas', 'Une varias deudas en una sola cuota'],
    ['prs-ade', 'Adelanto de nómina', 'Anticipo del sueldo con descuento automático'],
    ['prs-ver', 'Crédito verde', 'Financia paneles solares y eficiencia energética'],
    ['prs-mot', 'Crédito para motocicleta', 'Cuotas fijas para comprar una moto'],
    ['prs-sal', 'Crédito de salud', 'Cubre tratamientos y cirugías programadas'],
    ['prs-via', 'Crédito para viajes', 'Financia pasajes y paquetes turísticos'],
    ['prs-ter', 'Crédito para terreno', 'Compra de un lote para construir'],
    ['prs-cap', 'Capital de trabajo', 'Liquidez para inventario y operación'],
    ['prs-lea', 'Leasing de maquinaria', 'Arrendamiento con opción de compra'],
    ['prs-pre', 'Préstamo prendario', 'Crédito con garantía de joyas u objetos'],
    ['prs-exp', 'Financiamiento de exportaciones', 'Anticipo para envíos al exterior'],
    ['prs-lin', 'Línea de crédito rotativa', 'Cupo que se renueva a medida que se paga'],
    ['prs-seg', 'Préstamo de segunda vivienda', 'Hipoteca para una casa de descanso'],
  ],
  inversion: [
    ['inv-plz', 'Depósito a plazo', 'Inversión con una tasa pactada por un plazo'],
    ['inv-fon', 'Fondo de inversión', 'Inversión colectiva administrada por expertos'],
    ['inv-090', 'Depósito a plazo 90 días', 'Tasa fija con liquidez trimestral'],
    ['inv-180', 'Depósito a plazo 180 días', 'Mejor tasa a cambio de un plazo semestral'],
    ['inv-360', 'Depósito a plazo 360 días', 'Rendimiento anual garantizado'],
    ['inv-rfj', 'Fondo de renta fija', 'Invierte en bonos de bajo riesgo'],
    ['inv-rvr', 'Fondo de renta variable', 'Invierte en acciones con mayor potencial'],
    ['inv-mix', 'Fondo mixto', 'Combina bonos y acciones para equilibrar el riesgo'],
    ['inv-mon', 'Fondo del mercado monetario', 'Liquidez diaria con rentabilidad estable'],
    ['inv-sos', 'Fondo sostenible', 'Empresas con criterios ambientales y sociales'],
    ['inv-bon', 'Bonos del Estado', 'Deuda pública con pago de cupones semestrales'],
    ['inv-acc', 'Compra de acciones', 'Opera en la bolsa de valores local'],
    ['inv-etf', 'Fondos cotizados', 'Diversificación global con bajo costo'],
    ['inv-oro', 'Inversión en oro', 'Respaldo en metal precioso ante la inflación'],
    ['inv-pen', 'Plan de pensiones voluntario', 'Complementa la jubilación con aportes libres'],
    ['inv-edu', 'Fondo educativo', 'Inversión de largo plazo para estudios'],
    ['inv-inm', 'Fondo inmobiliario', 'Participa en proyectos de bienes raíces'],
    ['inv-tec', 'Fondo de tecnología', 'Acciones de empresas tecnológicas'],
    ['inv-glb', 'Fondo global', 'Inversión diversificada en varios mercados'],
    ['inv-prg', 'Inversión programada', 'Aportes mensuales automáticos desde la cuenta'],
  ],
};

/**
 * Días entre la liberación de un producto y la del siguiente.
 */
const DIAS_ENTRE_PRODUCTOS = 3;
const UN_DIA = 24 * 60 * 60 * 1000;

/**
 * Intercala los grupos: uno de cada tipo por turno hasta agotarlos.
 *
 * @returns Las filas con su icono.
 */
const intercalar = () => {
  const grupos = Object.entries(GRUPOS);
  const mayor = Math.max(...grupos.map(([, filas]) => filas.length));

  return Array.from({ length: mayor }, (_, turno) =>
    grupos.flatMap(([icono, filas]) => (filas[turno] ? [[...filas[turno], icono]] : [])),
  ).flat();
};

/**
 * Crea los productos de ejemplo con el formato de la API.
 *
 * @remarks
 * Las fechas se calculan desde el día de creación, así el catálogo siempre empieza vigente
 * aunque se restaure meses después.
 *
 * @param hoy - Fecha de la primera liberación.
 * @returns Productos nuevos, ordenados del más antiguo al más reciente.
 */
export const crearCatalogo = (hoy = new Date()) =>
  intercalar().map(([id, name, description, icono], indice) => {
    const inicio = Date.UTC(hoy.getUTCFullYear(), hoy.getUTCMonth(), hoy.getUTCDate());
    const liberacion = new Date(inicio + indice * DIAS_ENTRE_PRODUCTOS * UN_DIA)
      .toISOString()
      .slice(0, 10);

    return {
      id,
      name,
      description,
      logo: `assets/imagenes/productos/${icono}.svg`,
      date_release: liberacion,
      date_revision: sumarUnAnio(liberacion),
    };
  });
