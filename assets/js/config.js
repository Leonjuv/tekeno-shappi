/* ───────────────────────────────────────────────────────────────
   AJUSTES DEL MINISITE  ·  Tekeno x Shappi
   Este es el único archivo que hay que tocar para poner el sitio
   en marcha o para cambiar textos y enlaces. No hace falta saber
   programar: cambia lo que está entre comillas.
   ─────────────────────────────────────────────────────────────── */

window.CONFIG = {
  /* Tienda ---------------------------------------------------- */
  tienda: 'tekeno.com',
  coleccion: 'shappi',

  /* Clave pública de escaparate de Shopify.
     Se crea en: Configuración → Aplicaciones y canales de venta →
     Desarrollar apps → Crear app → API de Storefront → permisos de
     lectura de productos. Es pública: puede ir en el repositorio.
     Mientras esté vacía, el sitio muestra el aviso de «próximamente»
     en lugar de la cuadrícula de productos.                       */
  token: 'cf77847e70c96acffa0d338565b7d651',

  /* Versión de la API de Shopify. Solo se cambia si Shopify retira
     esta versión (avisan con un año de antelación).               */
  version: '2026-07',

  /* País del catálogo. Los precios se piden en este contexto.     */
  pais: 'EC',
  idioma: 'ES',

  /* Cuántos productos se muestran como máximo. Con 250 (el máximo de Shopify) salen todos los
     de la colección shappi de Tekeno, igual que en la tienda.      */
  productos: 250,

  /* Aviso «Importante» de cada tarjeta (pedido de Paul, 6 nov 2026).
     Sale al pasar el ratón o al tocar la etiqueta roja.            */
  nota: 'Los celulares y productos electrónicos de Shappi deben ser comprados por separado y sin mezclar con otros productos de Tekeno. Para más información, por favor contáctenos a info@tekeno.com.',

  /* Categorías. «etiqueta» es la etiqueta del producto en Tekeno: sirve
     para el enlace de la tarjeta y para agrupar los equipos.
     «maximo» es cuántos equipos salen por categoría.               */
  maximoPorCategoria: 30,
  categorias: [
    { nombre: 'Celulares', etiqueta: 'celulares', imagen: 'assets/img/cat-celulares.jpg', alt: 'Celulares reacondicionados' },
    { nombre: 'Laptops', etiqueta: 'laptops', imagen: 'assets/img/cat-laptops.jpg', alt: 'Laptops reacondicionadas' },
    { nombre: 'Tablets', etiqueta: 'tablets', imagen: 'assets/img/cat-tablets.jpg', alt: 'Tablets reacondicionadas' },
    { nombre: 'Relojes inteligentes', etiqueta: 'smartwatches', imagen: 'assets/img/cat-relojes.jpg', alt: 'Relojes inteligentes reacondicionados' },
  ],

  /* Sección «Nuestras condiciones». La textura es una capa de rayones
     con transparencia; «intensidad» va de 0 a 100. Coordenadas en % de la foto:
     «at» es el punto que amplía la lupa y «pos» dónde se dibuja la lupa
     (en % del escenario cuadrado). «diametro» en % del ancho.        */
  condiciones: {
    eyebrow: 'Nuestras condiciones',
    titulo: 'Dos condiciones.',
    tituloCursiva: 'Mismo rendimiento.',
    subtitulo: 'La condición describe el aspecto del equipo, no cómo funciona.',
    textura: 'assets/img/condiciones/textura-marcas.webp',
    intensidad: 70,
    premium: {
      pantalla: 'Como nueva, sin marcas visibles.',
      cuerpo: 'Puede tener alguna señal de uso mínima, casi imperceptible.',
      distancia: 'Casi imperceptible a simple vista',
    },
    excelente: {
      pantalla: 'En muy buen estado, sin afectaciones.',
      cuerpo: 'Puede tener pequeños rasguños propios de un equipo reutilizado.',
      distancia: 'Leves señales de uso al mirarlo de cerca',
    },
    nota: 'Funciona al 100% en ambas condiciones. Solo cambia la estética.',
    chipGarantia: 'Misma garantía en ambas condiciones',
    categorias: [
      { clave: 'phones', nombre: 'Celulares', etiqueta: 'celulares', cuerpo: 'Cuerpo', ancho: 1600, alto: 2000,
        lupas: [ { at: [30, 31.5], pos: [82, 26] }, { at: [18, 63], pos: [18, 84] } ] },
      { clave: 'tablets', nombre: 'Tablets', etiqueta: 'tablets', cuerpo: 'Cuerpo', ancho: 1600, alto: 2000,
        lupas: [ { at: [15.6, 58.5], pos: [18, 84] }, { at: [30, 31.5], pos: [82, 26] } ] },
      { clave: 'watches', nombre: 'Relojes', etiqueta: 'smartwatches', cuerpo: 'Caja', ancho: 1600, alto: 2000,
        lupas: [ { at: [69.4, 34.5], pos: [82, 84] }, { at: [50.5, 62], pos: [18, 84] } ] },
      { clave: 'laptops', nombre: 'Laptops', etiqueta: 'laptops', cuerpo: 'Carcasa y teclado', ancho: 2000, alto: 1600,
        pantallaSiemprePremium: true,
        lupas: [ { at: [56, 66.2], pos: [82, 82] }, { at: [40.5, 68], pos: [18, 30] } ] },
    ],
  },
};
