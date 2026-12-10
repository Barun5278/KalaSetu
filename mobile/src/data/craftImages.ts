import { ImageSourcePropType } from 'react-native';
import { Product } from '../types';
import { API_CONFIG } from '../config/api';

/**
 * Local bundled high-resolution authentic Indian Geographical Indication (GI)
 * craft, workshop, texture, and artisan-at-work photographs.
 */
export const CRAFT_ASSETS = {
  banarasiSaree: require('../../assets/crafts/banarasi_saree.jpg'),
  kanchipuramSaree: require('../../assets/crafts/kanchipuram_saree.jpg'),
  kanchipuramWeaver: require('../../assets/crafts/kanchipuram_weaver.jpg'),
  pochampallyIkat: require('../../assets/crafts/pochampally_ikat.jpg'),
  varanasiLoom: require('../../assets/crafts/varanasi_loom.jpg'),
  handloomWeaver: require('../../assets/crafts/handloom_weaver.jpg'),

  chikankari: require('../../assets/crafts/chikankari_embroidery.jpg'),
  phulkari: require('../../assets/crafts/phulkari_dupatta.jpg'),
  pashmina: require('../../assets/crafts/pashmina_shawl.jpg'),
  kutchEmbroidery: require('../../assets/crafts/kutch_embroidery.jpg'),

  jaipurBluePottery: require('../../assets/crafts/jaipur_blue_pottery.jpg'),
  bankuraTerracotta: require('../../assets/crafts/bankura_terracotta.jpg'),
  indianPotterWheel: require('../../assets/crafts/indian_potter_wheel.jpg'),
  indianTerracottaPots: require('../../assets/crafts/indian_terracotta_pots.jpg'),

  channapatnaToys: require('../../assets/crafts/channapatna_toys.jpg'),
  kashmirWalnutWood: require('../../assets/crafts/kashmir_walnut_wood.jpg'),
  woodCarvingIndia: require('../../assets/crafts/wood_carving_india.jpg'),

  dhokraBronze: require('../../assets/crafts/dhokra_bronze.jpg'),
  bidriwareInlay: require('../../assets/crafts/bidriware_inlay.jpg'),
  brassSculpture: require('../../assets/crafts/brass_sculpture_india.jpg'),
  brassLamp: require('../../assets/crafts/brass_lamp_india.jpg'),

  cuttackTarakasi: require('../../assets/crafts/cuttack_tarakasi.jpg'),
  silverFiligree: require('../../assets/crafts/silver_filigree.jpg'),
  meenakariJewelry: require('../../assets/crafts/meenakari_jewelry.jpg'),
  kundanJewelry: require('../../assets/crafts/kundan_jewelry.jpg'),

  madhubaniPainting: require('../../assets/crafts/madhubani_painting.jpg'),
  madhubaniFolk: require('../../assets/crafts/madhubani_folk.jpg'),
  pattachitraMaking: require('../../assets/crafts/pattachitra_making.jpg'),
  pattachitraOdisha: require('../../assets/crafts/pattachitra_odisha.jpg'),
  gondPainting: require('../../assets/crafts/gond_painting.jpg'),
  tanjorePainting: require('../../assets/crafts/tanjore_painting.jpg'),

  pipiliApplique: require('../../assets/crafts/pipili_applique.jpg'),
  shantiniketanLeather: require('../../assets/crafts/shantiniketan_leather.jpg'),

  bambooCrafts: require('../../assets/crafts/bamboo_crafts.jpg'),
  caneBasket: require('../../assets/crafts/cane_basket_india.jpg'),
  artisanPortrait: require('../../assets/crafts/indian_artisan_portrait.jpg'),
};

export interface ProductGalleryAngle {
  source: ImageSourcePropType;
  label: string;
  title: string;
  caption: string;
}

