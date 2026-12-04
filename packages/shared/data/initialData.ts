import { Category, Product, HeroBanner, Service, Project, Partner, Certificate, SiteSettings, Lead } from '../types';

export const initialCategories: Category[] = [
  {
    id: 'cat-1',
    slug: 'bosimsiz',
    iconName: 'Sun',
    imageUrl: '/images/products/sanso-bosimsiz-main.png',
    nameUz: 'Bosimsiz',
    nameRu: 'Без давления',
    descriptionUz: 'Bosimsiz quyosh suv isitish tizimlari hamda kollektorlari.',
    descriptionRu: 'Безнапорные солнечные водонагреватели и коллекторы.',
    active: true,
    sortOrder: 1,
  },
  {
    id: 'cat-2',
    slug: 'bosimli',
    iconName: 'Droplets',
    imageUrl: '/images/products/sanso-silver.jpg',
    nameUz: 'Bosimli',
    nameRu: 'С давлением',
    descriptionUz: 'Bosim ostida ishlaydigan yuqori samarali quyosh suv isitish tizimlari.',
    descriptionRu: 'Напорные солнечные водонагреватели под давлением.',
    active: true,
    sortOrder: 2,
  },
  {
    id: 'cat-3',
    slug: 'split-bosimli-20-kolba',
    iconName: 'Layers',
    imageUrl: '/images/products/sanso-split.jpg',
    nameUz: 'Bosimli SPLIT — 20 dona kolba',
    nameRu: 'Сплит с давлением 20шт колба',
    descriptionUz: 'Bosimli SPLIT tizimlari uchun 20 dona kolbali issiqlik kollektorlari.',
    descriptionRu: 'Сплит системы под давлением с 20 вакуумными колбами.',
    active: true,
    sortOrder: 3,
  },
  {
    id: 'cat-4',
    slug: 'split-bosimsiz',
    iconName: 'PanelsTopLeft',
    imageUrl: '/images/products/sanso-split.jpg',
    nameUz: 'Bosimsiz SPLIT',
    nameRu: 'Сплит без давления',
    descriptionUz: 'Bosimsiz SPLIT quyosh issiqlik kollektor tizimlari.',
    descriptionRu: 'Безнапорные сплит системы солнечного теплового коллектора.',
    active: true,
    sortOrder: 4,
  }
];

const bosimsizCommonDescUz = `SANSO vakuum trubkali bosimsiz quyosh suv isitgichi uylar, dala hovlilar va boshqa obyektlarda issiq suv olish uchun tejamkor yechimdir. Tizim quyosh energiyasidan foydalanib suvni isitadi va tom yoki balandroq joyga o‘rnatilganda issiq suvni tabiiy oqim orqali yetkazib beradi.

Vakuum trubkalari quyosh nurlarini samarali yutib, suvni tez isitadi. Yuqori zichlikdagi poliuretan izolyatsiyasi tufayli tunda va sovuq kunlarda issiqlik yo‘qotilishi minimal darajada saqlanadi. Oddiy va ishonchli konstruksiya uzoq yillar xizmat qiladi.`;

const bosimsizCommonDescRu = `Безнапорный солнечный водонагреватель SANSO с вакуумными трубками — экономичное решение для обеспечения горячей водой частных домов, дач и других объектов. Система нагревает воду за счет солнечной энергии и подает горячую воду самотеком при установке на крыше или возвышенности.

Вакуумные трубки эффективно поглощают солнечные лучи и быстро нагревают воду. Благодаря высокоплотной полиуретановой изоляции теплопотери в ночное время и в прохладную погоду минимальны. Простая и надежная конструкция обеспечивает долгий срок службы.`;

const bosimliCommonDescUz = `SANSO bosimli quyosh suv isitgichi markaziy yoki shahar suv tarmog‘i bosimi bilan ishlash uchun mo‘ljallangan zamonaviy issiq suv tizimidir. Vakuum trubkalari quyosh energiyasini yutadi va heat-pipe/mis issiqlik uzatish elementi orqali issiqlik bakka uzatiladi. Natijada foydalanuvchi barqaror bosimdagi issiq suvdan foydalanishi mumkin.

Tizim germetik konstruksiyaga ega bo‘lib, shahar suv bosimi ostida to‘g‘ridan-to‘g‘ri ishlaydi. Bu esa dush va kranlarda qulay va kuchli issiq suv bosimini kafolatlaydi.`;

