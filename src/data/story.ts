// Copy for the storytelling sections: the home "season in chapters", the About page, the Genetics offer cards
// and the social proof on Remates. Facts come from @haciendasurucu posts (engagement counted 5 Dec 2026).
import type { L } from '../i18n/ui';

const x = (es: string, en: string, pt: string): L => ({ es, en, pt });

/** Instagram numbers we quote. Update when a post is re-counted. */
export const ig = {
  followers: 5500,
  expocruzViews: 26909,
  expocruzLikes: 1270,
  explainsViews: 5498,
  amiraViews: 1836,
};

// ---------- Home: the 2026 season, told in chapters ----------
export const season = {
  eyebrow: x('Temporada 2026', 'The 2026 season', 'Temporada 2026'),
  title: x('Del campo a la pista, en cinco capítulos', 'From the range to the ring, in five chapters', 'Do campo à pista, em cinco capítulos'),
  lead: x(
    'Cada número de Urucú tiene una historia detrás. Esta es la de 2026.',
    'Every Urucú number has a story behind it. This is 2026’s.',
    'Cada número da Urucú tem uma história por trás. Esta é a de 2026.',
  ),
  ch: {
    field: {
      kicker: x('Hacienda Pesquería · San Matías', 'Hacienda Pesquería · San Matías', 'Hacienda Pesquería · San Matías'),
      title: x('Todo empieza a campo', 'It all starts on open range', 'Tudo começa a campo'),
      body: x(
        'Nuestros animales nacen y se crían a pasto en el trópico boliviano. Allí la rusticidad no es una promesa: es la condición para quedarse en el plantel.',
        'Our cattle are born and raised on grass in the Bolivian tropics. There, hardiness is not a promise: it is the condition for staying in the herd.',
        'Nossos animais nascem e são criados a pasto no trópico boliviano. Ali a rusticidade não é promessa: é a condição para ficar no plantel.',
      ),
      stat: x('razas cebuinas en selección', 'zebu breeds under selection', 'raças zebuínas em seleção'),
    },
    fertility: {
      kicker: x('Inseminación artificial · servicio único', 'Artificial insemination · single service', 'Inseminação artificial · serviço único'),
      title: x('Una sola inseminación', 'A single insemination', 'Uma única inseminação'),
      body: x(
        'La fertilidad es el rasgo que más paga en una ganadería, así que la medimos. Tres toros jóvenes Urucú, una sola IA por vaca:',
        'Fertility is the trait that pays most in a cattle operation, so we measure it. Three young Urucú bulls, one AI per cow:',
        'A fertilidade é a característica que mais paga numa pecuária, por isso a medimos. Três touros jovens Urucú, uma única IA por vaca:',
      ),
      stat: x('de preñez promedio', 'average pregnancy rate', 'de prenhez média'),
    },
    top: {
      kicker: x('Evaluación genética MGTe', 'MGTe genetic evaluation', 'Avaliação genética MGTe'),
      title: x('El 1% de la raza', 'The top 1% of the breed', 'O 1% da raça'),
      body: x(
        'Galáctico FIV Urucú, hijo de la gran Cerimonia FIV Camparino, es positivo en todas las características evaluadas. Genética que se demuestra en los números.',
        'Galáctico FIV Urucú, out of the great Cerimonia FIV Camparino, is positive for every trait evaluated. Genetics that prove themselves in the numbers.',
        'Galáctico FIV Urucú, filho da grande Cerimonia FIV Camparino, é positivo em todas as características avaliadas. Genética que se comprova nos números.',
      ),
      cta: x('Conocer a Galáctico', 'Meet Galáctico', 'Conhecer o Galáctico'),
    },
    ring: {
      kicker: x('FexpoSIV y Expocruz 2026 · Sindi', 'FexpoSIV and Expocruz 2026 · Sindi', 'FexpoSIV e Expocruz 2026 · Sindi'),
      title: x('Y la pista lo confirma', 'And the ring confirms it', 'E a pista confirma'),
      body: x(
        '2258 FIV Camparino se coronó Gran Campeona en FexpoSIV y Reservada Gran Campeona en Expocruz. A su lado, seis premios más para el plantel Sindi.',
        '2258 FIV Camparino was crowned Grand Champion at FexpoSIV and Reserve Grand Champion at Expocruz. Beside her, six more prizes for the Sindi herd.',
        '2258 FIV Camparino foi coroada Grande Campeã na FexpoSIV e Reservada Grande Campeã na Expocruz. Ao seu lado, mais seis prêmios para o plantel Sindi.',
      ),
      stat: x('premios en FexpoSIV 2026', 'prizes at FexpoSIV 2026', 'prêmios na FexpoSIV 2026'),
    },
    crowd: {
      kicker: x('Instagram · @haciendasurucu', 'Instagram · @haciendasurucu', 'Instagram · @haciendasurucu'),
      title: x('Y el campo lo vio', 'And the whole industry saw it', 'E o campo viu'),
      body: x(
        'Nuestro reel de Expocruz 2026 con la raza Sindi es nuestra publicación más vista. Ganaderos de Bolivia, Brasil y Paraguay siguen el trabajo de Urucú.',
        'Our Expocruz 2026 Sindi reel is our most watched post. Ranchers in Bolivia, Brazil and Paraguay follow Urucú’s work.',
        'Nosso reel da Expocruz 2026 com a raça Sindi é nossa publicação mais vista. Pecuaristas da Bolívia, do Brasil e do Paraguai acompanham o trabalho da Urucú.',
      ),
      views: x('reproducciones', 'views', 'visualizações'),
      likes: x('me gusta', 'likes', 'curtidas'),
      followers: x('seguidores', 'followers', 'seguidores'),
      cta: x('Seguir en Instagram', 'Follow on Instagram', 'Seguir no Instagram'),
    },
  },
  next: x('Siguiente capítulo', 'Next chapter', 'Próximo capítulo'),
};