const CATEGORY_DEFAULT_SETS: Record<string, ImageSourcePropType[]> = {
  'Handloom textiles': [
    CRAFT_ASSETS.banarasiSaree,
    CRAFT_ASSETS.pochampallyIkat,
    CRAFT_ASSETS.kanchipuramWeaver,
    CRAFT_ASSETS.varanasiLoom,
  ],
  'Embroidery': [
    CRAFT_ASSETS.chikankari,
    CRAFT_ASSETS.kutchEmbroidery,
    CRAFT_ASSETS.phulkari,
    CRAFT_ASSETS.pashmina,
  ],
  'Pottery and ceramics': [
    CRAFT_ASSETS.jaipurBluePottery,
    CRAFT_ASSETS.bankuraTerracotta,
    CRAFT_ASSETS.indianPotterWheel,
    CRAFT_ASSETS.indianTerracottaPots,
  ],
  'Wooden handicrafts': [
    CRAFT_ASSETS.channapatnaToys,
    CRAFT_ASSETS.kashmirWalnutWood,
    CRAFT_ASSETS.woodCarvingIndia,
    CRAFT_ASSETS.artisanPortrait,
  ],
  'Metal crafts': [
    CRAFT_ASSETS.dhokraBronze,
    CRAFT_ASSETS.bidriwareInlay,
    CRAFT_ASSETS.brassLamp,
    CRAFT_ASSETS.brassSculpture,
  ],
  'Handmade jewellery': [
    CRAFT_ASSETS.kundanJewelry,
    CRAFT_ASSETS.meenakariJewelry,
    CRAFT_ASSETS.cuttackTarakasi,
    CRAFT_ASSETS.silverFiligree,
  ],
  'Home decor': [
    CRAFT_ASSETS.madhubaniPainting,
    CRAFT_ASSETS.pattachitraOdisha,
    CRAFT_ASSETS.pattachitraMaking,
    CRAFT_ASSETS.tanjorePainting,
  ],
  'Bags and accessories': [
    CRAFT_ASSETS.shantiniketanLeather,
    CRAFT_ASSETS.pipiliApplique,
    CRAFT_ASSETS.kutchEmbroidery,
    CRAFT_ASSETS.pochampallyIkat,
  ],
  'Bamboo and natural-fibre products': [
    CRAFT_ASSETS.bambooCrafts,
    CRAFT_ASSETS.caneBasket,
    CRAFT_ASSETS.handloomWeaver,
    CRAFT_ASSETS.artisanPortrait,
  ],
};