const bosimliCommonDescRu = `Напорный солнечный водонагреватель SANSO — современная система горячего водоснабжения, предназначенная для работы под давлением городской или центральной водопроводной сети. Вакуумные трубки поглощают солнечную энергию и передают тепло в бак через медные тепловые трубки Heat-pipe, обеспечивая стабильный напор горячей воды.

Система имеет герметичную конструкцию и работает непосредственно под давлением водопровода, обеспечивая высокий уровень комфорта при использовании душа и смесителей.`;

export const initialProducts: Product[] = [
  // 1. 400L Bosimsiz
  {
    id: 'prod-1',
    slug: 'bosimsiz-400l',
    titleUz: '400L bosimsiz quyosh suv isitgichi',
    titleRu: 'Солнечный водонагреватель 400л',
    categoryId: 'cat-1',
    shortDescUz: '400 litrli vakuum trubkali bosimsiz quyosh suv isitish tizimi. Katta xonadonlar va ob’yektlar uchun tejamkor yechim.',
    shortDescRu: 'Солнечный водонагреватель 400л безнапорного типа. Экономичное решение для больших домов и объектов.',
    fullDescUz: bosimsizCommonDescUz,
    fullDescRu: bosimsizCommonDescRu,
    images: [
      '/images/products/sanso-showroom-wide.png',
      '/images/products/sanso-bosimsiz-main.png',
      '/images/products/sanso-showroom.png'
    ],
    priceUSD: 0,
    priceUZS: 9591750,
    inStock: true,
    active: true,
    featured: true,
    popular: true,
    specs: [
      { id: 'sp-1', keyUz: 'Hajmi (Capacity)', keyRu: 'Объем', valueUz: '400 Litr', valueRu: '400 Л' },
      { id: 'sp-2', keyUz: 'Tizim turi', keyRu: 'Тип системы', valueUz: 'Bosimsiz (Non-Pressurized)', valueRu: 'Без давления' },
      { id: 'sp-3', keyUz: 'Vakuum trubkasi', keyRu: 'Вакуумные трубки', valueUz: 'Borosilicate glass 3.3', valueRu: 'Боросиликатное стекло 3.3' },
      { id: 'sp-4', keyUz: 'Yutuvchi qatlam (Absorber)', keyRu: 'Поглощающее покрытие', valueUz: 'Cu-SS-AL/N or AL-N-AL', valueRu: 'Cu-SS-AL/N or AL-N-AL' },
      { id: 'sp-5', keyUz: 'Ichki bak', keyRu: 'Внутренний бак', valueUz: '0.4 mm SUS304 oziq-ovqat zanglamaydigan po‘lat', valueRu: '0.4 мм пищевая нерж. сталь SUS304' },
      { id: 'sp-6', keyUz: 'Tashqi bak', keyRu: 'Внешний бак', valueUz: 'Nikel gibrid tashqi bak', valueRu: 'Никелированный внешний бак' },
      { id: 'sp-7', keyUz: 'Izolyatsiya', keyRu: 'Изоляция', valueUz: '50 mm yuqori zichlikdagi poliuretan', valueRu: '50 мм высокоплотный пенополиуретан' },
      { id: 'sp-8', keyUz: 'Karkas / Rama', keyRu: 'Rама / Каркас', valueUz: '1.5 mm galvanizatsiyalangan po‘lat', valueRu: '1.5 мм оцинкованная сталь' }
    ],
    createdAt: '2026-01-15T10:00:00Z',
    updatedAt: '2026-01-15T10:00:00Z'
  },

  // 2. 300L Bosimsiz
  {
    id: 'prod-2',
    slug: 'bosimsiz-300l',
    titleUz: '300L bosimsiz quyosh suv isitgichi',
    titleRu: 'Солнечный водонагреватель 300л',
    categoryId: 'cat-1',
    shortDescUz: '300 litrli vakuum trubkali bosimsiz quyosh suv isitgich tizimi.',
    shortDescRu: 'Солнечный водонагреватель 300л безнапорного типа.',
    fullDescUz: bosimsizCommonDescUz,
    fullDescRu: bosimsizCommonDescRu,
    images: [
      '/images/products/sanso-showroom.png',
      '/images/products/sanso-bosimsiz-main.png',
      '/images/products/sanso-silver.jpg'
    ],
    priceUSD: 0,
    priceUZS: 7177500,
    inStock: true,
    active: true,
    featured: true,
    popular: true,
    specs: [
      { id: 'sp-1', keyUz: 'Hajmi (Capacity)', keyRu: 'Объем', valueUz: '300 Litr', valueRu: '300 Л' },
      { id: 'sp-2', keyUz: 'Tizim turi', keyRu: 'Тип системы', valueUz: 'Bosimsiz (Non-Pressurized)', valueRu: 'Без давления' },
      { id: 'sp-3', keyUz: 'Vakuum trubkasi', keyRu: 'Вакуумные трубки', valueUz: 'Borosilicate glass 3.3', valueRu: 'Боросиликатное стекло 3.3' },
      { id: 'sp-4', keyUz: 'Yutuvchi qatlam', keyRu: 'Поглощающее покрытие', valueUz: 'Cu-SS-AL/N or AL-N-AL', valueRu: 'Cu-SS-AL/N or AL-N-AL' },
      { id: 'sp-5', keyUz: 'Ichki bak', keyRu: 'Внутренний бак', valueUz: '0.4 mm SUS304 oziq-ovqat zanglamaydigan po‘lat', valueRu: '0.4 мм пищевая нерж. сталь SUS304' },
      { id: 'sp-6', keyUz: 'Izolyatsiya', keyRu: 'Изоляция', valueUz: '50 mm yuqori zichlikdagi poliuretan', valueRu: '50 мм высокоплотный пенополиуретан' },
      { id: 'sp-7', keyUz: 'Karkas / Rama', keyRu: 'Каркас', valueUz: '1.5 mm galvanizatsiyalangan po‘lat', valueRu: '1.5 мм оцинкованная сталь' }
    ],
    createdAt: '2026-01-15T10:00:00Z',
    updatedAt: '2026-01-15T10:00:00Z'
  },

  // 3. 250L Bosimsiz
  {
    id: 'prod-3',
    slug: 'bosimsiz-250l',
    titleUz: '250L bosimsiz quyosh suv isitgichi',
    titleRu: 'Солнечный водонагреватель 250л',
    categoryId: 'cat-1',
    shortDescUz: '250 litrli bosimsiz quyosh suv isitgich tizimi.',
    shortDescRu: 'Безнапорный солнечный водонагреватель объемом 250 литров.',
    fullDescUz: bosimsizCommonDescUz,
    fullDescRu: bosimsizCommonDescRu,
    images: [
      '/images/products/sanso-bosimsiz-main.png',
      '/images/products/sanso-showroom.png'
    ],
    priceUSD: 0,
    priceUZS: 3340800,
    inStock: true,
    active: true,
    featured: false,
    popular: true,
    specs: [
      { id: 'sp-1', keyUz: 'Hajmi (Capacity)', keyRu: 'Объем', valueUz: '250 Litr', valueRu: '250 Л' },
      { id: 'sp-2', keyUz: 'Tizim turi', keyRu: 'Тип системы', valueUz: 'Bosimsiz (Non-Pressurized)', valueRu: 'Без давления' },
      { id: 'sp-3', keyUz: 'Vakuum trubkasi', keyRu: 'Вакуумные трубки', valueUz: 'Borosilicate glass 3.3', valueRu: 'Боросиликатное стекло 3.3' },
      { id: 'sp-4', keyUz: 'Ichki bak', keyRu: 'Внутренний бак', valueUz: '0.4 mm SUS304 oziq-ovqat zanglamaydigan po‘lat', valueRu: '0.4 мм пищевая нерж. сталь SUS304' },
      { id: 'sp-5', keyUz: 'Izolyatsiya', keyRu: 'Изоляция', valueUz: '50 mm yuqori zichlikdagi poliuretan', valueRu: '50 мм высокоплотный пенополиуретан' }
    ],
    createdAt: '2026-01-15T10:00:00Z',
    updatedAt: '2026-01-15T10:00:00Z'
  },

  // 4. 200L TS-NSC-20 Bosimsiz Internal Heat Exchanger
  {
    id: 'prod-4',
    slug: 'bosimsiz-200l-ts-nsc-20',
    titleUz: 'Ichki issiqlik almashtirgichli 200L quyosh suv isitgichi TS-NSC-20',
    titleRu: 'Солнечный водонагреватель 200л с внутренним теплообменником TS-NSC-20',
    categoryId: 'cat-1',
    shortDescUz: 'Ichki issiqlik almashtirgichli 200 litrli quyosh suv isitgichi TS-NSC-20.',
    shortDescRu: 'Солнечный водонагреватель 200л с внутренним теплообменником. Модель: TS-NSC-20.',
    fullDescUz: `Ichki issiqlik almashtirgichli (internal heat exchanger) SANSO 200L TS-NSC-20 modeli suvni bilvosita va samarali isitish uchun maxsus ishlab chiqilgan. Bak ichidagi mis spiral orqali issiqlik almashinuvi amalga oshadi.

${bosimsizCommonDescUz}`,
    fullDescRu: `Модель SANSO 200L TS-NSC-20 с внутренним теплообменником предназначена для эффективного и косвенного нагрева воды. Теплообмен происходит через медный змеевик внутри бака.

${bosimsizCommonDescRu}`,
    images: [
      '/images/products/sanso-silver.jpg',
      '/images/products/sanso-showroom.png'
    ],
    priceUSD: 0,
    priceUZS: 6068250,
    inStock: true,
    active: true,
    featured: true,
    popular: false,
    specs: [
      { id: 'sp-1', keyUz: 'Hajmi (Capacity)', keyRu: 'Объем', valueUz: '200 Litr', valueRu: '200 Л' },
      { id: 'sp-2', keyUz: 'Model', keyRu: 'Модель', valueUz: 'TS-NSC-20', valueRu: 'TS-NSC-20' },
      { id: 'sp-3', keyUz: 'Xususiyati', keyRu: 'Особенность', valueUz: 'Ichki issiqlik almashtirgichli (Internal heat exchanger)', valueRu: 'Внутренний теплообменник' },
      { id: 'sp-4', keyUz: 'Vakuum trubkasi', keyRu: 'Вакуумные трубки', valueUz: 'Borosilicate glass 3.3', valueRu: 'Боросиликатное стекло 3.3' },
      { id: 'sp-5', keyUz: 'Ichki bak', keyRu: 'Внутренний бак', valueUz: '0.4 mm SUS304 oziq-ovqat zanglamaydigan po‘lat', valueRu: '0.4 мм пищевая нерж. сталь SUS304' },
      { id: 'sp-6', keyUz: 'Izolyatsiya', keyRu: 'Изоляция', valueUz: '50 mm yuqori zichlikdagi poliuretan', valueRu: '50 мм высокоплотный пенополиуретан' }
    ],
    createdAt: '2026-01-15T10:00:00Z',
    updatedAt: '2026-01-15T10:00:00Z'
  },

  // 5. 200L Bosimsiz
  {
    id: 'prod-5',
    slug: 'bosimsiz-200l',
    titleUz: '200L bosimsiz quyosh suv isitgichi',
    titleRu: 'Солнечный водонагреватель 200л',
    categoryId: 'cat-1',
    shortDescUz: '200 litrli bosimsiz quyosh suv isitgich tizimi.',
    shortDescRu: 'Безнапорный солнечный водонагреватель объемом 200 литров.',
    fullDescUz: bosimsizCommonDescUz,
    fullDescRu: bosimsizCommonDescRu,
    images: [
      '/images/products/sanso-bosimsiz-main.png',
      '/images/products/sanso-silver.jpg'
    ],
    priceUSD: 0,
    priceUZS: 5154750,
    inStock: true,
    active: true,
    featured: false,
    popular: true,
    specs: [
      { id: 'sp-1', keyUz: 'Hajmi (Capacity)', keyRu: 'Объем', valueUz: '200 Litr', valueRu: '200 Л' },
      { id: 'sp-2', keyUz: 'Tizim turi', keyRu: 'Тип системы', valueUz: 'Bosimsiz (Non-Pressurized)', valueRu: 'Без давления' },
      { id: 'sp-3', keyUz: 'Vakuum trubkasi', keyRu: 'Вакуумные трубки', valueUz: 'Borosilicate glass 3.3', valueRu: 'Боросиликатное стекло 3.3' },
      { id: 'sp-4', keyUz: 'Ichki bak', keyRu: 'Внутренний бак', valueUz: '0.4 mm SUS304 oziq-ovqat zanglamaydigan po‘lat', valueRu: '0.4 мм пищевая нерж. сталь SUS304' },
      { id: 'sp-5', keyUz: 'Izolyatsiya', keyRu: 'Изоляция', valueUz: '50 mm yuqori zichlikdagi poliuretan', valueRu: '50 мм высокоплотный пенополиуретан' }
    ],
    createdAt: '2026-01-15T10:00:00Z',
    updatedAt: '2026-01-15T10:00:00Z'
  },

  // 6. 100L Bosimsiz
  {
    id: 'prod-6',
    slug: 'bosimsiz-100l',
    titleUz: '100L bosimsiz quyosh suv isitgichi',
    titleRu: 'Солнечный водонагреватель 100л',
    categoryId: 'cat-1',
    shortDescUz: '100 litrli bosimsiz quyosh suv isitgich tizimi.',
    shortDescRu: 'Безнапорный солнечный водонагреватель объемом 100 литров.',
    fullDescUz: bosimsizCommonDescUz,
    fullDescRu: bosimsizCommonDescRu,
    images: [
      '/images/products/sanso-silver.jpg',
      '/images/products/sanso-bosimsiz-main.png'
    ],
    priceUSD: 0,
    priceUZS: 3500000,
    inStock: true,
    active: true,
    featured: false,
    popular: false,
    specs: [
      { id: 'sp-1', keyUz: 'Hajmi (Capacity)', keyRu: 'Объем', valueUz: '100 Litr', valueRu: '100 Л' },
      { id: 'sp-2', keyUz: 'Tizim turi', keyRu: 'Тип системы', valueUz: 'Bosimsiz (Non-Pressurized)', valueRu: 'Без давления' },
      { id: 'sp-3', keyUz: 'Vakuum trubkasi', keyRu: 'Вакуумные трубки', valueUz: 'Borosilicate glass 3.3', valueRu: 'Боросиликатное стекло 3.3' },
      { id: 'sp-4', keyUz: 'Ichki bak', keyRu: 'Внутренний бак', valueUz: '0.4 mm SUS304 oziq-ovqat zanglamaydigan po‘lat', valueRu: '0.4 мм пищевая нерж. сталь SUS304' },
      { id: 'sp-5', keyUz: 'Izolyatsiya', keyRu: 'Изоляция', valueUz: '50 mm yuqori zichlikdagi poliuretan', valueRu: '50 мм высокоплотный пенополиуретан' }
    ],
    createdAt: '2026-01-15T10:00:00Z',
    updatedAt: '2026-01-15T10:00:00Z'
  },

  // 7. 300L Bosimli
  {
    id: 'prod-7',
    slug: 'bosimli-300l',
    titleUz: '300L bosimli quyosh suv isitgichi',
    titleRu: 'Солнечный водонагреватель под давлением 300л',
    categoryId: 'cat-2',
    shortDescUz: '300 litrli bosimli quyosh suv isitgich tizimi. Shahar suv tarmog‘i bosimi ostida ishlaydi.',
    shortDescRu: 'Солнечный водонагреватель под давлением объемом 300 литров. Работает под давлением сети.',
    fullDescUz: bosimliCommonDescUz,
    fullDescRu: bosimliCommonDescRu,
    images: [
      '/images/products/sanso-showroom-wide.png',
      '/images/products/sanso-silver.jpg'
    ],
    priceUSD: 0,
    priceUZS: 10896750,
    inStock: true,
    active: true,
    featured: true,
    popular: true,
    specs: [
      { id: 'sp-1', keyUz: 'Hajmi (Capacity)', keyRu: 'Объем', valueUz: '300 Litr', valueRu: '300 Л' },
      { id: 'sp-2', keyUz: 'Tizim turi', keyRu: 'Тип системы', valueUz: 'Bosimli (Pressurized Heat-Pipe)', valueRu: 'Под давлением' },
      { id: 'sp-3', keyUz: 'Ishchi bosim', keyRu: 'Рабочее давление', valueUz: '0.6 MPa gacha', valueRu: 'До 0.6 МПа' },
      { id: 'sp-4', keyUz: 'Issiqlik uzatish', keyRu: 'Теплопередача', valueUz: 'Mis Heat-pipe uzatish elementi', valueRu: 'Медные Heat-pipe элементы' },
      { id: 'sp-5', keyUz: 'Vakuum trubkalari', keyRu: 'Вакуумные трубки', valueUz: 'Borosilicate glass 3.3', valueRu: 'Боросиликатное стекло 3.3' }
    ],
    createdAt: '2026-01-15T10:00:00Z',
    updatedAt: '2026-01-15T10:00:00Z'
  },

  // 8. 200L Bosimli
  {
    id: 'prod-8',
    slug: 'bosimli-200l',
    titleUz: '200L bosimli quyosh suv isitgichi',
    titleRu: 'Солнечный водонагреватель под давлением 200л',
    categoryId: 'cat-2',
    shortDescUz: '200 litrli bosimli quyosh suv isitgich tizimi.',
    shortDescRu: 'Солнечный водонагреватель под давлением объемом 200 литров.',
    fullDescUz: bosimliCommonDescUz,
    fullDescRu: bosimliCommonDescRu,
    images: [
      '/images/products/sanso-silver.jpg',
      '/images/products/sanso-showroom.png'
    ],
    priceUSD: 0,
    priceUZS: 7503750,
    inStock: true,
    active: true,
    featured: true,
    popular: true,
    specs: [
      { id: 'sp-1', keyUz: 'Hajmi (Capacity)', keyRu: 'Объем', valueUz: '200 Litr', valueRu: '200 Л' },
      { id: 'sp-2', keyUz: 'Tizim turi', keyRu: 'Тип системы', valueUz: 'Bosimli (Pressurized Heat-Pipe)', valueRu: 'Под давлением' },
      { id: 'sp-3', keyUz: 'Ishchi bosim', keyRu: 'Рабочее давление', valueUz: '0.7 MPa gacha', valueRu: 'До 0.7 МПа' },
      { id: 'sp-4', keyUz: 'Issiqlik uzatish', keyRu: 'Теплопередача', valueUz: 'Mis Heat-pipe uzatish elementi', valueRu: 'Медные Heat-pipe элементы' }
    ],
    createdAt: '2026-01-15T10:00:00Z',
    updatedAt: '2026-01-15T10:00:00Z'
  },

  // 9. 100L Bosimli
  {
    id: 'prod-9',
    slug: 'bosimli-100l',
    titleUz: '100L bosimli quyosh suv isitgichi',
    titleRu: 'Солнечный водонагреватель под давлением 100л',
    categoryId: 'cat-2',
    shortDescUz: '100 litrli bosimli quyosh suv isitgich tizimi.',
    shortDescRu: 'Солнечный водонагреватель под давлением объемом 100 литров.',
    fullDescUz: bosimliCommonDescUz,
    fullDescRu: bosimliCommonDescRu,
    images: [
      '/images/products/sanso-bosimsiz-main.png',
      '/images/products/sanso-silver.jpg'
    ],
    priceUSD: 0,
    priceUZS: 4632750,
    inStock: true,
    active: true,
    featured: false,
    popular: false,
    specs: [
      { id: 'sp-1', keyUz: 'Hajmi (Capacity)', keyRu: 'Объем', valueUz: '100 Litr', valueRu: '100 Л' },
      { id: 'sp-2', keyUz: 'Tizim turi', keyRu: 'Тип системы', valueUz: 'Bosimli (Pressurized Heat-Pipe)', valueRu: 'Под давлением' },
      { id: 'sp-3', keyUz: 'Ishchi bosim', keyRu: 'Рабочее давление', valueUz: '0.6 MPa gacha', valueRu: 'До 0.6 МПа' },
      { id: 'sp-4', keyUz: 'Issiqlik uzatish', keyRu: 'Теплопередача', valueUz: 'Mis Heat-pipe uzatish elementi', valueRu: 'Медные Heat-pipe элементы' }
    ],
    createdAt: '2026-01-15T10:00:00Z',
    updatedAt: '2026-01-15T10:00:00Z'
  },

  // 10. SPLIT — 20 dona kolba
  {
    id: 'prod-10',
    slug: 'split-collector-20-kolba',
    titleUz: 'SPLIT issiqlik trubkalari kollektori — 20 dona kolba',
    titleRu: 'Коллектор тепловых труб SPLIT — 20 колб',
    categoryId: 'cat-3',
    shortDescUz: 'SPLIT turidagi 20 dona vakuum issiqlik trubkali kollektor.',
    shortDescRu: 'Солнечный коллектор SPLIT на 20 вакуумных колб.',
    fullDescUz: `SPLIT turidagi quyosh kollektori vakuum issiqlik trubkalari yordamida quyosh energiyasini issiqlikka aylantirish uchun mo‘ljallangan. Kollektor va issiq suv saqlash tizimi alohida joylashtiriladigan konfiguratsiyalar uchun mo‘ljallangan.`,
    fullDescRu: `Солнечный коллектор SPLIT типа предназначен для преобразования солнечной энергии в тепловую с помощью вакуумных тепловых трубок. Разработан для конфигураций, где коллектор и бак-аккумулятор размещаются раздельно.`,
    images: [
      '/images/products/sanso-split.jpg',
      '/images/products/sanso-showroom-wide.png'
    ],
    priceUSD: 0,
    priceUZS: 5481000,
    inStock: true,
    active: true,
    featured: true,
    popular: true,
    specs: [
      { id: 'sp-1', keyUz: 'Kollektor turi', keyRu: 'Тип коллектора', valueUz: 'SPLIT collector', valueRu: 'Сплит-коллектор' },
      { id: 'sp-2', keyUz: 'Vakuum trubkalar soni', keyRu: 'Количество вакуумных трубок', valueUz: '20 dona kolba', valueRu: '20 шт колб' }
    ],
    createdAt: '2026-01-15T10:00:00Z',
    updatedAt: '2026-01-15T10:00:00Z'
  },

  // 11. Bosimsiz SPLIT TS-LPC5818-50
  {
    id: 'prod-11',
    slug: 'split-ts-lpc5818-50',
    titleUz: 'Bosimsiz quyosh issiqlik kollektor tizimi TS-LPC5818-50',
    titleRu: 'Non-Pressurized солнечная тепловая коллекторная система TS-LPC5818-50',
    categoryId: 'cat-4',
    shortDescUz: 'Bosimsiz quyosh issiqlik kollektor tizimi. Modeli: TS-LPC5818-50.',
    shortDescRu: 'Non-Pressurized солнечная тепловая коллекторная система. Модель: TS-LPC5818-50.',
    fullDescUz: `Bosimsiz quyosh issiqlik kollektor tizimi TS-LPC5818-50. Ushbu tizim yuqori samaradorlik va ishonchlilik bilan ishlaydi.`,
    fullDescRu: `Non-Pressurized солнечная тепловая коллекторная система TS-LPC5818-50. Данная система обеспечивает высокую эффективность и надежность.`,
    images: [
      '/images/products/sanso-split.jpg',
      '/images/products/sanso-marketing-wide.png'
    ],
    priceUSD: 0,
    priceUZS: 3353850,
    inStock: true,
    active: true,
    featured: true,
    popular: true,
    specs: [
      { id: 'sp-1', keyUz: 'Model', keyRu: 'Модель', valueUz: 'TS-LPC5818-50', valueRu: 'TS-LPC5818-50' },
      { id: 'sp-2', keyUz: 'Tizim turi', keyRu: 'Тип системы', valueUz: 'Non-Pressurized / Bosimsiz SPLIT', valueRu: 'Безнапорный SPLIT' }
    ],
    createdAt: '2026-01-15T10:00:00Z',
    updatedAt: '2026-01-15T10:00:00Z'
  }
];