// ---------- About ----------
export const about = {
  storyLead: x(
    'Haciendas Urucú nace de una convicción simple: la genética tiene valor cuando funciona en el campo.',
    'Haciendas Urucú grew from a simple conviction: genetics are worth something when they work on the range.',
    'A Haciendas Urucú nasce de uma convicção simples: a genética tem valor quando funciona no campo.',
  ),
  quote: x(
    'El mayor placer de trabajar con mejoramiento genético es ver los resultados de la planificación en los nacimientos de cada safra.',
    'The greatest pleasure of breeding work is seeing the plan come to life in each season’s calves.',
    'O maior prazer de trabalhar com melhoramento genético é ver os resultados do planejamento nos nascimentos de cada safra.',
  ),
  band: x('El campo, la naturaleza y la expresión de nuestra genética.', 'The land, nature and the expression of our genetics.', 'O campo, a natureza e a expressão da nossa genética.'),
  valuesTitle: x('Lo que buscamos en cada animal', 'What we look for in every animal', 'O que buscamos em cada animal'),
  yearTitle: x('Nuestro 2026, mes a mes', 'Our 2026, month by month', 'Nosso 2026, mês a mês'),
  yearLead: x(
    'Remates, pistas, visitas y nuevos toros en central. Un año de trabajo contado por sus momentos.',
    'Auctions, show rings, visits and new bulls at stud. A year of work told through its moments.',
    'Leilões, pistas, visitas e novos touros em central. Um ano de trabalho contado pelos seus momentos.',
  ),
  year: [
    { m: x('Julio', 'July', 'Julho'), title: x('6.º Remate Nueva Generación', '6th New Generation Auction', '6º Leilão Nova Geração'), text: x('Junto a Cabaña Moxos y Esterlina Ganadería, en Santa Cruz.', 'With Cabaña Moxos and Esterlina Ganadería, in Santa Cruz.', 'Com Cabaña Moxos e Esterlina Ganadería, em Santa Cruz.'), poster: 'remate-nueva-generacion' },
    { m: x('Julio', 'July', 'Julho'), title: x('Galáctico FIV Urucú, MGTe Top 1%', 'Galáctico FIV Urucú, MGTe Top 1%', 'Galáctico FIV Urucú, MGTe Top 1%'), text: x('Presentado en el Nelore Futuro Weekend.', 'Presented at the Nelore Futuro Weekend.', 'Apresentado no Nelore Futuro Weekend.'), poster: 'galactico-fiv' },
    { m: x('Julio', 'July', 'Julho'), title: x('Gran Campeona Sindi en FexpoSIV', 'Grand Champion Sindi at FexpoSIV', 'Grande Campeã Sindi na FexpoSIV'), text: x('2258 FIV Camparino, con su ternera al pie.', '2258 FIV Camparino, with her calf at foot.', '2258 FIV Camparino, com sua bezerra ao pé.'), photo: 'gran-campeona-ternera' },
    { m: x('Septiembre', 'September', 'Setembro'), title: x('Reservada Gran Campeona en Expocruz', 'Reserve Grand Champion at Expocruz', 'Reservada Grande Campeã na Expocruz'), text: x('La vitrina ganadera más importante de Bolivia.', 'Bolivia’s most important livestock showcase.', 'A vitrine pecuária mais importante da Bolívia.'), photo: '2258-camparino-reservada' },
    { m: x('Octubre', 'October', 'Outubro'), title: x('Jornada de campo en Pesquería', 'Field day at Pesquería', 'Dia de campo na Pesquería'), text: x('Familias amigas conocieron de cerca nuestro sistema de producción.', 'Friends and their families saw our production system up close.', 'Famílias amigas conheceram de perto nosso sistema de produção.'), photo: 'visita-pesqueria' },
    { m: x('Noviembre', 'November', 'Novembro'), title: x('4.º Remate Evolución Genética Sindi', '4th Sindi Genetic Evolution Auction', '4º Leilão Evolução Genética Sindi'), text: x('Amira de Rincón del Urucú, joven donante, salió como Lote 29.', 'Amira de Rincón del Urucú, a young donor, sold as Lot 29.', 'Amira de Rincón del Urucú, jovem doadora, saiu como Lote 29.'), poster: 'amira-lote29' },
  ] as { m: L; title: L; text: L; photo?: string; poster?: string }[],
  valuePhotos: ['campo-futuro', 'otima-fiv', 'nelore-toro', 'fexposiv-podio'],
};

