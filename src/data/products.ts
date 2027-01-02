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
    description: 'Un esqueleto con orejas de conejo. Pascua, pero más honesta.',
    emoji: '💀🐰'
  }),
  createProduct({
    id: 'helado',
    name: 'Helado',
    category: 'Pascuas',
    image: '/Pascuas/Helado-A.webp',
    images: ['/Pascuas/Helado-A.webp'],
    color: 'bg-[#BBDEFB]',
    description: 'No se derrite. No se come. No entendió la consigna.',
    emoji: '📦'
  }),
  createProduct({
    id: 'huevete',
    name: 'Huevete',
    category: 'Pascuas',
    image: '/Pascuas/Huevete1-A.webp',
    images: ['/Pascuas/Huevete1-A.webp', '/Pascuas/huevete2-A.webp', '/Pascuas/Huevete3-A.webp'],
    color: 'bg-[#FFF9C4]',
    description: 'Abrís el huevo y hay alguien adentro. Ya es tarde para pedir perdón.',
    emoji: '🐣'
  }),
  createProduct({
    id: 'huevo-orejas',
    name: 'Huevo con Orejas',
    category: 'Pascuas',
    image: '/Pascuas/Huevo-orejas1-B.webp',
    images: ['/Pascuas/Huevo-orejas1-B.webp', '/Pascuas/Huevo-orejas2-B.webp'],
    color: 'bg-[#F3E5F5]',
    description: 'Un huevo con orejas. Escucha todo.',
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
    description: 'Unos huevos en un nido. Nadie se hace cargo.',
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
    description: 'Se puso el gorro en Nochebuena y sigue esperando el brindis.',
    emoji: '💀🎄'
  }),
  createProduct({
    id: 'guantes-navidad',
    name: 'Guantes',
    category: 'Navidad',
    image: '/Navidad/Guantes-navidad1-A.webp',
    images: ['/Navidad/Guantes-navidad1-A.webp'],
    color: 'bg-[#FFCDD2]',
    description: 'Guantes para tus llaves. Tus manos que se arreglen.',
    emoji: '🧤'
  }),
  createProduct({
    id: 'muneco-estatua',
    name: 'Muñeco',
    category: 'Navidad',
    image: '/Navidad/Muneco-estatua1-A.webp',
    images: ['/Navidad/Muneco-estatua1-A.webp'],
    color: 'bg-[#EF9A9A]',
    description: 'Un muñeco de nieve que se sentó. Se cansó de esperar el frío.',
    emoji: '🎅'
  }),
  createProduct({
    id: 'muneco-nieve',
    name: 'Muñeco de Nieve',
    category: 'Navidad',
    image: '/Navidad/Muneco-nieve1-A.webp',
    images: ['/Navidad/Muneco-nieve1-A.webp'],
    color: 'bg-[#FAFAFA]',
    description: 'Navidad con 38 grados y no se derrite.',
    emoji: '☃️'
  }),
  createProduct({
    id: 'zapatos-navidad',
    name: 'Zapatos',
    category: 'Navidad',
    image: '/Navidad/Zapatos-navidad1-A.webp',
    images: ['/Navidad/Zapatos-navidad1-A.webp', '/Navidad/Zapatos-navidad2-A.webp'],
    color: 'bg-[#CFD8DC]',
    description: 'Las botas de Papá Noel. Él no sabe que las tenemos.',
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
    description: 'Vino de otro planeta a mirarte fijo. Misión cumplida.',
    emoji: '👽🦎'
  }),
  createProduct({
    id: 'calabaza',
    name: 'Calabaza',
    category: 'Halloween',
    image: '/Halloween/Calabaza1-A.webp',
    images: ['/Halloween/Calabaza1-A.webp', '/Halloween/Calabaza2-A.webp'],
    color: 'bg-[#FFF3E0]',
    description: 'Una calabaza con cuerpo. Nosotros tampoco preguntamos.',
    emoji: '🎃'
  }),
  createProduct({
    id: 'caldero-de-bruja',
    name: 'Caldero de Bruja',
    category: 'Halloween',
    image: '/Halloween/Caldero-de-bruja-A.webp',
    images: ['/Halloween/Caldero-de-bruja-A.webp'],
    color: 'bg-[#ECEFF1]',
    description: 'No sabemos qué hay adentro. Es verde y con eso alcanza.',
    emoji: '🧙‍♀️'
  }),
  createProduct({
    id: 'contenedor-rojo',
    name: 'Contenedor Rojo',
    category: 'Halloween',
    image: '/Halloween/Contenedor-rojo-A.webp',
    images: ['/Halloween/Contenedor-rojo-A.webp'],
    color: 'bg-[#E1F5FE]',
    description: 'Guarda cosas chiquitas como si fueran secreto de Estado.',
    emoji: '🧊'
  }),
  createProduct({
    id: 'contenedor-verde',
    name: 'Contenedor Verde',
    category: 'Halloween',
    image: '/Halloween/Contenedor-verde-A.webp',
    images: ['/Halloween/Contenedor-verde-A.webp'],
    color: 'bg-[#CFD8DC]',
    description: 'Parece radiactivo. Es para guardar clips.',
    emoji: '📦'
  }),
  createProduct({
    id: 'dedo-bruja',
    name: 'Dedo de Bruja',
    category: 'Halloween',
    image: '/Halloween/Dedo-bruja1-A.webp',
    images: ['/Halloween/Dedo-bruja1-A.webp', '/Halloween/Dedo-bruja2-A.webp'],
    color: 'bg-[#DCEDC8]',
    description: 'Dedo de bruja, con uña y todo. A ella le quedan nueve.',
    emoji: '🧙‍♀️🖐️'
  }),
  createProduct({
    id: 'dedos zombies',
    name: 'Dedos Zombies',
    category: 'Halloween',
    image: '/Halloween/Dedos Zombies1-A.webp',
    images: ['/Halloween/Dedos Zombies1-A.webp', '/Halloween/Dedos zombies2-A.webp'],
    color: 'bg-[#F1F8E9]',
    description: 'Dedos sueltos. El dueño puede pasar a buscarlos en cualquier momento.',
    emoji: '🧟‍♂️🖐️'
  }),
  createProduct({
    id: 'dulce-maiz',
    name: 'Dulce de Maíz',
    category: 'Halloween',
    image: '/Halloween/Dulce-maiz1-A.webp',
    images: ['/Halloween/Dulce-maiz1-A.webp', '/Halloween/Dulce-maiz2-A.webp'],
    color: 'bg-[#FCE4EC]',
    description: 'Parece un caramelo. No lo muerdas.',
    emoji: '🍬'
  }),
  createProduct({
    id: 'esqueleto calabaza',
    name: 'Esqueleto Calabaza',
    category: 'Halloween',
    image: '/Halloween/Esqueleto calabaza-A.webp',
    images: ['/Halloween/Esqueleto calabaza-A.webp'],
    color: 'bg-[#FFE0B2]',
    description: 'Va con la calabaza abajo del brazo. Llega tarde a algo.',
    emoji: '💀🎃'
  }),
  createProduct({
    id: 'esqueleto-alien',
    name: 'Esqueleto Alien',
    category: 'Halloween',
    image: '/Halloween/Esqueleto-alien1-A.webp',
    images: ['/Halloween/Esqueleto-alien1-A.webp', '/Halloween/Esqueleto-alien2-A.webp', '/Halloween/Esqueleto-alien3-A.webp'],
    color: 'bg-[#EDE7F6]',
    description: 'Lo desenterramos y nos miró. Ahora es tu problema.',
    emoji: '💀👽'
  }),
  createProduct({
    id: 'esqueleto-astronauta',
    name: 'Esqueleto Astronauta',
    category: 'Halloween',
    image: '/Halloween/Esqueleto-astronauta1-A.webp',
    images: ['/Halloween/Esqueleto-astronauta1-A.webp', '/Halloween/Esqueleto-astronauta2-A.webp'],
    color: 'bg-[#F5F5F5]',
    description: 'Salió a caminar por la Luna en 1969. Todavía no volvió.',
    emoji: '👨‍🚀💀'
  }),
  createProduct({
    id: 'esqueleto-playero',
    name: 'Esqueleto Playero',
    category: 'Halloween',
    image: '/Halloween/Esqueleto-playero1-A.webp',
    images: ['/Halloween/Esqueleto-playero1-A.webp', '/Halloween/Esqueleto-playero2-A.webp'],
    color: 'bg-[#FFF9C4]',
    description: 'Fue a la playa sin protector solar.',
    emoji: '💀🏖️'
  }),
  createProduct({
    id: 'gato-fantasma',
    name: 'Gato Fantasma',
    category: 'Halloween',
    image: '/Halloween/Gato-fantasma1-A.webp',
    images: ['/Halloween/Gato-fantasma1-A.webp', '/Halloween/Gato-fantasma2-A.webp'],
    color: 'bg-[#FAFAFA]',
    description: 'Un gato con una sábana encima. Da miedo igual.',
    emoji: '🐱👻'
  }),
  createProduct({
    id: 'hacha-calavera',
    name: 'Hacha Calavera',
    category: 'Halloween',
    image: '/Halloween/Hacha-calavera1-A.webp',
    images: ['/Halloween/Hacha-calavera1-A.webp'],
    color: 'bg-[#CFD8DC]',
    description: 'Un hacha para tus llaves. Por si la puerta no abre.',
    emoji: '🪓'
  }),
  createProduct({
    id: 'marciano-ufo',
    name: 'Marciano UFO',
    category: 'Halloween',
    image: '/Halloween/Marciano-UFO1-A.webp',
    images: ['/Halloween/Marciano-UFO1-A.webp', '/Halloween/Marciano-UFO2-A.webp'],
    color: 'bg-[#E8F5E9]',
    description: 'Vino a estudiar la Tierra. Se quedó en un estante.',
    emoji: '🛸'
  }),
  createProduct({
    id: 'pie-grande',
    name: 'Pie Grande',
    category: 'Halloween',
    image: '/Halloween/Pie-grande1-A.webp',
    images: ['/Halloween/Pie-grande1-A.webp', '/Halloween/Pie-grande2-A.webp', '/Halloween/Pie-grande3-A.webp'],
    color: 'bg-[#D7CCC8]',
    description: 'Por fin una foto de Pie Grande que no salió movida.',
    emoji: '👣'
  }),
  createProduct({
    id: 'tentaculo',
    name: 'Tentáculo',
    category: 'Halloween',
    image: '/Halloween/Tentaculo1-B.webp',
    images: ['/Halloween/Tentaculo1-B.webp', '/Halloween/Tentaculo2-B.webp'],
    color: 'bg-[#F8BBD0]',
    description: 'Es solo el tentáculo. No preguntes por el resto.',
    emoji: '🐙'
  }),
  createProduct({
    id: 'ufo-nave',
    name: 'UFO Nave',
    category: 'Halloween',
    image: '/Halloween/UFO-nave1-A.webp',
    images: ['/Halloween/UFO-nave1-A.webp', '/Halloween/UFO-nave2-A.webp'],
    color: 'bg-[#B2EBF2]',
    description: 'Una nave con patas. Aterrizó y siguió caminando.',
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
    description: 'Se sentó. No piensa levantarse.',
    emoji: '🦎'
  }),
  createProduct({
    id: 'botella',
    name: 'Botella',
    category: 'Bonus',
    image: '/Bonus/Botella1-A.webp',
    images: ['/Bonus/Botella1-A.webp'],
    color: 'bg-[#E0F2F1]',
    description: 'Una botella con patas. Nadie le preguntó adónde iba.',
    emoji: '🧪'
  }),
  createProduct({
    id: 'caja-de-jugo',
    name: 'Caja de Jugo',
    category: 'Bonus',
    image: '/Bonus/Caja-de-jugo1-A.webp',
    images: ['/Bonus/Caja-de-jugo1-A.webp', '/Bonus/Caja-de-jugo2-A.webp'],
    color: 'bg-[#FFF3E0]',
    description: 'Jugo de ninguna fruta. Viene con las zapatillas puestas.',
    emoji: '🧃'
  }),
  createProduct({
    id: 'container-de-panda',
    name: 'Contenedor Panda',
    category: 'Bonus',
    image: '/Bonus/Container-de-panda1-B.webp',
    images: ['/Bonus/Container-de-panda1-B.webp'],
    color: 'bg-[#F5F5F5]',
    description: 'Un panda que se abre al medio y te guarda cosas. Él está de acuerdo.',
    emoji: '🐼'
  }),
  createProduct({
    id: 'contenedor-de-huevo',
    name: 'Contenedor Huevo',
    category: 'Bonus',
    image: '/Bonus/Contenedor-de-huevo-B.webp',
    images: ['/Bonus/Contenedor-de-huevo-B.webp'],
    color: 'bg-[#FFF9C4]',
    description: 'Un huevo para guardar lo que quieras. Hasta un sapo: ya probamos.',
    emoji: '🥚'
  }),
  createProduct({
    id: 'contenedor-de-oso',
    name: 'Contenedor Oso',
    category: 'Bonus',
    image: '/Bonus/Contenedor-de-oso1-B.webp',
    images: ['/Bonus/Contenedor-de-oso1-B.webp', '/Bonus/Contenedor-de-oso2-B.webp'],
    color: 'bg-[#D7CCC8]',
    description: 'Le sacás la cabeza y guardás tus cosas. No se lo toma a mal.',
    emoji: '🐻'
  }),
  createProduct({
    id: 'cthulhu',
    name: 'Cthulhu',
    category: 'Bonus',
    image: '/Bonus/Chutulu1-A.webp',
    images: ['/Bonus/Chutulu1-A.webp', '/Bonus/Chutulu2-A.webp', '/Bonus/Chutulu3-A.webp'],
    color: 'bg-[#C5CAE9]',
    description: 'El horror cósmico, pero chiquito y con cara de que lo retaron.',
    emoji: '🐙👹'
  }),
  createProduct({
    id: 'emoji-wow',
    name: 'Emoji WOW',
    category: 'Bonus',
    image: '/Bonus/Emoju-WOW-A.webp',
    images: ['/Bonus/Emoju-WOW-A.webp'],
    color: 'bg-[#FFF176]',
    description: 'La cara de tu familia cuando le cuentes en qué gastaste la plata.',
    emoji: '😲'
  }),
  createProduct({
    id: 'gatito-escultura',
    name: 'Gatito Escultura',
    category: 'Bonus',
    image: '/Bonus/Gatito-escultura-A.webp',
    images: ['/Bonus/Gatito-escultura-A.webp'],
    color: 'bg-[#CFD8DC]',
    description: 'Un gato que no tira nada del estante. Por ahora.',
    emoji: '🐱'
  }),
  createProduct({
    id: 'granja',
    name: 'Granero',
    category: 'Bonus',
    image: '/Bonus/Granja1-D.webp',
    images: ['/Bonus/Granja1-D.webp', '/Bonus/Granja2-D.webp', '/Bonus/Granja3-D.webp'],
    color: 'bg-[#BCAAA4]',
    description: 'Un granero que entra en tu escritorio. Las vacas corren por tu cuenta.',
    emoji: '🏚️'
  }),
  createProduct({
    id: 'lata',
    name: 'Lata',
    category: 'Bonus',
    image: '/Bonus/Lata1-A.webp',
    images: ['/Bonus/Lata1-A.webp'],
    color: 'bg-[#B0BEC5]',
    description: 'Una lata con patas. No tiene gas ni apuro.',
    emoji: '🥫'
  }),
  createProduct({
    id: 'libro-verde',
    name: 'Libro Verde',
    category: 'Bonus',
    image: '/Bonus/Libro-verde-A.webp',
    images: ['/Bonus/Libro-verde-A.webp'],
    color: 'bg-[#BBDEFB]',
    description: 'Dos piezas, cero páginas leídas. Igual queda culto en el estante.',
    emoji: '📚'
  }),
  createProduct({
    id: 'llavero-libro',
    name: 'Llavero Libro',
    category: 'Bonus',
    image: '/Bonus/Llavero-libro-A.webp',
    images: ['/Bonus/Llavero-libro-A.webp'],
    color: 'bg-[#E0F2F1]',
    description: 'El único libro que vas a llevar a todos lados.',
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
    description: 'Un picnic sin hormigas.',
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
    description: 'Lo programamos para no hacer nada. Es el mejor en lo suyo.',
    emoji: '🤖'
  }),
  createProduct({
    id: 'robot-gris',
    name: 'Robot Gris',
    category: 'Bonus',
    image: '/Bonus/Robot-gris1-A.webp',
    images: ['/Bonus/Robot-gris1-A.webp', '/Bonus/Robot-gris2-A.webp'],
    color: 'bg-[#E8F5E9]',
    description: 'Igual al de bronce, pero gris. Él insiste en que no se parecen.',
    emoji: '🤖🩶'
  }),
  createProduct({
    id: 'sandalia',
    name: 'Sandalia',
    category: 'Bonus',
    image: '/Bonus/Sandalia1-A.webp',
    images: ['/Bonus/Sandalia1-A.webp', '/Bonus/Sandalia2-A.webp'],
    color: 'bg-[#FFCC80]',
    description: 'Una ojota sola. La otra la perdiste en la costa.',
    emoji: '🩴'
  }),
  createProduct({
    id: 't-rex-verde',
    name: 'T-Rex Verde',
    category: 'Bonus',
    image: '/Bonus/T-rex-verde1-A.webp',
    images: ['/Bonus/T-rex-verde1-A.webp', '/Bonus/T-rex-verde2-A.webp'],
    color: 'bg-[#C8E6C9]',
    description: 'Un depredador de temer. Acá, sentado mirando el techo.',
    emoji: '🦖'
  }),
  createProduct({
    id: 'zapatilla-lapicero',
    name: 'Zapatilla Contenedor',
    category: 'Bonus',
    image: '/Bonus/Zapatilla-lapicero-A.webp',
    images: ['/Bonus/Zapatilla-lapicero-A.webp'],
    color: 'bg-[#FFCDD2]',
    description: 'Una zapatilla para tus lápices. Talle único.',
    emoji: '👟'
  }),
  createProduct({
    id: 'zapatilla-llavero',
    name: 'Zapatilla Llavero',
    category: 'Bonus',
    image: '/Bonus/Zapatilla-llavero1-A.webp',
    images: ['/Bonus/Zapatilla-llavero1-A.webp', '/Bonus/Zapatilla-llavero2-A.webp'],
    color: 'bg-[#BBDEFB]',
    description: 'Una zapatilla para tus llaves. Ahora se te escapan más rápido.',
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
    description: 'Para decir "te quiero" sin tener que escribir nada.',
    emoji: '💌'
  }),
  createProduct({
    id: 'pajaritos',
    name: 'Pajaritos',
    category: 'Amor',
    image: '/amor/pajaritos1-A.webp',
    images: ['/amor/pajaritos1-A.webp', '/amor/pajaritos2-A.webp'],
    color: 'bg-[#C8E6C9]',
    description: 'Dos pajaritos que se miran. Uno de los dos sos vos.',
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
    description: 'No pica, no zumba y no hace miel. Igual la vas a querer.',
    emoji: '🐝'
  }),
  createProduct({
    id: 'ajolote',
    name: 'Ajolote',
    category: 'Animalitos',
    image: '/Animalitos/Ajolote1-A.webp',
    images: ['/Animalitos/Ajolote1-A.webp', '/Animalitos/Ajolote2-A.webp', '/Animalitos/Ajolote3-A.webp'],
    color: 'bg-[#F3E5F5]',
    description: 'En la naturaleza está en peligro. Acá imprimimos los que hagan falta.',
    emoji: '👽🦎'
  }),
  createProduct({
    id: 'arania',
    name: 'Araña',
    category: 'Animalitos',
    image: '/Animalitos/Arania1-A.webp',
    images: ['/Animalitos/Arania1-A.webp', '/Animalitos/Arania2-A.webp', '/Animalitos/Arania3-A.webp'],
    color: 'bg-[#CFD8DC]',
    description: 'Ocho patas y cero intención de asustarte.',
    emoji: '🕷️'
  }),
  createProduct({
    id: 'ardilla',
    name: 'Ardilla',
    category: 'Animalitos',
    image: '/Animalitos/Aridlla1-A.webp',
    images: ['/Animalitos/Aridlla1-A.webp', '/Animalitos/Ardilla2-A.webp'],
    color: 'bg-[#D7CCC8]',
    description: 'Se olvidó dónde dejó las nueces. Te mira por las dudas.',
    emoji: '🐿️'
  }),
  createProduct({
    id: 'babosa',
    name: 'Babosa',
    category: 'Animalitos',
    image: '/Animalitos/Babosa1-A.webp',
    images: ['/Animalitos/Babosa1-A.webp', '/Animalitos/Babosa2-A.webp', '/Animalitos/Babosa3-A.webp'],
    color: 'bg-[#FFD1DC]',
    description: 'Una babosa con casa propia. Nosotros todavía no.',
    emoji: '🐌'
  }),
  createProduct({
    id: 'ballena',
    name: 'Ballena',
    category: 'Animalitos',
    image: '/Animalitos/Ballena1-A.webp',
    images: ['/Animalitos/Ballena1-A.webp', '/Animalitos/Ballena2-A.webp', '/Animalitos/Ballena3-A.webp', '/Animalitos/Ballena4-A.webp'],
    color: 'bg-[#BBDEFB]',
    description: 'Una ballena que entra en la mano. Algo calculamos mal.',
    emoji: '🐋'
  }),
  createProduct({
    id: 'ballena-azul',
    name: 'Ballena Azul',
    category: 'Animalitos',
    image: '/Animalitos/Ballena-azul1-A.webp',
    images: ['/Animalitos/Ballena-azul1-A.webp', '/Animalitos/Ballena-azul2-A.webp', '/Animalitos/Ballena-azul3-A.webp', '/Animalitos/Ballena-azul4-A.webp'],
    color: 'bg-[#BBDEFB]',
    description: 'El animal más grande del mundo, versión monoambiente.',
    emoji: '🐋'
  }),
  createProduct({
    id: 'bebe conejo',
    name: 'Bebé Conejo',
    category: 'Animalitos',
    image: '/Animalitos/Bebe Conejo1-A.webp',
    images: ['/Animalitos/Bebe Conejo1-A.webp', '/Animalitos/Bebe Conejo2-A.webp'],
    color: 'bg-[#F8BBD0]',
    description: 'Un bebé conejo. No hay chiste, miralo.',
    emoji: '📦'
  }),
  createProduct({
    id: 'brontosaurio',
    name: 'Brontosaurio',
    category: 'Animalitos',
    image: '/Animalitos/Brontosaurio-A.webp',
    images: ['/Animalitos/Brontosaurio-A.webp'],
    color: 'bg-[#FFCCBC]',
    description: 'Esperó 150 millones de años para estar en tu escritorio.',
    emoji: '🦕'
  }),
  createProduct({
    id: 'carpincho',
    name: 'Carpincho',
    category: 'Animalitos',
    image: '/Animalitos/Carpincho1-A.webp',
    images: ['/Animalitos/Carpincho1-A.webp', '/Animalitos/Carpincho2-A.webp'],
    color: 'bg-[#FCE4EC]',
    description: 'No le preocupa nada. Podrías aprender.',
    emoji: '🦦'
  }),
  createProduct({
    id: 'cerdo',
    name: 'Cerdo',
    category: 'Animalitos',
    image: '/Animalitos/Cerdo1-A.webp',
    images: ['/Animalitos/Cerdo1-A.webp', '/Animalitos/Cerdo2-A.webp', '/Animalitos/Cerdo3-A.webp'],
    color: 'bg-[#F1F8E9]',
    description: 'Un chancho con cintura. La ciencia avanza.',
    emoji: '🐷'
  }),
  createProduct({
    id: 'cocodrilo',
    name: 'Cocodrilo',
    category: 'Animalitos',
    image: '/Animalitos/Cocodrilo1-A.webp',
    images: ['/Animalitos/Cocodrilo1-A.webp', '/Animalitos/Cocodrilo2-A.webp'],
    color: 'bg-[#FFF176]',
    description: 'Está quieto para que te confíes.',
    emoji: '🐊'
  }),
  createProduct({
    id: 'conejo',
    name: 'Conejo',
    category: 'Animalitos',
    image: '/Animalitos/Conejo1-A.webp',
    images: ['/Animalitos/Conejo1-A.webp', '/Animalitos/Conejo2-A.webp', '/Animalitos/Conejo3-A.webp'],
    color: 'bg-[#FFCDD2]',
    description: 'Se paró en dos patas para que lo tomen en serio. No funcionó.',
    emoji: '🐰'
  }),
  createProduct({
    id: 'delfin',
    name: 'Delfín',
    category: 'Animalitos',
    image: '/Animalitos/Delfin1-A.webp',
    images: ['/Animalitos/Delfin1-A.webp'],
    color: 'bg-[#E0F2F1]',
    description: 'Es más inteligente que nosotros. Lo disimula.',
    emoji: '🐬'
  }),
  createProduct({
    id: 'dragon',
    name: 'Dragón',
    category: 'Animalitos',
    image: '/Animalitos/Dragon1-C.webp',
    images: ['/Animalitos/Dragon1-C.webp', '/Animalitos/Dragon2-C.webp', '/Animalitos/Dragon3-C.webp'],
    color: 'bg-[#FCE4EC]',
    description: 'Cuida tesoros. Por ahora le tocaron tus llaves y tres monedas.',
    emoji: '🐉'
  }),
  createProduct({
    id: 'dragon-bebe',
    name: 'Dragón Bebé',
    category: 'Animalitos',
    image: '/Animalitos/Dragon-bebe1-B.webp',
    images: ['/Animalitos/Dragon-bebe1-B.webp', '/Animalitos/Dragon-bebe2-B.webp'],
    color: 'bg-[#E8F5E9]',
    description: 'Todavía no tira fuego. Dale tiempo.',
    emoji: '🐉👶'
  }),
  createProduct({
    id: 'dragon-del-amor',
    name: 'Dragón del Amor',
    category: 'Animalitos',
    image: '/Animalitos/Dragon-del-amor1-B.webp',
    images: ['/Animalitos/Dragon-del-amor1-B.webp', '/Animalitos/Dragon-del-amor2-B.webp'],
    color: 'bg-[#EDE7F6]',
    description: 'Un dragón que vino a hablar de sus sentimientos.',
    emoji: '🐉💖'
  }),
  createProduct({
    id: 'dragones-colore',
    name: 'Dragones de Colores',
    category: 'Animalitos',
    image: '/Animalitos/Dragones-colore1-C.webp',
    images: ['/Animalitos/Dragones-colore1-C.webp', '/Animalitos/Dragones-colore2-C.webp'],
    color: 'bg-[#E0F2F1]',
    description: 'Íbamos a hacer uno solo. Después vimos los otros colores.',
    emoji: '🐉🎨'
  }),
  createProduct({
    id: 'elefante',
    name: 'Elefante',
    category: 'Animalitos',
    image: '/Animalitos/Elefante1-A.webp',
    images: ['/Animalitos/Elefante1-A.webp', '/Animalitos/Elefante2-A.webp'],
    color: 'bg-[#CFD8DC]',
    description: 'Nunca se olvida de nada. Ni de lo que dijiste en 2019.',
    emoji: '🐘'
  }),
  createProduct({
    id: 'escorpion',
    name: 'Escorpión',
    category: 'Animalitos',
    image: '/Animalitos/Escorpion1-B.webp',
    images: ['/Animalitos/Escorpion1-B.webp', '/Animalitos/Escorpion2-B.webp'],
    color: 'bg-[#B0BEC5]',
    description: 'No pica. Se lo tomó bastante bien.',
    emoji: '📦'
  }),
  createProduct({
    id: 'estrella-de-mar',
    name: 'Estrella de Mar',
    category: 'Animalitos',
    image: '/Animalitos/Estrella-de-mar1-A.webp',
    images: ['/Animalitos/Estrella-de-mar1-A.webp', '/Animalitos/Estrella-de-mar2-A.webp', '/Animalitos/Estrella-de-mar3-A.webp', '/Animalitos/Estrella-de-mar4-A.webp'],
    color: 'bg-[#FFCCBC]',
    description: 'Cinco brazos y ninguno para ayudar.',
    emoji: '⭐'
  }),
  createProduct({
    id: 'foca',
    name: 'Foca',
    category: 'Animalitos',
    image: '/Animalitos/Foca1-A.webp',
    images: ['/Animalitos/Foca1-A.webp', '/Animalitos/Foca2-A.webp', '/Animalitos/Foca3-A.webp'],
    color: 'bg-[#B2EBF2]',
    description: 'Aplaude por dentro.',
    emoji: '🦭'
  }),
  createProduct({
    id: 'gato',
    name: 'Gato',
    category: 'Animalitos',
    image: '/Animalitos/Gato1-A.webp',
    images: ['/Animalitos/Gato1-A.webp', '/Animalitos/Gato2-A.webp', '/Animalitos/Gato3-A.webp'],
    color: 'bg-[#FAFAFA]',
    description: 'Te ignora como uno de verdad, pero sin pelos en la ropa.',
    emoji: '🐱👻'
  }),
  createProduct({
    id: 'gecko',
    name: 'Gecko',
    category: 'Animalitos',
    image: '/Animalitos/Gecko1-A.webp',
    images: ['/Animalitos/Gecko1-A.webp', '/Animalitos/Gecko2-A.webp'],
    color: 'bg-[#FCE4EC]',
    description: 'Los de verdad caminan por las paredes. Este necesita que lo subas.',
    emoji: '🦎'
  }),
  createProduct({
    id: 'grande dragon',
    name: 'Dragón Grande',
    category: 'Animalitos',
    image: '/Animalitos/Grande Dragon1-C.webp',
    images: ['/Animalitos/Grande Dragon1-C.webp', '/Animalitos/Grande Dragon2-C.webp', '/Animalitos/Grande Dragon3-C.webp'],
    color: 'bg-[#FFCDD2]',
    description: 'Como el dragón, pero más. Avisá en tu casa antes de pedirlo.',
    emoji: '📦'
  }),
  createProduct({
    id: 'gusanitos',
    name: 'Gusanitos',
    category: 'Animalitos',
    image: '/Animalitos/Gusanitos-A.webp',
    images: ['/Animalitos/Gusanitos-A.webp'],
    color: 'bg-[#FFCCBC]',
    description: 'Gusanos con un regalo en la cabeza. Nadie los pidió. Igual los hicimos.',
    emoji: '📦'
  }),
  createProduct({
    id: 'jirafa',
    name: 'Jirafa',
    category: 'Animalitos',
    image: '/Animalitos/Jirafa1-A.webp',
    images: ['/Animalitos/Jirafa1-A.webp'],
    color: 'bg-[#BBDEFB]',
    description: 'Ve todo desde arriba. No opina, pero se nota.',
    emoji: '🦒'
  }),
  createProduct({
    id: 'lagartija',
    name: 'Lagartija',
    category: 'Animalitos',
    image: '/Animalitos/Lagartija1-A.webp',
    images: ['/Animalitos/Lagartija1-A.webp'],
    color: 'bg-[#B2EBF2]',
    description: 'Toma sol sin sol.',
    emoji: '🦎'
  }),
  createProduct({
    id: 'leon',
    name: 'León',
    category: 'Animalitos',
    image: '/Animalitos/Leon1-A.webp',
    images: ['/Animalitos/Leon1-A.webp', '/Animalitos/Leon2-A.webp'],
    color: 'bg-[#CFD8DC]',
    description: 'El rey de la selva, sin selva.',
    emoji: '🦁'
  }),
  createProduct({
    id: 'manati',
    name: 'Manatí',
    category: 'Animalitos',
    image: '/Animalitos/Manati1-A.webp',
    images: ['/Animalitos/Manati1-A.webp'],
    color: 'bg-[#FFF3E0]',
    description: 'Cara de lunes, todos los días.',
    emoji: '📦'
  }),
  createProduct({
    id: 'meduza',
    name: 'Medusa',
    category: 'Animalitos',
    image: '/Animalitos/Meduza1-A.webp',
    images: ['/Animalitos/Meduza1-A.webp', '/Animalitos/Meduza2-A.webp'],
    color: 'bg-[#FFD1DC]',
    description: 'Va por la vida sin huesos y sin apuro.',
    emoji: '🪼'
  }),
  createProduct({
    id: 'mono',
    name: 'Mono',
    category: 'Animalitos',
    image: '/Animalitos/Mono1-A.webp',
    images: ['/Animalitos/Mono1-A.webp', '/Animalitos/Mono2-A.webp', '/Animalitos/Mono3-A.webp'],
    color: 'bg-[#C5CAE9]',
    description: 'Le falta una banana y no puede pensar en otra cosa.',
    emoji: '🐵'
  }),
  createProduct({
    id: 'murcielago',
    name: 'Murciélago',
    category: 'Animalitos',
    image: '/Animalitos/Murcielago1-A.webp',
    images: ['/Animalitos/Murcielago1-A.webp'],
    color: 'bg-[#E8F5E9]',
    description: 'Duerme de día, mira de noche y no paga alquiler.',
    emoji: '🦇'
  }),
  createProduct({
    id: 'narval',
    name: 'Narval',
    category: 'Animalitos',
    image: '/Animalitos/Narval1-A.webp',
    images: ['/Animalitos/Narval1-A.webp', '/Animalitos/Narval2-A.webp'],
    color: 'bg-[#F3E5F5]',
    description: 'Una ballena con un cuerno. La naturaleza estaba probando cosas.',
    emoji: '🐳'
  }),
  createProduct({
    id: 'nessi',
    name: 'Nessi',
    category: 'Animalitos',
    image: '/Animalitos/Nessi1-A.webp',
    images: ['/Animalitos/Nessi1-A.webp', '/Animalitos/Nessi2-A.webp', '/Animalitos/Nessi3-A.webp'],
    color: 'bg-[#B2DFDB]',
    description: 'Años buscándola en un lago y estaba en nuestra impresora.',
    emoji: '🦕'
  }),
  createProduct({
    id: 'oruga',
    name: 'Oruga',
    category: 'Animalitos',
    image: '/Animalitos/Oruga1-A.webp',
    images: ['/Animalitos/Oruga1-A.webp', '/Animalitos/Oruga2-A.webp', '/Animalitos/Oruga3-A.webp'],
    color: 'bg-[#DCEDC8]',
    description: 'Algún día va a ser mariposa. No la apures.',
    emoji: '🐛'
  }),
  createProduct({
    id: 'oso',
    name: 'Oso',
    category: 'Animalitos',
    image: '/Animalitos/Oso1-A.webp',
    images: ['/Animalitos/Oso1-A.webp', '/Animalitos/Oso2-A.webp'],
    color: 'bg-[#FFEBEE]',
    description: 'Abraza poco, pero es por el tamaño.',
    emoji: '🐻'
  }),
  createProduct({
    id: 'oveja',
    name: 'Oveja',
    category: 'Animalitos',
    image: '/Animalitos/Oveja1-A.webp',
    images: ['/Animalitos/Oveja1-A.webp', '/Animalitos/Oveja2-A.webp', '/Animalitos/Oveja3-A.webp'],
    color: 'bg-[#F5F5F5]',
    description: 'Contala cuando no puedas dormir. Es una sola, no tarda mucho.',
    emoji: '🐑'
  }),
  createProduct({
    id: 'pato',
    name: 'Pato',
    category: 'Animalitos',
    image: '/Animalitos/Pato1-A.webp',
    images: ['/Animalitos/Pato1-A.webp', '/Animalitos/Pato2-A.webp'],
    color: 'bg-[#FFF59D]',
    description: 'Cuac.',
    emoji: '🦆'
  }),
  createProduct({
    id: 'pavo',
    name: 'Pavo',
    category: 'Animalitos',
    image: '/Animalitos/Pavo1-A.webp',
    images: ['/Animalitos/Pavo1-A.webp'],
    color: 'bg-[#F8BBD0]',
    description: 'Contento de que acá no se festeje Acción de Gracias.',
    emoji: '🦚'
  }),
  createProduct({
    id: 'pequeno pulpo',
    name: 'Pequeño Pulpo',
    category: 'Animalitos',
    image: '/Animalitos/Pequeno Pulpo1-B.webp',
    images: ['/Animalitos/Pequeno Pulpo1-B.webp', '/Animalitos/Pequeno Pulpo2-B.webp'],
    color: 'bg-[#EDE7F6]',
    description: 'Ocho brazos chiquitos. Todos ocupados.',
    emoji: '📦'
  }),
  createProduct({
    id: 'pequeno-ajolote',
    name: 'Pequeño Ajolote',
    category: 'Animalitos',
    image: '/Animalitos/Pequeno-ajolote1-A.webp',
    images: ['/Animalitos/Pequeno-ajolote1-A.webp', '/Animalitos/Pequeno-ajolote2-A.webp'],
    color: 'bg-[#CFD8DC]',
    description: 'El ajolote, pero más chico. Ocupa menos y te mira igual.',
    emoji: '🦎👶'
  }),
  createProduct({
    id: 'pequeno-cocodrilo',
    name: 'Pequeño Cocodrilo',
    category: 'Animalitos',
    image: '/Animalitos/Pequeno-Cocodrilo1-A.webp',
    images: ['/Animalitos/Pequeno-Cocodrilo1-A.webp', '/Animalitos/Pequeno-Cocodrilo2-A.webp'],
    color: 'bg-[#FFCC80]',
    description: 'Todavía no da miedo. Está trabajando en eso.',
    emoji: '🐊👶'
  }),
  createProduct({
    id: 'pequeno-dragon',
    name: 'Pequeño Dragón',
    category: 'Animalitos',
    image: '/Animalitos/Pequeno-Dragon1-A.webp',
    images: ['/Animalitos/Pequeno-Dragon1-A.webp', '/Animalitos/Pequeno-Dragon2-A.webp'],
    color: 'bg-[#D7CCC8]',
    description: 'Quiere quemar una aldea. Le da para una tostada.',
    emoji: '📦'
  }),
  createProduct({
    id: 'pequeno-gato',
    name: 'Pequeño Gato',
    category: 'Animalitos',
    image: '/Animalitos/Pequeno-gato1-A.webp',
    images: ['/Animalitos/Pequeno-gato1-A.webp', '/Animalitos/Pequeno-gato2-A.webp'],
    color: 'bg-[#BBDEFB]',
    description: 'El mismo desprecio, en menos espacio.',
    emoji: '🐱👶'
  }),
  createProduct({
    id: 'pequeno-tiburon',
    name: 'Pequeño Tiburón',
    category: 'Animalitos',
    image: '/Animalitos/Pequeno-tiburon1-A.webp',
    images: ['/Animalitos/Pequeno-tiburon1-A.webp', '/Animalitos/Pequeno-tiburon2-A.webp'],
    color: 'bg-[#FFCCBC]',
    description: 'Cuida tus llaves. No le ofrezcas la mano.',
    emoji: '📦'
  }),
  createProduct({
    id: 'perrito',
    name: 'Perrito',
    category: 'Animalitos',
    image: '/Animalitos/Perrito1-A.webp',
    images: ['/Animalitos/Perrito1-A.webp', '/Animalitos/Perrito2-A.webp'],
    color: 'bg-[#FFFACD]',
    description: 'Le dijimos "quieto" y lo cumple mejor que nadie.',
    emoji: '🐶'
  }),
  createProduct({
    id: 'pinguino',
    name: 'Pingüino',
    category: 'Animalitos',
    image: '/Animalitos/Pinguino1-A.webp',
    images: ['/Animalitos/Pinguino1-A.webp', '/Animalitos/Pinguino2-A.webp', '/Animalitos/Pinguino3-A.webp'],
    color: 'bg-[#ECEFF1]',
    description: 'Siempre de traje. Nunca lo invitan a nada.',
    emoji: '🐧'
  }),
  createProduct({
    id: 'puercoespin',
    name: 'Puercoespín',
    category: 'Animalitos',
    image: '/Animalitos/Puercoespin1-A.webp',
    images: ['/Animalitos/Puercoespin1-A.webp', '/Animalitos/Puercoespin2-A.webp'],
    color: 'bg-[#FFFACD]',
    description: 'Pinches que no pinchan. Puro marketing.',
    emoji: '🦔'
  }),
  createProduct({
    id: 'pulpo',
    name: 'Pulpo',
    category: 'Animalitos',
    image: '/Animalitos/Pulpo1-B.webp',
    images: ['/Animalitos/Pulpo1-B.webp', '/Animalitos/Pulpo2-B.webp', '/Animalitos/Pulpo3-B.webp'],
    color: 'bg-[#F3E5F5]',
    description: 'Ocho tentáculos y ninguno te alcanza el mate.',
    emoji: '🐙'
  }),
  createProduct({
    id: 'reno',
    name: 'Reno',
    category: 'Animalitos',
    image: '/Animalitos/Reno-A.webp',
    images: ['/Animalitos/Reno-A.webp'],
    color: 'bg-[#FFE0B2]',
    description: 'Trabaja una noche al año. Un genio.',
    emoji: '📦'
  }),
  createProduct({
    id: 'sapete',
    name: 'Sapotote',
    category: 'Animalitos',
    image: '/Animalitos/Sapete1-A.webp',
    images: ['/Animalitos/Sapete1-A.webp'],
    color: 'bg-[#E1F5FE]',
    description: 'No sabemos por qué lo hicimos. Pero miralo.',
    emoji: '🐸'
  }),
  createProduct({
    id: 'serpiente',
    name: 'Serpiente',
    category: 'Animalitos',
    image: '/Animalitos/Serpiente1-C.webp',
    images: ['/Animalitos/Serpiente1-C.webp', '/Animalitos/Serpiente2-C.webp', '/Animalitos/Serpiente3-C.webp'],
    color: 'bg-[#ECEFF1]',
    description: 'Se retuerce toda. No sabemos si está bien o es así.',
    emoji: '🐍'
  }),
  createProduct({
    id: 'stegosaurus',
    name: 'Stegosaurus',
    category: 'Animalitos',
    image: '/Animalitos/Stegosaurus1-A.webp',
    images: ['/Animalitos/Stegosaurus1-A.webp', '/Animalitos/Stegosaurus2-A.webp'],
    color: 'bg-[#FFEBEE]',
    description: 'Placas en el lomo y cerebro de nuez. Lo queremos igual.',
    emoji: '🦕'
  }),
  createProduct({
    id: 't-rex',
    name: 'T-Rex',
    category: 'Animalitos',
    image: '/Animalitos/T-rex1-A.webp',
    images: ['/Animalitos/T-rex1-A.webp'],
    color: 'bg-[#C8E6C9]',
    description: 'El terror del Cretácico, acostado boca abajo.',
    emoji: '🦖'
  }),
  createProduct({
    id: 'tiburon',
    name: 'Tiburón',
    category: 'Animalitos',
    image: '/Animalitos/Tibuiron1-A.webp',
    images: ['/Animalitos/Tibuiron1-A.webp', '/Animalitos/Tiburon2-A.webp'],
    color: 'bg-[#FFCCBC]',
    description: 'Con la musiquita de fondo da más miedo. La ponés vos.',
    emoji: '📦'
  }),
  createProduct({
    id: 'tortuga',
    name: 'Tortuga',
    category: 'Animalitos',
    image: '/Animalitos/Tortuga1-A.webp',
    images: ['/Animalitos/Tortuga1-A.webp'],
    color: 'bg-[#FFE0B2]',
    description: 'Llega tarde a todos lados. Por suerte, del envío nos ocupamos nosotros.',
    emoji: '🐢'
  }),
  createProduct({
    id: 'triceratops',
    name: 'Triceratops',
    category: 'Animalitos',
    image: '/Animalitos/Triceratops1-A.webp',
    images: ['/Animalitos/Triceratops1-A.webp'],
    color: 'bg-[#FFF176]',
    description: 'Tres cuernos y ningún enemigo.',
    emoji: '🦖'
  }),
  createProduct({
    id: 'unicornio',
    name: 'Unicornio',
    category: 'Animalitos',
    image: '/Animalitos/Unicornio-A.webp',
    images: ['/Animalitos/Unicornio-A.webp'],
    color: 'bg-[#DCEDC8]',
    description: 'Existe. Lo imprimimos un martes.',
    emoji: '🦄'
  }),
  createProduct({
    id: 'zorro',
    name: 'Zorro',
    category: 'Animalitos',
    image: '/Animalitos/Zorro1-A.webp',
    images: ['/Animalitos/Zorro1-A.webp', '/Animalitos/Zorro2-A.webp'],
    color: 'bg-[#F3E5F5]',
    description: 'Tan astuto que ya te convenció de mirarlo.',
    emoji: '🦊'
  })
];