export function selectSemanticImages(product: Product): ImageSourcePropType[] {
  const haystack = `${product.name} ${product.material} ${product.location} ${product.tags || ''}`.toLowerCase();

  // Handloom specifics
  if (haystack.includes('kanchipuram') || haystack.includes('korvai') || haystack.includes('paithani')) {
    return [CRAFT_ASSETS.kanchipuramSaree, CRAFT_ASSETS.banarasiSaree, CRAFT_ASSETS.kanchipuramWeaver, CRAFT_ASSETS.varanasiLoom];
  }
  if (haystack.includes('banarasi') || haystack.includes('varanasi') || haystack.includes('tanchoi') || haystack.includes('katan')) {
    return [CRAFT_ASSETS.banarasiSaree, CRAFT_ASSETS.varanasiLoom, CRAFT_ASSETS.kanchipuramWeaver, CRAFT_ASSETS.kanchipuramSaree];
  }
  if (haystack.includes('pochampally') || haystack.includes('ikat') || haystack.includes('sambalpuri') || haystack.includes('kotpad')) {
    return [CRAFT_ASSETS.pochampallyIkat, CRAFT_ASSETS.handloomWeaver, CRAFT_ASSETS.varanasiLoom, CRAFT_ASSETS.banarasiSaree];
  }

  // Embroidery specifics
  if (haystack.includes('chikan') || haystack.includes('lucknow')) {
    return [CRAFT_ASSETS.chikankari, CRAFT_ASSETS.pashmina, CRAFT_ASSETS.handloomWeaver, CRAFT_ASSETS.kutchEmbroidery];
  }
  if (haystack.includes('phulkari') || haystack.includes('amritsar')) {
    return [CRAFT_ASSETS.phulkari, CRAFT_ASSETS.kutchEmbroidery, CRAFT_ASSETS.chikankari, CRAFT_ASSETS.handloomWeaver];
  }
  if (haystack.includes('pashmina') || haystack.includes('kashmir') || haystack.includes('sozni')) {
    return [CRAFT_ASSETS.pashmina, CRAFT_ASSETS.chikankari, CRAFT_ASSETS.varanasiLoom, CRAFT_ASSETS.kutchEmbroidery];
  }
  if (haystack.includes('kutch') || haystack.includes('mirror') || haystack.includes('ahir')) {
    return [CRAFT_ASSETS.kutchEmbroidery, CRAFT_ASSETS.phulkari, CRAFT_ASSETS.pipiliApplique, CRAFT_ASSETS.chikankari];
  }

  // Pottery specifics
  if (haystack.includes('blue pottery') || haystack.includes('jaipur') || haystack.includes('khurja')) {
    return [CRAFT_ASSETS.jaipurBluePottery, CRAFT_ASSETS.indianPotterWheel, CRAFT_ASSETS.indianTerracottaPots, CRAFT_ASSETS.bankuraTerracotta];
  }
  if (haystack.includes('terracotta') || haystack.includes('bankura') || haystack.includes('panchmura')) {
    return [CRAFT_ASSETS.bankuraTerracotta, CRAFT_ASSETS.indianTerracottaPots, CRAFT_ASSETS.indianPotterWheel, CRAFT_ASSETS.jaipurBluePottery];
  }

  // Wood specifics
  if (haystack.includes('channapatna') || haystack.includes('toy') || haystack.includes('lacquer')) {
    return [CRAFT_ASSETS.channapatnaToys, CRAFT_ASSETS.woodCarvingIndia, CRAFT_ASSETS.kashmirWalnutWood, CRAFT_ASSETS.artisanPortrait];
  }
  if (haystack.includes('walnut') || haystack.includes('saharanpur') || haystack.includes('sandalwood') || haystack.includes('carv')) {
    return [CRAFT_ASSETS.kashmirWalnutWood, CRAFT_ASSETS.woodCarvingIndia, CRAFT_ASSETS.channapatnaToys, CRAFT_ASSETS.artisanPortrait];
  }

  // Metal specifics
  if (haystack.includes('dhokra') || haystack.includes('bastar') || haystack.includes('bell metal')) {
    return [CRAFT_ASSETS.dhokraBronze, CRAFT_ASSETS.brassSculpture, CRAFT_ASSETS.brassLamp, CRAFT_ASSETS.bidriwareInlay];
  }
  if (haystack.includes('bidri')) {
    return [CRAFT_ASSETS.bidriwareInlay, CRAFT_ASSETS.dhokraBronze, CRAFT_ASSETS.brassSculpture, CRAFT_ASSETS.brassLamp];
  }
  if (haystack.includes('brass') || haystack.includes('lamp') || haystack.includes('diya') || haystack.includes('thanjavur') || haystack.includes('moradabad')) {
    return [CRAFT_ASSETS.brassLamp, CRAFT_ASSETS.brassSculpture, CRAFT_ASSETS.dhokraBronze, CRAFT_ASSETS.bidriwareInlay];
  }

  // Jewellery specifics
  if (haystack.includes('tarakasi') || haystack.includes('filigree') || haystack.includes('silver') || haystack.includes('cuttack')) {
    return [CRAFT_ASSETS.cuttackTarakasi, CRAFT_ASSETS.silverFiligree, CRAFT_ASSETS.kundanJewelry, CRAFT_ASSETS.meenakariJewelry];
  }
  if (haystack.includes('meenakari')) {
    return [CRAFT_ASSETS.meenakariJewelry, CRAFT_ASSETS.kundanJewelry, CRAFT_ASSETS.cuttackTarakasi, CRAFT_ASSETS.silverFiligree];
  }
  if (haystack.includes('kundan') || haystack.includes('polki') || haystack.includes('lac')) {
    return [CRAFT_ASSETS.kundanJewelry, CRAFT_ASSETS.meenakariJewelry, CRAFT_ASSETS.cuttackTarakasi, CRAFT_ASSETS.silverFiligree];
  }

  // Painting / Home decor specifics
  if (haystack.includes('madhubani') || haystack.includes('mithila')) {
    return [CRAFT_ASSETS.madhubaniPainting, CRAFT_ASSETS.madhubaniFolk, CRAFT_ASSETS.pattachitraMaking, CRAFT_ASSETS.pattachitraOdisha];
  }
  if (haystack.includes('pattachitra') || haystack.includes('raghurajpur')) {
    return [CRAFT_ASSETS.pattachitraOdisha, CRAFT_ASSETS.pattachitraMaking, CRAFT_ASSETS.madhubaniPainting, CRAFT_ASSETS.tanjorePainting];
  }
  if (haystack.includes('gond')) {
    return [CRAFT_ASSETS.gondPainting, CRAFT_ASSETS.madhubaniFolk, CRAFT_ASSETS.pattachitraMaking, CRAFT_ASSETS.tanjorePainting];
  }
  if (haystack.includes('tanjore') || haystack.includes('thanjavur')) {
    return [CRAFT_ASSETS.tanjorePainting, CRAFT_ASSETS.brassSculpture, CRAFT_ASSETS.pattachitraOdisha, CRAFT_ASSETS.madhubaniPainting];
  }

  // Bags & accessories
  if (haystack.includes('pipili') || haystack.includes('applique')) {
    return [CRAFT_ASSETS.pipiliApplique, CRAFT_ASSETS.kutchEmbroidery, CRAFT_ASSETS.shantiniketanLeather, CRAFT_ASSETS.phulkari];
  }
  if (haystack.includes('leather') || haystack.includes('shantiniketan') || haystack.includes('mojari')) {
    return [CRAFT_ASSETS.shantiniketanLeather, CRAFT_ASSETS.pipiliApplique, CRAFT_ASSETS.kutchEmbroidery, CRAFT_ASSETS.artisanPortrait];
  }

  // Bamboo
  if (haystack.includes('bamboo') || haystack.includes('cane') || haystack.includes('kauna') || haystack.includes('sabai')) {
    return [CRAFT_ASSETS.bambooCrafts, CRAFT_ASSETS.caneBasket, CRAFT_ASSETS.artisanPortrait, CRAFT_ASSETS.handloomWeaver];
  }

  // Category fallback rotated smoothly by product id
  const catSet = CATEGORY_DEFAULT_SETS[product.category] || CATEGORY_DEFAULT_SETS['Handloom textiles'];
  const offset = product.id % catSet.length;
  return [...catSet.slice(offset), ...catSet.slice(0, offset)];
}