// ---------- Genetics: what we offer ----------
export const offers = [
  { title: 'genetics.p.bulls', desc: 'genetics.p.bulls_d', intent: 'animal', film: 'nelore-close', tag: x('Nelore · Sindi', 'Nelore · Sindi', 'Nelore · Sindi') },
  { title: 'genetics.p.females', desc: 'genetics.p.females_d', intent: 'animal', film: 'hembras', tag: x('Nelore PO', 'Registered Nelore', 'Nelore PO') },
  { title: 'genetics.p.semen', desc: 'genetics.p.semen_d', intent: 'genetics', photo: 'genio-retrato', tag: x('ApexGen Bolivia', 'ApexGen Bolivia', 'ApexGen Bolivia') },
  { title: 'genetics.p.fiv', desc: 'genetics.p.fiv_d', intent: 'genetics', photo: 'otima-fiv', tag: x('Donantes Sindi', 'Sindi donors', 'Doadoras Sindi') },
] as const;
export const offersLead = x(
  'Cuatro formas de llevar genética Urucú a tu ganadería. Cada una empieza con una conversación.',
  'Four ways to bring Urucú genetics into your herd. Each one starts with a conversation.',
  'Quatro formas de levar genética Urucú para sua pecuária. Cada uma começa com uma conversa.',
);

// ---------- Remates: social proof ----------
export const ring = {
  eyebrow: x('Así se vive un remate Urucú', 'What an Urucú auction feels like', 'Assim se vive um leilão Urucú'),
  title: x('Genética que se defiende en la pista', 'Genetics that hold their own in the ring', 'Genética que se defende na pista'),
  lead: x(
    'Los mejores animales de Urucú salen a remate frente a los ganaderos más exigentes de la región. Esto es lo que pasó en 2026.',
    'Urucú’s best animals go under the hammer in front of the region’s most demanding ranchers. This is what happened in 2026.',
    'Os melhores animais da Urucú vão a leilão diante dos pecuaristas mais exigentes da região. Isto é o que aconteceu em 2026.',
  ),
  stats: [
    { n: 6, label: x('remates y exposiciones en 2026', 'auctions and shows in 2026', 'leilões e exposições em 2026') },
    { n: 8, label: x('premios en pista, FexpoSIV y Expocruz', 'ring prizes, FexpoSIV and Expocruz', 'prêmios na pista, FexpoSIV e Expocruz') },
    { n: 26909, label: x('reproducciones del reel de Expocruz', 'views of the Expocruz reel', 'visualizações do reel da Expocruz') },
  ],
  quote: x(
    'Amira forma parte de nuestro plantel de donantes. Por eso, su salida representa un importante desprendimiento para Haciendas Urucú.',
    'Amira is part of our donor herd. That is why letting her go is a real sacrifice for Haciendas Urucú.',
    'Amira faz parte do nosso plantel de doadoras. Por isso, sua saída representa um importante desprendimento para a Haciendas Urucú.',
  ),
  quoteCite: x('Lote 29 · 4.º Remate Evolución Genética Sindi', 'Lot 29 · 4th Sindi Genetic Evolution Auction', 'Lote 29 · 4º Leilão Evolução Genética Sindi'),
  reels: [
    { id: 'amira-lote29', title: x('Amira de Rincón del Urucú · Lote 29', 'Amira de Rincón del Urucú · Lot 29', 'Amira de Rincón del Urucú · Lote 29'), credit: '@somosfotorural', views: 1836 },
    { id: 'galactico-fiv', title: x('Galáctico FIV Urucú · Nelore Futuro', 'Galáctico FIV Urucú · Nelore Futuro', 'Galáctico FIV Urucú · Nelore Futuro') },
    { id: 'gran-campeona-fexposiv-reel', title: x('Gran Campeona · FexpoSIV 2026', 'Grand Champion · FexpoSIV 2026', 'Grande Campeã · FexpoSIV 2026'), credit: '@asocebu_bolivia' },
    { id: 'remate-nueva-generacion', title: x('6.º Remate Nueva Generación', '6th New Generation Auction', '6º Leilão Nova Geração'), credit: '@melhora_mais' },
  ] as { id: string; title: L; credit?: string; views?: number }[],
  views: x('reproducciones', 'views', 'visualizações'),
  watch: x('Ver con sonido', 'Watch with sound', 'Ver com som'),
};