export const initialHeroBanners: HeroBanner[] = [
  {
    id: 'hero-1',
    titleUz: 'Quyoshdan issiq suv — har kuni',
    titleRu: 'Горячая вода от солнца — каждый день',
    subtitleUz: 'Uy va biznes uchun SANSO quyosh suv isitgichlari: bosimli, bosimsiz va SPLIT tizimlar.',
    subtitleRu: 'Солнечные водонагреватели SANSO для дома и бизнеса: напорные, безнапорные и SPLIT-системы.',
    bgImageUrl: '/images/products/sanso-showroom-wide.png',
    buttonTextUz: 'Katalogga o‘tish',
    buttonTextRu: 'Перейти в каталог',
    buttonLink: '/catalog',
    active: true,
    sortOrder: 1,
  }
];

export const initialServices: Service[] = [
  {
    id: 'serv-1',
    titleUz: 'Quyosh suv isitgichlarini professional montaj qilish',
    titleRu: 'Профессиональный монтаж солнечных водонагревателей',
    descUz: 'Malakali mutaxassislar tomonidan barcha turdagi quyosh suv isitgichlarini o‘rnatish.',
    descRu: 'Установка всех типов солнечных водонагревателей квалифицированными специалистами.',
    iconName: 'Wrench',
    active: true,
    sortOrder: 1,
  },
  {
    id: 'serv-2',
    titleUz: 'Texnik xizmat ko‘rsatish va profilaktika',
    titleRu: 'Техническое обслуживание и профилактика',
    descUz: 'Quyosh tizimlarini yillik profilaktika qilish va nosozliklarni bartaraf etish.',
    descRu: 'Ежегодное профилактическое обслуживание и устранение неисправностей.',
    iconName: 'ShieldCheck',
    active: true,
    sortOrder: 2,
  }
];