/**
 * Primary image source for React Native <Image source={...} />.
 * Respects uploaded backend images first, otherwise selects authentic craft photography.
 */
export const getProductImage = (product: Product, angleIndex: number = 0): ImageSourcePropType => {
  if (angleIndex === 0 && product.image_path) {
    if (product.image_path.startsWith('http')) {
      return { uri: product.image_path };
    }
    if (product.image_path.startsWith('uploads/') || product.image_path.startsWith('/uploads/')) {
      const cleanPath = product.image_path.startsWith('/') ? product.image_path : `/${product.image_path}`;
      return { uri: `${API_CONFIG.BASE_URL}${cleanPath}` };
    }
  }
  const set = selectSemanticImages(product);
  return set[angleIndex % set.length];
};

/**
 * Multi-angle craft photography suite (Primary, Craftsmanship Texture, Artisan at Work, Workshop).
 */
export const getProductGalleryAngles = (product: Product): ProductGalleryAngle[] => {
  const images = selectSemanticImages(product);
  const uploadedPrimary: ImageSourcePropType | null =
    product.image_path && (product.image_path.startsWith('http') || product.image_path.includes('uploads'))
      ? getProductImage(product, 0)
      : null;

  return [
    {
      source: uploadedPrimary || images[0],
      label: 'PRIMARY PIECE',
      title: 'Studio Exhibition View',
      caption: `${product.name} crafted in ${product.location}`,
    },
    {
      source: images[1],
      label: 'CRAFTSMANSHIP',
      title: 'Texture & Material Detail',
      caption: `Authentic ${product.material} surface finish`,
    },
    {
      source: images[2],
      label: 'ARTISAN AT WORK',
      title: 'Traditional Guild Process',
      caption: `Handcrafted technique by ${product.artisan_name || 'Master Artisan Guild'}`,
    },
    {
      source: images[3],
      label: 'WORKSHOP & CONTEXT',
      title: 'Heritage Cluster Setting',
      caption: `Origin: ${product.location} · Verified GI Tradition`,
    },
  ];
};

