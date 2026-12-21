import type { Product } from '../types';
import { PRICING } from './pricing.js';

// Helper to extract tier from image filename (e.g., "Muffin1-A.webp" -> "A")
const getPriceByTier = (imagePath: string): number => {
  const fileName = imagePath.split('/').pop() || '';
  const partBeforeExtension = fileName.split('.')[0];
  const tierChar = partBeforeExtension.charAt(partBeforeExtension.length - 1).toUpperCase();
  const tierKey = `TIER_${tierChar}` as keyof typeof PRICING;
  return PRICING[tierKey] || PRICING.TIER_A;
};

const createProduct = (p: Omit<Product, 'price'>): Product => ({
  ...p,
  price: getPriceByTier(p.image)
});

export const PRODUCTS: Product[] = [
  // Pascuas
  createProduct({
    id: 'esqueleto-conejo',
    name: 'Esqueleto Conejo',
    category: 'Pascuas',
    image: '/Pascuas/Esqueleto-conejo1-A.webp',
    images: ['/Pascuas/Esqueleto-conejo1-A.webp'],
    color: 'bg-[#EDE7F6]',
    description: 'La versión de Pascua de nuestro esqueleto favorito.',
    emoji: '💀🐰'
  }),
  createProduct({
    id: 'helado',
    name: 'Helado',
    category: 'Pascuas',
    image: '/Pascuas/Helado-A.webp',
    images: ['/Pascuas/Helado-A.webp'],
    color: 'bg-[#BBDEFB]',
    description: 'Un diseño premium de Helado impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '📦'
  }),
  createProduct({
    id: 'huevete',
    name: 'Huevete',
    category: 'Pascuas',
    image: '/Pascuas/Huevete1-A.webp',
    images: ['/Pascuas/Huevete1-A.webp', '/Pascuas/huevete2-A.webp', '/Pascuas/Huevete3-A.webp'],
    color: 'bg-[#FFF9C4]',
    description: 'Pollitos recién nacidos en sus cascarones de colores.',
    emoji: '🐣'
  }),
  createProduct({
    id: 'huevo-orejas',
    name: 'Huevo con Orejas',
    category: 'Pascuas',
    image: '/Pascuas/Huevo-orejas1-B.webp',
    images: ['/Pascuas/Huevo-orejas1-B.webp', '/Pascuas/Huevo-orejas2-B.webp'],
    color: 'bg-[#F3E5F5]',
    description: 'Un huevo de pascua muy especial con orejitas de conejo.',
    emoji: '🥚🐰'
  }),
  createProduct({
    id: 'muffin',
    name: 'Muffin',
    category: 'Pascuas',
    image: '/Pascuas/Muffin1-A.webp',
    images: ['/Pascuas/Muffin1-A.webp'],
    color: 'bg-[#FFD1DC]',
    description: '100% muffin. 0% comestible. 100% plástico. 0% azúcar.',
    emoji: '🧁'
  }),
  createProduct({
    id: 'nido-huevos',
    name: 'Nido de Pascuas',
    category: 'Pascuas',
    image: '/Pascuas/Nido-huevos1-A.webp',
    images: ['/Pascuas/Nido-huevos1-A.webp', '/Pascuas/Nido-huevos2-A.webp'],
    color: 'bg-[#E1F5FE]',
    description: 'Una cesta completa con huevos decorados y sorpresas.',
    emoji: '🪺'
  }),
  createProduct({
    id: 'torta',
    name: 'Torta',
    category: 'Pascuas',
    image: '/Pascuas/Torta1-A.webp',
    images: ['/Pascuas/Torta1-A.webp'],
    color: 'bg-[#FFFACD]',
    description: 'El cumple es de la impresora. La torta es tuya.',
    emoji: '🎂'
  }),
  // Navidad
  createProduct({
    id: 'angelito',
    name: 'Angelito',
    category: 'Navidad',
    image: '/Navidad/Angelito1-A.webp',
    images: ['/Navidad/Angelito1-A.webp', '/Navidad/Angelito2-A.webp'],
    color: 'bg-[#E1F5FE]',
    description: 'Un ángel que vive en tu estante y piensa en logaritmos.',
    emoji: '👼'
  }),
  createProduct({
    id: 'arbolito',
    name: 'Arbolito',
    category: 'Navidad',
    image: '/Navidad/Arbolito1-A.webp',
    images: ['/Navidad/Arbolito1-A.webp'],
    color: 'bg-[#E8F5E9]',
    description: 'No necesita agua. Solo amor binario y un estante.',
    emoji: '🎄'
  }),
  createProduct({
    id: 'esqueleto-navidad',
    name: 'Esqueleto',
    category: 'Navidad',
    image: '/Navidad/Esqueleto-navidad1-A.webp',
    images: ['/Navidad/Esqueleto-navidad1-A.webp'],
    color: 'bg-[#FFEBEE]',
    description: 'Un toque alternativo para tu decoración decembrina.',
    emoji: '💀🎄'
  }),
  createProduct({
    id: 'guantes-navidad',
    name: 'Guantes',
    category: 'Navidad',
    image: '/Navidad/Guantes-navidad1-A.webp',
    images: ['/Navidad/Guantes-navidad1-A.webp'],
    color: 'bg-[#FFCDD2]',
    description: 'Calidez tangible en un diseño de precisión.',
    emoji: '🧤'
  }),
  createProduct({
    id: 'muneco-estatua',
    name: 'Muñeco',
    category: 'Navidad',
    image: '/Navidad/Muneco-estatua1-A.webp',
    images: ['/Navidad/Muneco-estatua1-A.webp'],
    color: 'bg-[#EF9A9A]',
    description: 'El espíritu de la navidad en cada capa.',
    emoji: '🎅'
  }),
  createProduct({
    id: 'muneco-nieve',
    name: 'Muñeco de Nieve',
    category: 'Navidad',
    image: '/Navidad/Muneco-nieve1-A.webp',
    images: ['/Navidad/Muneco-nieve1-A.webp'],
    color: 'bg-[#FAFAFA]',
    description: 'Diseño invernal que no se derrite.',
    emoji: '☃️'
  }),
  createProduct({
    id: 'zapatos-navidad',
    name: 'Zapatos',
    category: 'Navidad',
    image: '/Navidad/Zapatos-navidad1-A.webp',
    images: ['/Navidad/Zapatos-navidad1-A.webp', '/Navidad/Zapatos-navidad2-A.webp'],
    color: 'bg-[#CFD8DC]',
    description: 'Pasos festivos para tu llavero.',
    emoji: '👟🎄'
  }),
  // Halloween
  createProduct({
    id: 'ajolote-alien',
    name: 'Ajolote Alien',
    category: 'Halloween',
    image: '/Halloween/Ajolote-alien1-B.webp',
    images: ['/Halloween/Ajolote-alien1-B.webp', '/Halloween/Ajolote-alien2-B.webp'],
    color: 'bg-[#F3E5F5]',
    description: 'Híbrido intergaláctico articulado.',
    emoji: '👽🦎'
  }),
  createProduct({
    id: 'calabaza',
    name: 'Calabaza',
    category: 'Halloween',
    image: '/Halloween/Calabaza1-A.webp',
    images: ['/Halloween/Calabaza1-A.webp', '/Halloween/Calabaza2-A.webp'],
    color: 'bg-[#FFF3E0]',
    description: 'El icono de Halloween con acabado premium.',
    emoji: '🎃'
  }),
  createProduct({
    id: 'caldero-de-bruja',
    name: 'Caldero de Bruja',
    category: 'Halloween',
    image: '/Halloween/Caldero-de-bruja-A.webp',
    images: ['/Halloween/Caldero-de-bruja-A.webp'],
    color: 'bg-[#ECEFF1]',
    description: 'Donde ocurre la magia de la impresión 3D.',
    emoji: '🧙‍♀️'
  }),
  createProduct({
    id: 'contenedor-rojo',
    name: 'Contenedor Rojo',
    category: 'Halloween',
    image: '/Halloween/Contenedor-rojo-A.webp',
    images: ['/Halloween/Contenedor-rojo-A.webp'],
    color: 'bg-[#E1F5FE]',
    description: 'Preservación de alta tecnología en miniatura.',
    emoji: '🧊'
  }),
  createProduct({
    id: 'contenedor-verde',
    name: 'Contenedor Verde',
    category: 'Halloween',
    image: '/Halloween/Contenedor-verde-A.webp',
    images: ['/Halloween/Contenedor-verde-A.webp'],
    color: 'bg-[#CFD8DC]',
    description: 'Un diseño premium de Contenedor Verde impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '📦'
  }),
  createProduct({
    id: 'dedo-bruja',
    name: 'Dedo de Bruja',
    category: 'Halloween',
    image: '/Halloween/Dedo-bruja1-A.webp',
    images: ['/Halloween/Dedo-bruja1-A.webp', '/Halloween/Dedo-bruja2-A.webp'],
    color: 'bg-[#DCEDC8]',
    description: 'Detalle escalofriante y textura única.',
    emoji: '🧙‍♀️🖐️'
  }),
  createProduct({
    id: 'dedos zombies',
    name: 'Dedos zombies',
    category: 'Halloween',
    image: '/Halloween/Dedos Zombies1-A.webp',
    images: ['/Halloween/Dedos Zombies1-A.webp', '/Halloween/Dedos zombies2-A.webp'],
    color: 'bg-[#F1F8E9]',
    description: 'Para los amantes del terror clásico.',
    emoji: '🧟‍♂️🖐️'
  }),
  createProduct({
    id: 'dulce-maiz',
    name: 'Dulce de Maíz',
    category: 'Halloween',
    image: '/Halloween/Dulce-maiz1-A.webp',
    images: ['/Halloween/Dulce-maiz1-A.webp', '/Halloween/Dulce-maiz2-A.webp'],
    color: 'bg-[#FCE4EC]',
    description: 'Dulce o truco, pero que sea en 3D.',
    emoji: '🍬'
  }),
  createProduct({
    id: 'esqueleto calabaza',
    name: 'Esqueleto calabaza',
    category: 'Halloween',
    image: '/Halloween/Esqueleto calabaza-A.webp',
    images: ['/Halloween/Esqueleto calabaza-A.webp'],
    color: 'bg-[#FFE0B2]',
    description: 'Una fusión aterradora de dos iconos.',
    emoji: '💀🎃'
  }),
  createProduct({
    id: 'esqueleto-alien',
    name: 'Esqueleto Alien',
    category: 'Halloween',
    image: '/Halloween/Esqueleto-alien1-A.webp',
    images: ['/Halloween/Esqueleto-alien1-A.webp', '/Halloween/Esqueleto-alien2-A.webp', '/Halloween/Esqueleto-alien3-A.webp'],
    color: 'bg-[#EDE7F6]',
    description: 'Anatomía extraexperimental de otro sistema solar.',
    emoji: '💀👽'
  }),
  createProduct({
    id: 'esqueleto-astronauta',
    name: 'Esqueleto Astronauta',
    category: 'Halloween',
    image: '/Halloween/Esqueleto-astronauta1-A.webp',
    images: ['/Halloween/Esqueleto-astronauta1-A.webp', '/Halloween/Esqueleto-astronauta2-A.webp'],
    color: 'bg-[#F5F5F5]',
    description: 'Exploración espacial eterna.',
    emoji: '👨‍🚀💀'
  }),
  createProduct({
    id: 'esqueleto-playero',
    name: 'Esqueleto Playero',
    category: 'Halloween',
    image: '/Halloween/Esqueleto-playero1-A.webp',
    images: ['/Halloween/Esqueleto-playero1-A.webp', '/Halloween/Esqueleto-playero2-A.webp'],
    color: 'bg-[#FFF9C4]',
    description: 'Incluso en el más allá, hay tiempo para la playa.',
    emoji: '💀🏖️'
  }),
  createProduct({
    id: 'gato-fantasma',
    name: 'Gato Fantasma',
    category: 'Halloween',
    image: '/Halloween/Gato-fantasma1-A.webp',
    images: ['/Halloween/Gato-fantasma1-A.webp', '/Halloween/Gato-fantasma2-A.webp'],
    color: 'bg-[#FAFAFA]',
    description: 'Compañero espectral con siete vidas eternas.',
    emoji: '🐱👻'
  }),
  createProduct({
    id: 'hacha-calavera',
    name: 'Hacha Calavera',
    category: 'Halloween',
    image: '/Halloween/Hacha-calavera1-A.webp',
    images: ['/Halloween/Hacha-calavera1-A.webp'],
    color: 'bg-[#CFD8DC]',
    description: 'Herramienta de supervivencia con diseño industrial.',
    emoji: '🪓'
  }),
  createProduct({
    id: 'marciano-ufo',
    name: 'Marciano UFO',
    category: 'Halloween',
    image: '/Halloween/Marciano-UFO1-A.webp',
    images: ['/Halloween/Marciano-UFO1-A.webp', '/Halloween/Marciano-UFO2-A.webp'],
    color: 'bg-[#E8F5E9]',
    description: 'Visitantes de otro mundo en tu bolsillo.',
    emoji: '🛸'
  }),
  createProduct({
    id: 'pie-grande',
    name: 'Pie Grande',
    category: 'Halloween',
    image: '/Halloween/Pie-grande1-A.webp',
    images: ['/Halloween/Pie-grande1-A.webp', '/Halloween/Pie-grande2-A.webp', '/Halloween/Pie-grande3-A.webp'],
    color: 'bg-[#D7CCC8]',
    description: 'La leyenda ahora es tangible.',
    emoji: '👣'
  }),
  createProduct({
    id: 'tentaculo',
    name: 'Tentáculo',
    category: 'Halloween',
    image: '/Halloween/Tentaculo1-B.webp',
    images: ['/Halloween/Tentaculo1-B.webp', '/Halloween/Tentaculo2-B.webp'],
    color: 'bg-[#F8BBD0]',
    description: 'Diseño orgánico inspirado en las profundidades.',
    emoji: '🐙'
  }),
  createProduct({
    id: 'ufo-nave',
    name: 'UFO Nave',
    category: 'Halloween',
    image: '/Halloween/UFO-nave1-A.webp',
    images: ['/Halloween/UFO-nave1-A.webp', '/Halloween/UFO-nave2-A.webp'],
    color: 'bg-[#B2EBF2]',
    description: 'Tecnología de vuelo no identificada, ahora en tu llavero.',
    emoji: '🛸'
  }),
  // Bonus
  createProduct({
    id: 'ajolote-sentado',
    name: 'Ajolote Sentado',
    category: 'Bonus',
    image: '/Bonus/Ajolote-sentado-A.webp',
    images: ['/Bonus/Ajolote-sentado-A.webp'],
    color: 'bg-[#FCE4EC]',
    description: 'La ternura del ajolote en una pose única.',
    emoji: '🦎'
  }),
  createProduct({
    id: 'botella',
    name: 'Botella',
    category: 'Bonus',
    image: '/Bonus/Botella1-A.webp',
    images: ['/Bonus/Botella1-A.webp'],
    color: 'bg-[#E0F2F1]',
    description: 'Contenedor minimalista de precisión.',
    emoji: '🧪'
  }),
  createProduct({
    id: 'caja-de-jugo',
    name: 'Caja de Jugo',
    category: 'Bonus',
    image: '/Bonus/Caja-de-jugo1-A.webp',
    images: ['/Bonus/Caja-de-jugo1-A.webp', '/Bonus/Caja-de-jugo2-A.webp'],
    color: 'bg-[#FFF3E0]',
    description: 'Un detalle nostálgico y divertido.',
    emoji: '🧃'
  }),
  createProduct({
    id: 'container-de-panda',
    name: 'Contenedor Panda',
    category: 'Bonus',
    image: '/Bonus/Container-de-panda1-B.webp',
    images: ['/Bonus/Container-de-panda1-B.webp'],
    color: 'bg-[#F5F5F5]',
    description: 'Almacenamiento funcional con estilo animal.',
    emoji: '🐼'
  }),
  createProduct({
    id: 'contenedor-de-huevo',
    name: 'Contenedor Huevo',
    category: 'Bonus',
    image: '/Bonus/Contenedor-de-huevo-B.webp',
    images: ['/Bonus/Contenedor-de-huevo-B.webp'],
    color: 'bg-[#FFF9C4]',
    description: 'Diseño ovoide perfecto para pequeños objetos.',
    emoji: '🥚'
  }),
  createProduct({
    id: 'contenedor-de-oso',
    name: 'Contenedor Oso',
    category: 'Bonus',
    image: '/Bonus/Contenedor-de-oso1-B.webp',
    images: ['/Bonus/Contenedor-de-oso1-B.webp', '/Bonus/Contenedor-de-oso2-B.webp'],
    color: 'bg-[#D7CCC8]',
    description: 'Compañero robusto para guardar tus secretos.',
    emoji: '🐻'
  }),
  createProduct({
    id: 'cthulhu',
    name: 'Cthulhu',
    category: 'Bonus',
    image: '/Bonus/Chutulu1-A.webp',
    images: ['/Bonus/Chutulu1-A.webp', '/Bonus/Chutulu2-A.webp', '/Bonus/Chutulu3-A.webp'],
    color: 'bg-[#C5CAE9]',
    description: 'El horror cósmico en un diseño soberbio.',
    emoji: '🐙👹'
  }),
  createProduct({
    id: 'emoji-wow',
    name: 'Emoji WOW',
    category: 'Bonus',
    image: '/Bonus/Emoju-WOW-A.webp',
    images: ['/Bonus/Emoju-WOW-A.webp'],
    color: 'bg-[#FFF176]',
    description: 'La expresión perfecta de asombro.',
    emoji: '😲'
  }),
  createProduct({
    id: 'gatito-escultura',
    name: 'Gatito Escultura',
    category: 'Bonus',
    image: '/Bonus/Gatito-escultura-A.webp',
    images: ['/Bonus/Gatito-escultura-A.webp'],
    color: 'bg-[#CFD8DC]',
    description: 'Arte felino impreso en alta resolución.',
    emoji: '🐱'
  }),
  createProduct({
    id: 'granja',
    name: 'Granero',
    category: 'Bonus',
    image: '/Bonus/Granja1-D.webp',
    images: ['/Bonus/Granja1-D.webp', '/Bonus/Granja2-D.webp', '/Bonus/Granja3-D.webp'],
    color: 'bg-[#BCAAA4]',
    description: 'Arquitectura rural a escala de bolsillo.',
    emoji: '🏚️'
  }),
  createProduct({
    id: 'lata',
    name: 'Lata',
    category: 'Bonus',
    image: '/Bonus/Lata1-A.webp',
    images: ['/Bonus/Lata1-A.webp'],
    color: 'bg-[#B0BEC5]',
    description: 'Diseño industrial clásico y funcional.',
    emoji: '🥫'
  }),
  createProduct({
    id: 'libro-verde',
    name: 'Libro Verde',
    category: 'Bonus',
    image: '/Bonus/Libro-verde-A.webp',
    images: ['/Bonus/Libro-verde-A.webp'],
    color: 'bg-[#BBDEFB]',
    description: 'Para los amantes de las grandes historias.',
    emoji: '📚'
  }),
  createProduct({
    id: 'llavero-libro',
    name: 'Llavero Libro',
    category: 'Bonus',
    image: '/Bonus/Llavero-libro-A.webp',
    images: ['/Bonus/Llavero-libro-A.webp'],
    color: 'bg-[#E0F2F1]',
    description: 'Un diseño premium de Llavero Libro impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '📚🔑'
  }),
  createProduct({
    id: 'moai',
    name: 'Moai',
    category: 'Bonus',
    image: '/Bonus/Moai1-B.webp',
    images: ['/Bonus/Moai1-B.webp', '/Bonus/Moai2-B.webp'],
    color: 'bg-[#90A4AE]',
    description: 'Sabe el final de todas las películas pero no te lo dice.',
    emoji: '🗿'
  }),
  createProduct({
    id: 'picnic',
    name: 'Picnic',
    category: 'Bonus',
    image: '/Bonus/Picnic1-A.webp',
    images: ['/Bonus/Picnic1-A.webp', '/Bonus/Picnic2-A.webp', '/Bonus/Picnic3-A.webp'],
    color: 'bg-[#FFE0B2]',
    description: 'Un diseño premium de Picnic impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '📦'
  }),
  createProduct({
    id: 'puente',
    name: 'Puente',
    category: 'Bonus',
    image: '/Bonus/Puente1-B.webp',
    images: ['/Bonus/Puente1-B.webp', '/Bonus/Puente2-B.webp', '/Bonus/Puente3-B.webp'],
    color: 'bg-[#FFCCBC]',
    description: 'Para que tus dedos crucen de un lado al otro.',
    emoji: '🌉'
  }),
  createProduct({
    id: 'robot-bronce',
    name: 'Robot Bronce',
    category: 'Bonus',
    image: '/Bonus/Robot-bronce1-A.webp',
    images: ['/Bonus/Robot-bronce1-A.webp', '/Bonus/Robot-bronce2-A.webp'],
    color: 'bg-[#B0BEC5]',
    description: 'Compañero mecánico de alta precisión.',
    emoji: '🤖'
  }),
  createProduct({
    id: 'robot-gris',
    name: 'Robot Gris',
    category: 'Bonus',
    image: '/Bonus/Robot-gris1-A.webp',
    images: ['/Bonus/Robot-gris1-A.webp', '/Bonus/Robot-gris2-A.webp'],
    color: 'bg-[#E8F5E9]',
    description: 'Un diseño premium de Robot Gris impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '🤖🩶'
  }),
  createProduct({
    id: 'sandalia',
    name: 'Sandalia',
    category: 'Bonus',
    image: '/Bonus/Sandalia1-A.webp',
    images: ['/Bonus/Sandalia1-A.webp', '/Bonus/Sandalia2-A.webp'],
    color: 'bg-[#FFCC80]',
    description: 'Un detalle veraniego y ligero.',
    emoji: '🩴'
  }),
  createProduct({
    id: 't-rex-verde',
    name: 'T-Rex Verde',
    category: 'Bonus',
    image: '/Bonus/T-rex-verde1-A.webp',
    images: ['/Bonus/T-rex-verde1-A.webp', '/Bonus/T-rex-verde2-A.webp'],
    color: 'bg-[#C8E6C9]',
    description: 'La majestuosidad del T-Rex en una pose de museo.',
    emoji: '🦖'
  }),
  createProduct({
    id: 'zapatilla-lapicero',
    name: 'Zapatilla Contenedor',
    category: 'Bonus',
    image: '/Bonus/Zapatilla-lapicero-A.webp',
    images: ['/Bonus/Zapatilla-lapicero-A.webp'],
    color: 'bg-[#FFCDD2]',
    description: 'Estilo urbano y almacenamiento ingenioso.',
    emoji: '👟'
  }),
  createProduct({
    id: 'zapatilla-llavero',
    name: 'Zapatilla Llavero',
    category: 'Bonus',
    image: '/Bonus/Zapatilla-llavero1-A.webp',
    images: ['/Bonus/Zapatilla-llavero1-A.webp', '/Bonus/Zapatilla-llavero2-A.webp'],
    color: 'bg-[#BBDEFB]',
    description: 'El accesorio perfecto para tus llaves.',
    emoji: '👟'
  }),
  // Amor
  createProduct({
    id: 'cartita-de-amor',
    name: 'Cartita de Amor',
    category: 'Amor',
    image: '/amor/cartita-de-amor-A.webp',
    images: ['/amor/cartita-de-amor-A.webp'],
    color: 'bg-[#F8BBD0]',
    description: 'Un mensaje eterno impreso para siempre.',
    emoji: '💌'
  }),
  createProduct({
    id: 'pajaritos',
    name: 'Pajaritos',
    category: 'Amor',
    image: '/amor/pajaritos1-A.webp',
    images: ['/amor/pajaritos1-A.webp', '/amor/pajaritos2-A.webp'],
    color: 'bg-[#C8E6C9]',
    description: 'La armonía de la naturaleza en un diseño minimalista.',
    emoji: '🦜'
  }),
  // Animalitos
  createProduct({
    id: 'abejas',
    name: 'Abejas',
    category: 'Animalitos',
    image: '/Animalitos/Abejas1-A.webp',
    images: ['/Animalitos/Abejas1-A.webp', '/Animalitos/Abejas2-A.webp'],
    color: 'bg-[#FFF9C4]',
    description: 'Una pequeña abeja que zumba con diseño y color.',
    emoji: '🐝'
  }),
  createProduct({
    id: 'ajolote',
    name: 'Ajolote',
    category: 'Animalitos',
    image: '/Animalitos/Ajolote1-A.webp',
    images: ['/Animalitos/Ajolote1-A.webp', '/Animalitos/Ajolote2-A.webp', '/Animalitos/Ajolote3-A.webp'],
    color: 'bg-[#F3E5F5]',
    description: 'Híbrido intergaláctico articulado.',
    emoji: '👽🦎'
  }),
  createProduct({
    id: 'arania',
    name: 'Araña',
    category: 'Animalitos',
    image: '/Animalitos/Arania1-A.webp',
    images: ['/Animalitos/Arania1-A.webp', '/Animalitos/Arania2-A.webp', '/Animalitos/Arania3-A.webp'],
    color: 'bg-[#CFD8DC]',
    description: 'Ocho patas de pura diversión y precisión.',
    emoji: '🕷️'
  }),
  createProduct({
    id: 'ardilla',
    name: 'Ardilla',
    category: 'Animalitos',
    image: '/Animalitos/Aridlla1-A.webp',
    images: ['/Animalitos/Aridlla1-A.webp', '/Animalitos/Ardilla2-A.webp'],
    color: 'bg-[#D7CCC8]',
    description: 'Siempre buscando algo nuevo, ahora en tu estante.',
    emoji: '🐿️'
  }),
  createProduct({
    id: 'babosa',
    name: 'Babosa',
    category: 'Animalitos',
    image: '/Animalitos/Babosa1-A.webp',
    images: ['/Animalitos/Babosa1-A.webp', '/Animalitos/Babosa2-A.webp', '/Animalitos/Babosa3-A.webp'],
    color: 'bg-[#FFD1DC]',
    description: 'Un diseño premium de Babosa impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '🐌'
  }),
  createProduct({
    id: 'ballena',
    name: 'Ballena',
    category: 'Animalitos',
    image: '/Animalitos/Ballena1-A.webp',
    images: ['/Animalitos/Ballena1-A.webp', '/Animalitos/Ballena2-A.webp', '/Animalitos/Ballena3-A.webp', '/Animalitos/Ballena4-A.webp'],
    color: 'bg-[#BBDEFB]',
    description: 'La majestuosidad del océano en una pieza minimalista.',
    emoji: '🐋'
  }),
  createProduct({
    id: 'ballena-azul',
    name: 'Ballena Azul',
    category: 'Animalitos',
    image: '/Animalitos/Ballena-azul1-A.webp',
    images: ['/Animalitos/Ballena-azul1-A.webp', '/Animalitos/Ballena-azul2-A.webp', '/Animalitos/Ballena-azul3-A.webp', '/Animalitos/Ballena-azul4-A.webp'],
    color: 'bg-[#BBDEFB]',
    description: 'La majestuosidad del océano en una pieza minimalista.',
    emoji: '🐋'
  }),
  createProduct({
    id: 'bebe conejo',
    name: 'Bebe conejo',
    category: 'Animalitos',
    image: '/Animalitos/Bebe Conejo1-A.webp',
    images: ['/Animalitos/Bebe Conejo1-A.webp', '/Animalitos/Bebe Conejo2-A.webp'],
    color: 'bg-[#F8BBD0]',
    description: 'Un diseño premium de Bebe conejo impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '📦'
  }),
  createProduct({
    id: 'brontosaurio',
    name: 'Brontosaurio',
    category: 'Animalitos',
    image: '/Animalitos/Brontosaurio-A.webp',
    images: ['/Animalitos/Brontosaurio-A.webp'],
    color: 'bg-[#FFCCBC]',
    description: 'Un diseño premium de Brontosaurio impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '🦕'
  }),
  createProduct({
    id: 'carpincho',
    name: 'Carpincho',
    category: 'Animalitos',
    image: '/Animalitos/Carpincho1-A.webp',
    images: ['/Animalitos/Carpincho1-A.webp', '/Animalitos/Carpincho2-A.webp'],
    color: 'bg-[#FCE4EC]',
    description: 'Un diseño premium de Carpincho impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '🦦'
  }),
  createProduct({
    id: 'cerdo',
    name: 'Cerdo',
    category: 'Animalitos',
    image: '/Animalitos/Cerdo1-A.webp',
    images: ['/Animalitos/Cerdo1-A.webp', '/Animalitos/Cerdo2-A.webp', '/Animalitos/Cerdo3-A.webp'],
    color: 'bg-[#F1F8E9]',
    description: 'Un diseño premium de Cerdo impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '🐷'
  }),
  createProduct({
    id: 'cocodrilo',
    name: 'Cocodrilo',
    category: 'Animalitos',
    image: '/Animalitos/Cocodrilo1-A.webp',
    images: ['/Animalitos/Cocodrilo1-A.webp', '/Animalitos/Cocodrilo2-A.webp'],
    color: 'bg-[#FFF176]',
    description: 'Un diseño premium de Cocodrilo impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '🐊'
  }),
  createProduct({
    id: 'conejo',
    name: 'Conejo',
    category: 'Animalitos',
    image: '/Animalitos/Conejo1-A.webp',
    images: ['/Animalitos/Conejo1-A.webp', '/Animalitos/Conejo2-A.webp', '/Animalitos/Conejo3-A.webp'],
    color: 'bg-[#FFCDD2]',
    description: 'Un diseño premium de Conejo impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '🐰'
  }),
  createProduct({
    id: 'delfin',
    name: 'Delfín',
    category: 'Animalitos',
    image: '/Animalitos/Delfin1-A.webp',
    images: ['/Animalitos/Delfin1-A.webp'],
    color: 'bg-[#E0F2F1]',
    description: 'Un diseño premium de Delfín impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '🐬'
  }),
  createProduct({
    id: 'dragon',
    name: 'Dragón',
    category: 'Animalitos',
    image: '/Animalitos/Dragon1-C.webp',
    images: ['/Animalitos/Dragon1-C.webp', '/Animalitos/Dragon2-C.webp', '/Animalitos/Dragon3-C.webp'],
    color: 'bg-[#FCE4EC]',
    description: 'Un diseño premium de Dragón impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '🐉'
  }),
  createProduct({
    id: 'dragon-bebe',
    name: 'Dragón Bebé',
    category: 'Animalitos',
    image: '/Animalitos/Dragon-bebe1-B.webp',
    images: ['/Animalitos/Dragon-bebe1-B.webp', '/Animalitos/Dragon-bebe2-B.webp'],
    color: 'bg-[#E8F5E9]',
    description: 'Un diseño premium de Dragón Bebé impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '🐉👶'
  }),
  createProduct({
    id: 'dragon-del-amor',
    name: 'Dragón del Amor',
    category: 'Animalitos',
    image: '/Animalitos/Dragon-del-amor1-B.webp',
    images: ['/Animalitos/Dragon-del-amor1-B.webp', '/Animalitos/Dragon-del-amor2-B.webp'],
    color: 'bg-[#EDE7F6]',
    description: 'Un diseño premium de Dragón del Amor impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '🐉💖'
  }),
  createProduct({
    id: 'dragones-colore',
    name: 'Dragones de Colores',
    category: 'Animalitos',
    image: '/Animalitos/Dragones-colore1-C.webp',
    images: ['/Animalitos/Dragones-colore1-C.webp', '/Animalitos/Dragones-colore2-C.webp'],
    color: 'bg-[#E0F2F1]',
    description: 'Un diseño premium de Dragones de Colores impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '🐉🎨'
  }),
  createProduct({
    id: 'elefante',
    name: 'Elefante',
    category: 'Animalitos',
    image: '/Animalitos/Elefante1-A.webp',
    images: ['/Animalitos/Elefante1-A.webp', '/Animalitos/Elefante2-A.webp'],
    color: 'bg-[#CFD8DC]',
    description: 'Sabiduría y diseño en una sola pieza.',
    emoji: '🐘'
  }),
  createProduct({
    id: 'escorpion',
    name: 'Escorpión',
    category: 'Animalitos',
    image: '/Animalitos/Escorpion1-B.webp',
    images: ['/Animalitos/Escorpion1-B.webp', '/Animalitos/Escorpion2-B.webp'],
    color: 'bg-[#B0BEC5]',
    description: 'Un diseño premium de Escorpión impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '📦'
  }),
  createProduct({
    id: 'estrella-de-mar',
    name: 'Estrella de Mar',
    category: 'Animalitos',
    image: '/Animalitos/Estrella-de-mar1-A.webp',
    images: ['/Animalitos/Estrella-de-mar1-A.webp', '/Animalitos/Estrella-de-mar2-A.webp', '/Animalitos/Estrella-de-mar3-A.webp', '/Animalitos/Estrella-de-mar4-A.webp'],
    color: 'bg-[#FFCCBC]',
    description: 'Un diseño premium de Estrella de Mar impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '⭐'
  }),
  createProduct({
    id: 'foca',
    name: 'Foca',
    category: 'Animalitos',
    image: '/Animalitos/Foca1-A.webp',
    images: ['/Animalitos/Foca1-A.webp', '/Animalitos/Foca2-A.webp', '/Animalitos/Foca3-A.webp'],
    color: 'bg-[#B2EBF2]',
    description: 'Un diseño premium de Foca impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '🦭'
  }),
  createProduct({
    id: 'gato',
    name: 'Gato',
    category: 'Animalitos',
    image: '/Animalitos/Gato1-A.webp',
    images: ['/Animalitos/Gato1-A.webp', '/Animalitos/Gato2-A.webp', '/Animalitos/Gato3-A.webp'],
    color: 'bg-[#FAFAFA]',
    description: 'Compañero espectral con siete vidas eternas.',
    emoji: '🐱👻'
  }),
  createProduct({
    id: 'gecko',
    name: 'Gecko',
    category: 'Animalitos',
    image: '/Animalitos/Gecko1-A.webp',
    images: ['/Animalitos/Gecko1-A.webp', '/Animalitos/Gecko2-A.webp'],
    color: 'bg-[#FCE4EC]',
    description: 'Un diseño premium de Gecko impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '🦎'
  }),
  createProduct({
    id: 'grande dragon',
    name: 'Grande dragon',
    category: 'Animalitos',
    image: '/Animalitos/Grande Dragon1-C.webp',
    images: ['/Animalitos/Grande Dragon1-C.webp', '/Animalitos/Grande Dragon2-C.webp', '/Animalitos/Grande Dragon3-C.webp'],
    color: 'bg-[#FFCDD2]',
    description: 'Un diseño premium de Grande dragon impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '📦'
  }),
  createProduct({
    id: 'gusanitos',
    name: 'Gusanitos',
    category: 'Animalitos',
    image: '/Animalitos/Gusanitos-A.webp',
    images: ['/Animalitos/Gusanitos-A.webp'],
    color: 'bg-[#FFCCBC]',
    description: 'Un diseño premium de Gusanitos impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '📦'
  }),
  createProduct({
    id: 'jirafa',
    name: 'Jirafa',
    category: 'Animalitos',
    image: '/Animalitos/Jirafa1-A.webp',
    images: ['/Animalitos/Jirafa1-A.webp'],
    color: 'bg-[#BBDEFB]',
    description: 'Un diseño premium de Jirafa impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '🦒'
  }),
  createProduct({
    id: 'lagartija',
    name: 'Lagartija',
    category: 'Animalitos',
    image: '/Animalitos/Lagartija1-A.webp',
    images: ['/Animalitos/Lagartija1-A.webp'],
    color: 'bg-[#B2EBF2]',
    description: 'Un diseño premium de Lagartija impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '🦎'
  }),
  createProduct({
    id: 'leon',
    name: 'León',
    category: 'Animalitos',
    image: '/Animalitos/Leon1-A.webp',
    images: ['/Animalitos/Leon1-A.webp', '/Animalitos/Leon2-A.webp'],
    color: 'bg-[#CFD8DC]',
    description: 'Un diseño premium de León impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '🦁'
  }),
  createProduct({
    id: 'manati',
    name: 'Manatí',
    category: 'Animalitos',
    image: '/Animalitos/Manati1-A.webp',
    images: ['/Animalitos/Manati1-A.webp'],
    color: 'bg-[#FFF3E0]',
    description: 'Un diseño premium de Manatí impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '📦'
  }),
  createProduct({
    id: 'meduza',
    name: 'Meduza',
    category: 'Animalitos',
    image: '/Animalitos/Meduza1-A.webp',
    images: ['/Animalitos/Meduza1-A.webp', '/Animalitos/Meduza2-A.webp'],
    color: 'bg-[#FFD1DC]',
    description: 'Un diseño premium de Meduza impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '🪼'
  }),
  createProduct({
    id: 'mono',
    name: 'Mono',
    category: 'Animalitos',
    image: '/Animalitos/Mono1-A.webp',
    images: ['/Animalitos/Mono1-A.webp', '/Animalitos/Mono2-A.webp', '/Animalitos/Mono3-A.webp'],
    color: 'bg-[#C5CAE9]',
    description: 'Un diseño premium de Mono impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '🐵'
  }),
  createProduct({
    id: 'murcielago',
    name: 'Murciélago',
    category: 'Animalitos',
    image: '/Animalitos/Murcielago1-A.webp',
    images: ['/Animalitos/Murcielago1-A.webp'],
    color: 'bg-[#E8F5E9]',
    description: 'Un diseño premium de Murciélago impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '🦇'
  }),
  createProduct({
    id: 'narval',
    name: 'Narval',
    category: 'Animalitos',
    image: '/Animalitos/Narval1-A.webp',
    images: ['/Animalitos/Narval1-A.webp', '/Animalitos/Narval2-A.webp'],
    color: 'bg-[#F3E5F5]',
    description: 'Un diseño premium de Narval impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '🐳'
  }),
  createProduct({
    id: 'nessi',
    name: 'Nessi',
    category: 'Animalitos',
    image: '/Animalitos/Nessi1-A.webp',
    images: ['/Animalitos/Nessi1-A.webp', '/Animalitos/Nessi2-A.webp', '/Animalitos/Nessi3-A.webp'],
    color: 'bg-[#B2DFDB]',
    description: 'La leyenda del lago, ahora capturada en 3D.',
    emoji: '🦕'
  }),
  createProduct({
    id: 'oruga',
    name: 'Oruga',
    category: 'Animalitos',
    image: '/Animalitos/Oruga1-A.webp',
    images: ['/Animalitos/Oruga1-A.webp', '/Animalitos/Oruga2-A.webp', '/Animalitos/Oruga3-A.webp'],
    color: 'bg-[#DCEDC8]',
    description: 'Movimiento y color en cada segmento.',
    emoji: '🐛'
  }),
  createProduct({
    id: 'oso',
    name: 'Oso',
    category: 'Animalitos',
    image: '/Animalitos/Oso1-A.webp',
    images: ['/Animalitos/Oso1-A.webp', '/Animalitos/Oso2-A.webp'],
    color: 'bg-[#FFEBEE]',
    description: 'Un diseño premium de Oso impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '🐻'
  }),
  createProduct({
    id: 'oveja',
    name: 'Oveja',
    category: 'Animalitos',
    image: '/Animalitos/Oveja1-A.webp',
    images: ['/Animalitos/Oveja1-A.webp', '/Animalitos/Oveja2-A.webp', '/Animalitos/Oveja3-A.webp'],
    color: 'bg-[#F5F5F5]',
    description: 'Ternura táctil para tu colección.',
    emoji: '🐑'
  }),
  createProduct({
    id: 'pato',
    name: 'Pato',
    category: 'Animalitos',
    image: '/Animalitos/Pato1-A.webp',
    images: ['/Animalitos/Pato1-A.webp', '/Animalitos/Pato2-A.webp'],
    color: 'bg-[#FFF59D]',
    description: 'El clásico de toda la vida, reinventado.',
    emoji: '🦆'
  }),
  createProduct({
    id: 'pavo',
    name: 'Pavo',
    category: 'Animalitos',
    image: '/Animalitos/Pavo1-A.webp',
    images: ['/Animalitos/Pavo1-A.webp'],
    color: 'bg-[#F8BBD0]',
    description: 'Un diseño premium de Pavo impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '🦚'
  }),
  createProduct({
    id: 'pequeno pulpo',
    name: 'Pequeno pulpo',
    category: 'Animalitos',
    image: '/Animalitos/Pequeno Pulpo1-B.webp',
    images: ['/Animalitos/Pequeno Pulpo1-B.webp', '/Animalitos/Pequeno Pulpo2-B.webp'],
    color: 'bg-[#EDE7F6]',
    description: 'Un diseño premium de Pequeno pulpo impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '📦'
  }),
  createProduct({
    id: 'pequeno-ajolote',
    name: 'Pequeño Ajolote',
    category: 'Animalitos',
    image: '/Animalitos/Pequeno-ajolote1-A.webp',
    images: ['/Animalitos/Pequeno-ajolote1-A.webp', '/Animalitos/Pequeno-ajolote2-A.webp'],
    color: 'bg-[#CFD8DC]',
    description: 'Un diseño premium de Pequeño Ajolote impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '🦎👶'
  }),
  createProduct({
    id: 'pequeno-cocodrilo',
    name: 'Pequeño Cocodrilo',
    category: 'Animalitos',
    image: '/Animalitos/Pequeno-Cocodrilo1-A.webp',
    images: ['/Animalitos/Pequeno-Cocodrilo1-A.webp', '/Animalitos/Pequeno-Cocodrilo2-A.webp'],
    color: 'bg-[#FFCC80]',
    description: 'Un diseño premium de Pequeño Cocodrilo impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '🐊👶'
  }),
  createProduct({
    id: 'pequeno-dragon',
    name: 'Pequeño Dragón',
    category: 'Animalitos',
    image: '/Animalitos/Pequeno-Dragon1-A.webp',
    images: ['/Animalitos/Pequeno-Dragon1-A.webp', '/Animalitos/Pequeno-Dragon2-A.webp'],
    color: 'bg-[#D7CCC8]',
    description: 'Un diseño premium de Pequeño Dragón impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '📦'
  }),
  createProduct({
    id: 'pequeno-gato',
    name: 'Pequeño Gato',
    category: 'Animalitos',
    image: '/Animalitos/Pequeno-gato1-A.webp',
    images: ['/Animalitos/Pequeno-gato1-A.webp', '/Animalitos/Pequeno-gato2-A.webp'],
    color: 'bg-[#BBDEFB]',
    description: 'Un diseño premium de Pequeño Gato impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '🐱👶'
  }),
  createProduct({
    id: 'pequeno-tiburon',
    name: 'Pequeño Tiburón',
    category: 'Animalitos',
    image: '/Animalitos/Pequeno-tiburon1-A.webp',
    images: ['/Animalitos/Pequeno-tiburon1-A.webp', '/Animalitos/Pequeno-tiburon2-A.webp'],
    color: 'bg-[#FFCCBC]',
    description: 'Un diseño premium de Pequeño Tiburón impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '📦'
  }),
  createProduct({
    id: 'perrito',
    name: 'Perrito',
    category: 'Animalitos',
    image: '/Animalitos/Perrito1-A.webp',
    images: ['/Animalitos/Perrito1-A.webp', '/Animalitos/Perrito2-A.webp'],
    color: 'bg-[#FFFACD]',
    description: 'Un diseño premium de Perrito impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '🐶'
  }),
  createProduct({
    id: 'pinguino',
    name: 'Pingüino',
    category: 'Animalitos',
    image: '/Animalitos/Pinguino1-A.webp',
    images: ['/Animalitos/Pinguino1-A.webp', '/Animalitos/Pinguino2-A.webp', '/Animalitos/Pinguino3-A.webp'],
    color: 'bg-[#ECEFF1]',
    description: 'Elegancia y frío en una sola pieza.',
    emoji: '🐧'
  }),
  createProduct({
    id: 'puercoespin',
    name: 'Puercoespín',
    category: 'Animalitos',
    image: '/Animalitos/Puercoespin1-A.webp',
    images: ['/Animalitos/Puercoespin1-A.webp', '/Animalitos/Puercoespin2-A.webp'],
    color: 'bg-[#FFFACD]',
    description: 'Un diseño premium de Puercoespín impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '🦔'
  }),
  createProduct({
    id: 'pulpo',
    name: 'Pulpo',
    category: 'Animalitos',
    image: '/Animalitos/Pulpo1-B.webp',
    images: ['/Animalitos/Pulpo1-B.webp', '/Animalitos/Pulpo2-B.webp', '/Animalitos/Pulpo3-B.webp'],
    color: 'bg-[#F3E5F5]',
    description: 'Mucho más que ocho tentáculos.',
    emoji: '🐙'
  }),
  createProduct({
    id: 'reno',
    name: 'Reno',
    category: 'Animalitos',
    image: '/Animalitos/Reno-A.webp',
    images: ['/Animalitos/Reno-A.webp'],
    color: 'bg-[#FFE0B2]',
    description: 'Un diseño premium de Reno impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '📦'
  }),
  createProduct({
    id: 'sapete',
    name: 'Sapete',
    category: 'Animalitos',
    image: '/Animalitos/Sapete1-A.webp',
    images: ['/Animalitos/Sapete1-A.webp'],
    color: 'bg-[#E1F5FE]',
    description: 'Un diseño premium de Sapete impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '🐸'
  }),
  createProduct({
    id: 'serpiente',
    name: 'Serpiente',
    category: 'Animalitos',
    image: '/Animalitos/Serpiente1-C.webp',
    images: ['/Animalitos/Serpiente1-C.webp', '/Animalitos/Serpiente2-C.webp', '/Animalitos/Serpiente3-C.webp'],
    color: 'bg-[#ECEFF1]',
    description: 'Un diseño premium de Serpiente impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '🐍'
  }),
  createProduct({
    id: 'stegosaurus',
    name: 'Stegosaurus',
    category: 'Animalitos',
    image: '/Animalitos/Stegosaurus1-A.webp',
    images: ['/Animalitos/Stegosaurus1-A.webp', '/Animalitos/Stegosaurus2-A.webp'],
    color: 'bg-[#FFEBEE]',
    description: 'Un diseño premium de Stegosaurus impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '🦕'
  }),
  createProduct({
    id: 't-rex',
    name: 'T-Rex',
    category: 'Animalitos',
    image: '/Animalitos/T-rex1-A.webp',
    images: ['/Animalitos/T-rex1-A.webp'],
    color: 'bg-[#C8E6C9]',
    description: 'La majestuosidad del T-Rex en una pose de museo.',
    emoji: '🦖'
  }),
  createProduct({
    id: 'tiburon',
    name: 'Tiburón',
    category: 'Animalitos',
    image: '/Animalitos/Tibuiron1-A.webp',
    images: ['/Animalitos/Tibuiron1-A.webp', '/Animalitos/Tiburon2-A.webp'],
    color: 'bg-[#FFCCBC]',
    description: 'Un diseño premium de Tiburón impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '📦'
  }),
  createProduct({
    id: 'tortuga',
    name: 'Tortuga',
    category: 'Animalitos',
    image: '/Animalitos/Tortuga1-A.webp',
    images: ['/Animalitos/Tortuga1-A.webp'],
    color: 'bg-[#FFE0B2]',
    description: 'Un diseño premium de Tortuga impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '🐢'
  }),
  createProduct({
    id: 'triceratops',
    name: 'Triceratops',
    category: 'Animalitos',
    image: '/Animalitos/Triceratops1-A.webp',
    images: ['/Animalitos/Triceratops1-A.webp'],
    color: 'bg-[#FFF176]',
    description: 'Un diseño premium de Triceratops impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '🦖'
  }),
  createProduct({
    id: 'unicornio',
    name: 'Unicornio',
    category: 'Animalitos',
    image: '/Animalitos/Unicornio-A.webp',
    images: ['/Animalitos/Unicornio-A.webp'],
    color: 'bg-[#DCEDC8]',
    description: 'Un diseño premium de Unicornio impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '🦄'
  }),
  createProduct({
    id: 'zorro',
    name: 'Zorro',
    category: 'Animalitos',
    image: '/Animalitos/Zorro1-A.webp',
    images: ['/Animalitos/Zorro1-A.webp', '/Animalitos/Zorro2-A.webp'],
    color: 'bg-[#F3E5F5]',
    description: 'Un diseño premium de Zorro impreso en 3D con alta precisión, ideal para decorar o regalar.',
    emoji: '🦊'
  })
];