export const initialProjects: Project[] = [
  {
    id: 'proj-1',
    titleUz: 'Toshkent viloyatida 300L bosimli quyosh suv isitgichi o‘rnatilishi',
    titleRu: 'Установка напорного водонагревателя 300л в Ташкентской области',
    locationUz: 'Toshkent viloyati',
    locationRu: 'Ташкентская область',
    capacity: '300 L',
    year: '2025',
    imageUrl: '/images/products/sanso-showroom-wide.png',
    featured: true,
    active: true,
  }
];

export const initialPartners: Partner[] = [
  {
    id: 'part-1',
    name: 'SANSO Solar Energy',
    logoUrl: '/images/brand/sanso-logo-header.png',
    websiteUrl: 'https://sansosolar.uz',
    active: true,
    sortOrder: 1,
  }
];

export const initialCertificates: Certificate[] = [
  {
    id: 'business-license',
    image: '/images/certificates/business-license.jpg',
    titleUz: 'Biznes ro‘yxatga olish guvohnomasi',
    titleRu: 'Свидетельство о регистрации компании',
    subtitleUz: 'Ishlab chiqaruvchi — rasmiy ro‘yxatga olingan korxona',
    subtitleRu: 'Производитель — официально зарегистрированная компания',
    active: true,
    sortOrder: 1,
  },
  {
    id: 'iso-9001',
    image: '/images/certificates/iso-9001-quality.jpg',
    titleUz: 'ISO 9001:2015',
    titleRu: 'ISO 9001:2015',
    subtitleUz: 'Sifat menejmenti tizimi sertifikati',
    subtitleRu: 'Сертификат системы менеджмента качества',
    active: true,
    sortOrder: 2,
  },
  {
    id: 'iso-14001',
    image: '/images/certificates/iso-14001-environmental.jpg',
    titleUz: 'ISO 14001:2015',
    titleRu: 'ISO 14001:2015',
    subtitleUz: 'Ekologik menejment tizimi sertifikati',
    subtitleRu: 'Сертификат системы экологического менеджмента',
    active: true,
    sortOrder: 3,
  },
  {
    id: 'iso-45001',
    image: '/images/certificates/iso-45001-occupational.jpg',
    titleUz: 'ISO 45001:2018',
    titleRu: 'ISO 45001:2018',
    subtitleUz: 'Mehnat muhofazasi va xavfsizlik tizimi sertifikati',
    subtitleRu: 'Сертификат системы охраны труда и безопасности',
    active: true,
    sortOrder: 4,
  },
  {
    id: '3c-certificate',
    image: '/images/certificates/3c-certificate.jpg',
    titleUz: 'CCC (3C) sertifikati',
    titleRu: 'Сертификат CCC (3C)',
    subtitleUz: 'Xitoy milliy majburiy mahsulot sertifikati',
    subtitleRu: 'Национальный обязательный сертификат продукции Китая',
    active: true,
    sortOrder: 5,
  },
  {
    id: 'eco-product',
    image: '/images/certificates/eco-product-certificate.jpg',
    titleUz: 'Ekologik mahsulot sertifikati',
    titleRu: 'Сертификат экологической продукции',
    subtitleUz: 'Xitoy ekologik mahsulot tasdiqnomasi',
    subtitleRu: 'Китайская сертификация экологической продукции',
    active: true,
    sortOrder: 6,
  },
  {
    id: 'energy-saving',
    image: '/images/certificates/energy-saving-certificate.jpg',
    titleUz: 'Energiya tejamkorligi sertifikati',
    titleRu: 'Сертификат энергоэффективности',
    subtitleUz: 'Xitoy energiya tejamkor mahsulot tasdiqnomasi',
    subtitleRu: 'Китайская сертификация энергоэффективной продукции',
    active: true,
    sortOrder: 7,
  },
];

export const initialSiteSettings: SiteSettings = {
  companyName: 'SANSO SOLAR',
  phone1: '+998 90 123 45 67',
  phone2: '+998 71 200 00 00',
  email: 'info@sansosolar.uz',
  addressUz: 'Toshkent shahri, Sergeli tumani, Yangi Sergeli ko‘chasi, 12-uy',
  addressRu: 'г. Ташкент, Сергелийский район, ул. Янги Сергели, дом 12',
  telegram: 'https://t.me/sansosolar',
  instagram: 'https://instagram.com/sansosolar.uz',
  facebook: '',
  youtube: '',
  mapIframeUrl: '',
  workingHoursUz: 'Dush - Shan: 09:00 - 18:00',
  workingHoursRu: 'Пн - Сб: 09:00 - 18:00',
};

export const initialSettings = initialSiteSettings;

export const initialLeads: Lead[] = [];