export const getCategoryHeroImage = (category: string): ImageSourcePropType => {
  const set = CATEGORY_DEFAULT_SETS[category];
  if (set && set.length > 0) return set[0];
  return CRAFT_ASSETS.banarasiSaree;
};

export const ARTISAN_PORTRAITS: ImageSourcePropType[] = [
  CRAFT_ASSETS.varanasiLoom,
  CRAFT_ASSETS.kanchipuramWeaver,
  CRAFT_ASSETS.handloomWeaver,
  CRAFT_ASSETS.indianPotterWheel,
  CRAFT_ASSETS.pattachitraMaking,
  CRAFT_ASSETS.woodCarvingIndia,
  CRAFT_ASSETS.artisanPortrait,
  CRAFT_ASSETS.chikankari,
  CRAFT_ASSETS.jaipurBluePottery,
  CRAFT_ASSETS.bankuraTerracotta,
];

const ARTISAN_SPECIALTY_AVATARS: Record<string, ImageSourcePropType[]> = {
  'Handloom textiles': [
    CRAFT_ASSETS.varanasiLoom,
    CRAFT_ASSETS.kanchipuramWeaver,
    CRAFT_ASSETS.handloomWeaver,
    CRAFT_ASSETS.pochampallyIkat,
  ],
  'Embroidery': [
    CRAFT_ASSETS.chikankari,
    CRAFT_ASSETS.kutchEmbroidery,
    CRAFT_ASSETS.pashmina,
    CRAFT_ASSETS.phulkari,
  ],
  'Pottery and ceramics': [
    CRAFT_ASSETS.indianPotterWheel,
    CRAFT_ASSETS.jaipurBluePottery,
    CRAFT_ASSETS.bankuraTerracotta,
    CRAFT_ASSETS.indianTerracottaPots,
  ],
  'Wooden handicrafts': [
    CRAFT_ASSETS.woodCarvingIndia,
    CRAFT_ASSETS.channapatnaToys,
    CRAFT_ASSETS.kashmirWalnutWood,
    CRAFT_ASSETS.artisanPortrait,
  ],
  'Metal crafts': [
    CRAFT_ASSETS.bidriwareInlay,
    CRAFT_ASSETS.dhokraBronze,
    CRAFT_ASSETS.brassLamp,
    CRAFT_ASSETS.brassSculpture,
  ],
  'Handmade jewellery': [
    CRAFT_ASSETS.kundanJewelry,
    CRAFT_ASSETS.cuttackTarakasi,
    CRAFT_ASSETS.meenakariJewelry,
    CRAFT_ASSETS.silverFiligree,
  ],
  'Home decor': [
    CRAFT_ASSETS.madhubaniPainting,
    CRAFT_ASSETS.pattachitraMaking,
    CRAFT_ASSETS.gondPainting,
    CRAFT_ASSETS.tanjorePainting,
  ],
  'Bags and accessories': [
    CRAFT_ASSETS.pipiliApplique,
    CRAFT_ASSETS.shantiniketanLeather,
    CRAFT_ASSETS.kutchEmbroidery,
  ],
  'Bamboo and natural-fibre products': [
    CRAFT_ASSETS.bambooCrafts,
    CRAFT_ASSETS.caneBasket,
    CRAFT_ASSETS.artisanPortrait,
  ],
};

export const getArtisanAvatar = (artisanId: number, craftSpecialty?: string): ImageSourcePropType => {
  if (craftSpecialty && ARTISAN_SPECIALTY_AVATARS[craftSpecialty]) {
    const list = ARTISAN_SPECIALTY_AVATARS[craftSpecialty];
    return list[Math.max(0, artisanId - 1) % list.length];
  }
  return ARTISAN_PORTRAITS[(Math.max(1, artisanId) - 1) % ARTISAN_PORTRAITS.length];
};

export interface ExhibitionPiece {
  id: string;
  imageSource: ImageSourcePropType;
  title: string;
  collection:
    | 'Indian Pottery Collection'
    | 'Traditional Handloom'
    | 'Wooden Masterpieces'
    | 'Brass and Metal Art'
    | 'Handmade Jewellery'
    | 'Regional Art and Paintings'
    | 'Traditional Home Decor';
  origin: string;
  artisanName: string;
  description: string;
  aspectHeight: number;
  productId: number;
  artisanId: number;
}

export const EXHIBITION_COLLECTIONS = [
  'All Collections',
  'Traditional Handloom',
  'Indian Pottery Collection',
  'Regional Art and Paintings',
  'Brass and Metal Art',
  'Wooden Masterpieces',
  'Handmade Jewellery',
  'Traditional Home Decor',
] as const;

export const EXHIBITION_GALLERY_ITEMS: ExhibitionPiece[] = [
  {
    id: 'ex-1',
    imageSource: CRAFT_ASSETS.banarasiSaree,
    title: 'Kadwa Katan Silk & Gold Zari Drape',
    collection: 'Traditional Handloom',
    origin: 'Varanasi, Uttar Pradesh',
    artisanName: 'Ramprasad Maurya (Varanasi Weavers Guild)',
    description: 'Hand-interlocked floral zari motifs woven across pure mulberry silk on traditional pit looms in Varanasi.',
    aspectHeight: 420,
    productId: 1,
    artisanId: 1,
  },
  {
    id: 'ex-2',
    imageSource: CRAFT_ASSETS.jaipurBluePottery,
    title: 'Turko-Persian Cobalt Blue Glazed Ceramics',
    collection: 'Indian Pottery Collection',
    origin: 'Jaipur, Rajasthan',
    artisanName: 'Arvind Singh Rathore (Jaipur Blue Guild)',
    description: 'Quartz-dough ceramic vessels hand-painted with mineral cobalt blue and copper oxide turquoise pigments.',
    aspectHeight: 320,
    productId: 86,
    artisanId: 9,
  },
  {
    id: 'ex-3',
    imageSource: CRAFT_ASSETS.madhubaniPainting,
    title: 'Mithila Kohbar & Tree of Life',
    collection: 'Regional Art and Paintings',
    origin: 'Madhubani, Bihar',
    artisanName: 'Sunita Devi (Mithila Madhubani Artists Guild)',
    description: 'Double-line kachni and bharni mineral pigment painting rendered on cow-dung washed handmade paper.',
    aspectHeight: 390,
    productId: 217,
    artisanId: 20,
  },
  {
    id: 'ex-4',
    imageSource: CRAFT_ASSETS.dhokraBronze,
    title: 'Lost-Wax Tribal Dhokra Brass Heirloom',
    collection: 'Brass and Metal Art',
    origin: 'Bastar, Chhattisgarh',
    artisanName: 'Sukru Ram (Bastar Dhokra Bell Metal Society)',
    description: '4,000-year-old cire-perdue bronze casting using hand-spun beeswax threads over sculpted river clay.',
    aspectHeight: 340,
    productId: 146,
    artisanId: 16,
  },
  {
    id: 'ex-5',
    imageSource: CRAFT_ASSETS.kanchipuramWeaver,
    title: 'Master Weaver at the Korvai Silk Loom',
    collection: 'Traditional Handloom',
    origin: 'Kanchipuram, Tamil Nadu',
    artisanName: 'S. Kanchana & B. Ganesan (Kanchi Co-op)',
    description: 'Two weavers synchronizing shuttles in rhythm to join contrasting temple borders seamlessly without seams.',
    aspectHeight: 300,
    productId: 9,
    artisanId: 3,
  },
  {
    id: 'ex-6',
    imageSource: CRAFT_ASSETS.indianPotterWheel,
    title: 'Earthen Clay Turning at Dawn',
    collection: 'Indian Pottery Collection',
    origin: 'Bankura & Khurja Clusters',
    artisanName: 'Gopal Kumbhakar (Khurja Pottery Society)',
    description: 'Generational potter shaping river silt clay on a stone-weighted flywheel prior to wood-kiln firing.',
    aspectHeight: 410,
    productId: 73,
    artisanId: 8,
  },
  {
    id: 'ex-7',
    imageSource: CRAFT_ASSETS.channapatnaToys,
    title: 'Vegetable-Dyed Channapatna Lacquerware',
    collection: 'Wooden Masterpieces',
    origin: 'Channapatna, Karnataka',
    artisanName: 'Ratan Lal (Channapatna Lacquerware Co-op)',
    description: 'Ivory wood hand-turned on lathes and burnished with natural lac resin and turmeric, kumkum, and indigo dyes.',
    aspectHeight: 310,
    productId: 110,
    artisanId: 12,
  },
  {
    id: 'ex-8',
    imageSource: CRAFT_ASSETS.kundanJewelry,
    title: 'Polki Kundan & Meenakari Royal Collar',
    collection: 'Handmade Jewellery',
    origin: 'Jaipur, Rajasthan',
    artisanName: 'Shanti Meena (Jaipur Meenakari & Kundan)',
    description: 'Hand-foiled uncut gemstones set in 24k kundan gold with concealed floral enamel art on the reverse.',
    aspectHeight: 380,
    productId: 181,
    artisanId: 18,
  },
  {
    id: 'ex-9',
    imageSource: CRAFT_ASSETS.pattachitraMaking,
    title: 'Artist Painting Palm-Leaf Pattachitra',
    collection: 'Regional Art and Paintings',
    origin: 'Raghurajpur, Odisha',
    artisanName: 'Radhamohan Sahu (Raghurajpur Pattachitra)',
    description: 'Fine stone-ground conch shell white and lampblack ink painted onto tamarind-gum primed cotton cloth.',
    aspectHeight: 350,
    productId: 218,
    artisanId: 21,
  },
  {
    id: 'ex-10',
    imageSource: CRAFT_ASSETS.bidriwareInlay,
    title: 'Silver-Inlaid Bidriware Black Alloy Vessel',
    collection: 'Brass and Metal Art',
    origin: 'Moradabad & Bidar Clusters',
    artisanName: 'Mohammad Aslam (Moradabad Brass Art Guild)',
    description: 'Pure silver wire hammered into blackened zinc-copper alloy, oxidized with fort soil to create dramatic contrast.',
    aspectHeight: 320,
    productId: 145,
    artisanId: 15,
  },
  {
    id: 'ex-11',
    imageSource: CRAFT_ASSETS.kashmirWalnutWood,
    title: 'Intricate Chinar Carved Kashmiri Walnut',
    collection: 'Wooden Masterpieces',
    origin: 'Anantnag, Jammu & Kashmir',
    artisanName: 'Ghulam Nabi Dar (Kashmir Walnut Wood Guild)',
    description: 'Deep undercut floral latticework carved by hand chisels into seasoned 300-year walnut timber.',
    aspectHeight: 360,
    productId: 111,
    artisanId: 13,
  },
  {
    id: 'ex-12',
    imageSource: CRAFT_ASSETS.cuttackTarakasi,
    title: 'Cuttack Tarakasi Fine Silver Filigree',
    collection: 'Handmade Jewellery',
    origin: 'Cuttack, Odisha',
    artisanName: 'Hemant Sonar (Cuttack Tarakasi Association)',
    description: 'Gossamer hair-thin pure silver wires twisted and soldered into architectural floral lattice ornaments.',
    aspectHeight: 330,
    productId: 182,
    artisanId: 19,
  },
  {
    id: 'ex-13',
    imageSource: CRAFT_ASSETS.bankuraTerracotta,
    title: 'Panchmura Long-Necked Terracotta Horses',
    collection: 'Indian Pottery Collection',
    origin: 'Bankura, West Bengal',
    artisanName: 'Paresh Kumbhakar (Panchmura Terracotta)',
    description: 'Iconic hollow-thrown terracotta votive horses celebrating the agrarian craft heritage of Bengal.',
    aspectHeight: 300,
    productId: 75,
    artisanId: 10,
  },
  {
    id: 'ex-14',
    imageSource: CRAFT_ASSETS.pochampallyIkat,
    title: 'Geometric Double-Ikat Loom Alignment',
    collection: 'Traditional Handloom',
    origin: 'Pochampally, Telangana',
    artisanName: 'K. Mallesh (Pochampally Handloom Society)',
    description: 'Both warp and weft yarns resist-dyed prior to weaving to produce razor-sharp diamond geometry.',
    aspectHeight: 380,
    productId: 2,
    artisanId: 4,
  },
  {
    id: 'ex-15',
    imageSource: CRAFT_ASSETS.pipiliApplique,
    title: 'Pipili Vibrant Festive Canopy Applique',
    collection: 'Traditional Home Decor',
    origin: 'Pipili, Odisha',
    artisanName: 'Binodini Patra (Pipili Applique Association)',
    description: 'Bright crimson, saffron, and turquoise cotton patches stitched with mirror insets for temple processions.',
    aspectHeight: 310,
    productId: 253,
    artisanId: 23,
  },
  {
    id: 'ex-16',
    imageSource: CRAFT_ASSETS.gondPainting,
    title: 'Gond Dotted Forest Totem Narrative',
    collection: 'Regional Art and Paintings',
    origin: 'Dindori, Madhya Pradesh',
    artisanName: 'Meenakshi Baiga (Gond Tribal Art Collective)',
    description: 'Rhythmic stippled dots and curved lines celebrating the sacred harmony of forest flora and wildlife.',
    aspectHeight: 370,
    productId: 219,
    artisanId: 22,
  },
  {
    id: 'ex-17',
    imageSource: CRAFT_ASSETS.bambooCrafts,
    title: 'Hand-Plaited Assam Cane & Bamboo Lamps',
    collection: 'Traditional Home Decor',
    origin: 'Barpeta, Assam',
    artisanName: 'Biren Das (Barpeta Cane & Bamboo Society)',
    description: 'Lightweight sun-cured jati bamboo split to ribbon thinness and woven into breathable acoustic and lighting forms.',
    aspectHeight: 340,
    productId: 289,
    artisanId: 25,
  },
  {
    id: 'ex-18',
    imageSource: CRAFT_ASSETS.tanjorePainting,
    title: 'Gold-Leaf Relief Thanjavur Icon',
    collection: 'Traditional Home Decor',
    origin: 'Thanjavur, Tamil Nadu',
    artisanName: 'Murugan Achari (Thanjavur Art Plate Guild)',
    description: 'Raised gesso relief work gilded with 22k gold foil and inlaid with semi-precious Jaipur glass stones.',
    aspectHeight: 400,
    productId: 147,
    artisanId: 17,
  },
];
