import express from 'express';
import path from 'path';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import { neon } from '@neondatabase/serverless';
import multer from 'multer';
import { put as blobPut, list as blobList, del as blobDel } from '@vercel/blob';
import sharp from 'sharp';
// --- Inlined seed data (originally packages/shared/data/initialData.ts) ---
// Kept in this file rather than imported: see the comment on the db helpers
// below for why.
const initialCategories = [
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

const initialProducts = [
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

const initialHeroBanners = [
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

const initialServices = [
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

const initialProjects = [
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

const initialPartners = [
  {
    id: 'part-1',
    name: 'SANSO Solar Energy',
    logoUrl: '/images/brand/sanso-logo-header.png',
    websiteUrl: 'https://sansosolar.uz',
    active: true,
    sortOrder: 1,
  }
];

const initialCertificates = [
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

const initialSiteSettings = {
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

const initialSettings = initialSiteSettings;

const initialLeads: any[] = [];


/**
 * Persistence layer for SANSO's admin-editable content, backed by Neon
 * Postgres over Neon's HTTP driver (no TCP/native bindings). Kept inline
 * in server.ts (rather than a separate module) because Vercel's Node
 * function packaging for this project was not including newly added
 * local source files in the deployed function bundle -- every request
 * crashed with ERR_MODULE_NOT_FOUND for the new file, regardless of its
 * name, location or which Postgres client library it used. server.ts
 * itself is already known to deploy correctly, so the fix is to add no
 * new local files at all.
 *
 * Design: one table per entity, each row storing the full object as JSONB
 * under a `data` column, keyed by the entity's own `id`. This mirrors the
 * shapes already defined in packages/shared/types and used throughout the
 * frontend, so no field-by-field column mapping is needed.
 */

type SqlFn = ReturnType<typeof neon>;

let sqlClient: SqlFn | null = null;

function getSql(): SqlFn {
  if (sqlClient) return sqlClient;

  const connectionString =
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    process.env.DATABASE_URL_UNPOOLED ||
    process.env.POSTGRES_URL_NON_POOLING;

  if (!connectionString) {
    throw new Error(
      "Database ulanmagan: DATABASE_URL (yoki POSTGRES_URL) environment variable topilmadi. " +
      "Vercel dashboard -> Storage -> Create Database -> Postgres orqali ulang."
    );
  }

  sqlClient = neon(connectionString);
  return sqlClient;
}

const ROW_TABLES = [
  'categories',
  'products',
  'hero_banners',
  'services',
  'projects',
  'partners',
  'certificates',
  'leads',
  'notifications',
] as const;

type RowTable = (typeof ROW_TABLES)[number];

let initPromise: Promise<void> | null = null;

/** Ensures tables exist and are seeded. Safe to call on every request. */
function ensureDb(): Promise<void> {
  if (!initPromise) {
    initPromise = doInit().catch((err) => {
      // Allow a later request to retry instead of permanently wedging
      // this serverless instance on a transient connection failure.
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

// doInit() used to run every CREATE TABLE, every table's seed check/insert,
// and the settings/notifications seed check/insert as one long chain of
// sequential `await`s -- each a separate network round trip to Neon. On a
// cold serverless instance that added up to several seconds (visible on the
// site as the header/footer phone number briefly showing the hardcoded
// fallback before flipping to the admin-configured one). None of these
// operations touch the same table, so there's no reason they can't run
// concurrently -- doing so turns ~20 sequential round trips into a handful
// of parallel batches.
async function doInit(): Promise<void> {
  const sql = getSql();

  await Promise.all([
    ...ROW_TABLES.map((table) =>
      sql.query(`
        CREATE TABLE IF NOT EXISTS ${table} (
          id TEXT PRIMARY KEY,
          seq SERIAL,
          data JSONB NOT NULL
        );
      `)
    ),
    sql.query(`
      CREATE TABLE IF NOT EXISTS site_settings (
        id TEXT PRIMARY KEY DEFAULT 'main',
        data JSONB NOT NULL
      );
    `),
    // Site visit tracking (admin "Статистика" page). Deliberately a plain
    // relational table -- not the JSONB row-per-entity pattern above --
    // because analytics needs cheap GROUP BY/COUNT DISTINCT/AVG aggregation
    // over potentially tens of thousands of rows, which JSONB columns make
    // slow and awkward. visitor_id/session_id are random, client-generated
    // anonymous ids (see apps/web/src/lib/analytics.ts) -- no IP address,
    // name or phone number is ever stored here.
    sql.query(`
      CREATE TABLE IF NOT EXISTS page_views (
        id BIGSERIAL PRIMARY KEY,
        visitor_id TEXT NOT NULL,
        session_id TEXT NOT NULL,
        path TEXT NOT NULL,
        referrer TEXT,
        device_type TEXT,
        duration_seconds INTEGER,
        update_token TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
    `),
  ]);

  // Indexes depend on page_views already existing, so these must come
  // after the block above rather than inside it.
  await Promise.all([
    sql.query(`CREATE INDEX IF NOT EXISTS idx_page_views_created_at ON page_views (created_at);`),
    sql.query(`CREATE INDEX IF NOT EXISTS idx_page_views_visitor_id ON page_views (visitor_id);`),
    sql.query(`CREATE INDEX IF NOT EXISTS idx_page_views_session_id ON page_views (session_id);`),
  ]);

  await Promise.all([
    seedIfEmpty('categories', initialCategories as unknown as Record<string, unknown>[]),
    seedIfEmpty('products', initialProducts as unknown as Record<string, unknown>[]),
    seedIfEmpty('hero_banners', initialHeroBanners as unknown as Record<string, unknown>[]),
    seedIfEmpty('services', initialServices as unknown as Record<string, unknown>[]),
    seedIfEmpty('projects', initialProjects as unknown as Record<string, unknown>[]),
    seedIfEmpty('partners', initialPartners as unknown as Record<string, unknown>[]),
    seedIfEmpty('certificates', initialCertificates as unknown as Record<string, unknown>[]),
    seedIfEmpty('leads', initialLeads as unknown as Record<string, unknown>[]),
    seedSettingsIfEmpty(sql),
    seedNotificationsIfEmpty(sql),
  ]);
}

async function seedSettingsIfEmpty(sql: SqlFn): Promise<void> {
  const settingsRows = (await sql.query(`SELECT 1 FROM site_settings WHERE id = 'main'`)) as any[];
  if (settingsRows.length === 0) {
    await sql.query(`INSERT INTO site_settings (id, data) VALUES ('main', $1) ON CONFLICT (id) DO NOTHING`, [
      JSON.stringify(initialSiteSettings),
    ]);
  }
}

async function seedNotificationsIfEmpty(sql: SqlFn): Promise<void> {
  const notifRows = (await sql.query(`SELECT 1 FROM notifications LIMIT 1`)) as any[];
  if (notifRows.length === 0) {
    const unread = (initialLeads as any[]).filter((l) => !l.isRead);
    const notifs = unread.map((lead) => ({
      id: `notif-${lead.id}`,
      leadId: lead.id,
      title: 'Yangi so‘rov kelib tushdi',
      message: `${lead.fullName} (${lead.phone}) - ${lead.productName || 'Konsultatsiya'}`,
      createdAt: lead.createdAt,
      isRead: false,
    }));
    await bulkInsert('notifications', notifs);
  }
}

async function seedIfEmpty(table: RowTable, rows: Record<string, unknown>[]): Promise<void> {
  const sql = getSql();
  const existing = (await sql.query(`SELECT 1 FROM ${table} LIMIT 1`)) as any[];
  if (existing.length > 0) return;
  await bulkInsert(table, rows);
}

/**
 * Inserts every row in one round trip (a single multi-row INSERT) instead
 * of one round trip per row -- categories/products/etc. can have enough
 * seed rows that inserting them one at a time noticeably added to
 * cold-start latency.
 */
async function bulkInsert(table: RowTable, rows: Record<string, unknown>[]): Promise<void> {
  if (rows.length === 0) return;
  const sql = getSql();
  const values: unknown[] = [];
  const tuples = rows.map((row, i) => {
    values.push((row as any).id, JSON.stringify(row));
    return `($${i * 2 + 1}, $${i * 2 + 2})`;
  });
  await sql.query(
    `INSERT INTO ${table} (id, data) VALUES ${tuples.join(', ')} ON CONFLICT (id) DO NOTHING`,
    values
  );
}

/** Reads every row of a table as plain objects, in the given order. */
async function getAll<T = any>(table: RowTable, orderBy: string = 'seq ASC'): Promise<T[]> {
  const sql = getSql();
  const rows = await sql.query(`SELECT data FROM ${table} ORDER BY ${orderBy}`);
  return (rows as any[]).map((r) => r.data as T);
}

async function insertRow<T extends { id: string }>(table: RowTable, row: T): Promise<T> {
  const sql = getSql();
  await sql.query(`INSERT INTO ${table} (id, data) VALUES ($1, $2)`, [row.id, JSON.stringify(row)]);
  return row;
}

/** Merges `patch` into the existing row's data (shallow merge, like the old in-memory PATCH). */
async function patchRow<T = any>(table: RowTable, id: string, patch: Record<string, unknown>): Promise<T | null> {
  const sql = getSql();
  const rows = await sql.query(`SELECT data FROM ${table} WHERE id = $1`, [id]);
  if ((rows as any[]).length === 0) return null;
  const updated = { ...(rows as any[])[0].data, ...patch };
  await sql.query(`UPDATE ${table} SET data = $2 WHERE id = $1`, [id, JSON.stringify(updated)]);
  return updated as T;
}

async function deleteRow(table: RowTable, id: string): Promise<void> {
  const sql = getSql();
  await sql.query(`DELETE FROM ${table} WHERE id = $1`, [id]);
}

async function getSettings<T = any>(): Promise<T> {
  const sql = getSql();
  const rows = await sql.query(`SELECT data FROM site_settings WHERE id = 'main'`);
  return (rows as any[])[0]?.data as T;
}

async function updateSettings<T = any>(patch: Record<string, unknown>): Promise<T> {
  const current = await getSettings<Record<string, unknown>>();
  const updated = { ...current, ...patch };
  const sql = getSql();
  await sql.query(`UPDATE site_settings SET data = $1 WHERE id = 'main'`, [JSON.stringify(updated)]);
  return updated as T;
}

/** Replaces the entire hero_banners table contents (matches the old PUT /api/banners semantics). */
async function replaceAllBanners<T extends { id: string }>(banners: T[]): Promise<T[]> {
  const sql = getSql();
  const statements = [
    sql.query('DELETE FROM hero_banners'),
    ...banners.map((banner) =>
      sql.query(`INSERT INTO hero_banners (id, data) VALUES ($1, $2)`, [banner.id, JSON.stringify(banner)])
    ),
  ];
  await sql.transaction(statements);
  return banners;
}

async function sendTelegramNotification(lead: any) {
  // Bot token / chat id are admin-configurable via Sayt Sozlamalari (stored in
  // site_settings, field names telegramBotToken/telegramChatId). Vercel env
  // vars TELEGRAM_BOT_TOKEN/TELEGRAM_CHAT_ID are kept as a fallback so an
  // env-based deployment still works without touching the admin panel.
  //
  // telegramChatId can hold MULTIPLE recipients as a comma-separated list
  // (e.g. "5954123597,123456789" -- two people's private chat ids, or a
  // mix of private ids and a group/-100... id). Added because the admin's
  // notification group couldn't have a diagnostic bot added to it to
  // recover its numeric id, and a group id isn't required for this to
  // work: every recipient in the list gets the same message independently.
  let token: string | undefined;
  let chatIdRaw: string | undefined;
  try {
    const settings = await getSettings<Record<string, unknown>>();
    token = (settings?.telegramBotToken as string) || process.env.TELEGRAM_BOT_TOKEN;
    chatIdRaw = (settings?.telegramChatId as string) || process.env.TELEGRAM_CHAT_ID;
  } catch (err) {
    console.error('[Telegram Notification] Failed to load settings, falling back to env vars.', err);
    token = process.env.TELEGRAM_BOT_TOKEN;
    chatIdRaw = process.env.TELEGRAM_CHAT_ID;
  }

  const chatIds = (chatIdRaw || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  if (!token || chatIds.length === 0) {
    console.log('[Telegram Notification Skipped] Bot token yoki Chat ID sozlanmagan (Sayt Sozlamalari yoki TELEGRAM_BOT_TOKEN/TELEGRAM_CHAT_ID env).');
    return;
  }

  // Manbaa (source) is shown as a short, human-readable label rather than
  // the raw URL/path (website) or the internal 'telegram-miniapp' string
  // (bot), so anyone reading the group chat instantly knows where a lead
  // came from.
  const sourceLabel = lead.source === 'telegram-miniapp' ? 'Bot' : 'Sayt';

  const message = `☀️ <b>YANGI SANSO SOLAR SO‘ROVI</b>\n\n` +
    `👤 <b>Mijoz:</b> ${lead.fullName}\n` +
    `📞 <b>Telefon:</b> <code>${lead.phone}</code>\n` +
    `📦 <b>Mahsulot:</b> ${lead.productName || 'Umumiy konsultatsiya'}\n` +
    `🔢 <b>Soni:</b> ${lead.quantity ?? 1}\n` +
    `💬 <b>Izoh:</b> ${lead.comment || 'Izoh biriktirilmagan'}\n` +
    `🔗 <b>Manbaa:</b> ${sourceLabel}\n` +
    // Vercel's serverless runtime always runs in UTC regardless of
    // locale -- toLocaleString('uz-UZ') alone silently formatted in UTC
    // (5 hours behind Tashkent), while the admin CRM table showed the
    // correct local time because it formats in the admin's own browser.
    // Pinning timeZone explicitly makes this correct no matter where the
    // function executes.
    `🕒 <b>Vaqt:</b> ${new Date(lead.createdAt).toLocaleString('uz-UZ', {
      timeZone: 'Asia/Tashkent',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    })}`;

  // Send to every configured recipient independently -- one recipient
  // being unreachable (e.g. hasn't started the bot, or a stale id) must
  // not stop the others from getting notified.
  const url = `https://api.telegram.org/bot${token}/sendMessage`;
  await Promise.all(
    chatIds.map(async (chatId) => {
      try {
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            text: message,
            parse_mode: 'HTML'
          })
        });

        const resJson = await response.json();
        if (resJson.ok) {
          console.log(`[Telegram Notification Sent Successfully] chatId=${chatId}`);
        } else {
          console.error(`[Telegram Notification Error] chatId=${chatId}`, resJson);
        }
      } catch (err) {
        console.error(`[Telegram Notification Fetch Exception] chatId=${chatId}`, err);
      }
    })
  );
}

const app = express();
const PORT = 3000;

// Cache-busting token for Telegram's Mini App URL: Telegram's own WebView
// aggressively caches whatever URL the menu button / web_app button last
// pointed to, sometimes showing stale content (old product images, old
// data) long after the live site has moved on. Appending ?v=<this> makes
// every new deploy look like a brand-new URL to Telegram, forcing a fresh
// load instead of a cached one.
const BUILD_VERSION = process.env.VERCEL_GIT_COMMIT_SHA || String(Date.now());

// --- ADMIN AUTH -------------------------------------------------------
// Everything under the admin panel (product/category/settings/lead edits,
// image uploads, Telegram admin actions) used to have NO server-side
// check at all: the admin "login" was purely client-side (any email +
// password >2 chars worked, or the hardcoded admin@sanso.uz/admin123),
// and none of the ~40 mutating API routes verified anything. That is how
// the site got defaced (2026-09-30): an attacker simply called the open
// PUT/POST endpoints directly.
//
// This replaces that with a single shared-secret check: every protected
// request must send the correct key in the `x-admin-key` header. The
// admin panel gets this key from the password field on its login screen
// (see apps/admin/src/context/AuthContext.tsx) and stores it locally to
// attach to every subsequent request (see DataContext.tsx's adminFetch).
//
// Set ADMIN_API_KEY in Vercel's Environment Variables (Project Settings
// -> Environment Variables) to a long random value BEFORE relying on
// this — if it's unset, every protected request is refused (fails
// closed, not open).
const ADMIN_API_KEY = process.env.ADMIN_API_KEY;

function timingSafeEqualStr(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  try {
    return crypto.timingSafeEqual(bufA, bufB);
  } catch {
    return false;
  }
}

function requireAdminAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
  if (!ADMIN_API_KEY) {
    console.error('[Admin Auth] ADMIN_API_KEY is not set — refusing admin request.');
    return res.status(500).json({ error: 'Server administrator sozlanmagan (ADMIN_API_KEY yo‘q). Vercel environment variables ga qo‘shing.' });
  }
  const provided = req.header('x-admin-key') || '';
  if (!provided || !timingSafeEqualStr(provided, ADMIN_API_KEY)) {
    return res.status(401).json({ error: 'Ruxsat yo‘q. Admin panelga qayta kiring.' });
  }
  next();
}

async function startServer() {
  app.use(express.json({ limit: '10mb' }));

  // API responses must always be live — never cached by Telegram's
  // in-app WebView, intermediate proxies, or the browser.
  app.use('/api', (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, must-revalidate');
    next();
  });

  app.post('/api/admin/login', (req, res) => {
    if (!ADMIN_API_KEY) {
      return res.status(500).json({ error: 'Server administrator sozlanmagan (ADMIN_API_KEY yo‘q).' });
    }
    const { key } = req.body || {};
    if (typeof key === 'string' && timingSafeEqualStr(key, ADMIN_API_KEY)) {
      return res.json({ ok: true });
    }
    res.status(401).json({ error: 'Noto‘g‘ri kalit.' });
  });

  // IMAGE UPLOAD (Vercel Blob storage) — registered before the DB-ready
  // gate below since uploads don't touch Postgres at all.
  const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml']);
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  });

  app.post('/api/upload', requireAdminAuth, (req, res) => {
    upload.single('file')(req, res, async (err: any) => {
      if (err) {
        const message = err.code === 'LIMIT_FILE_SIZE'
          ? 'Fayl hajmi 10MB dan katta bo‘lmasligi kerak.'
          : 'Faylni qabul qilishda xatolik yuz berdi.';
        return res.status(400).json({ error: message });
      }
      const file = (req as any).file as Express.Multer.File | undefined;
      if (!file) {
        return res.status(400).json({ error: 'Fayl topilmadi.' });
      }
      if (!ALLOWED_IMAGE_TYPES.has(file.mimetype)) {
        return res.status(400).json({ error: 'Faqat rasm fayllari qabul qilinadi (JPG, PNG, WEBP, GIF, SVG).' });
      }
      if (!process.env.BLOB_READ_WRITE_TOKEN) {
        return res.status(500).json({
          error: 'Rasm saqlash xizmati (Vercel Blob) ulanmagan: BLOB_READ_WRITE_TOKEN topilmadi. ' +
            'Vercel dashboard -> Storage -> Create Database -> Blob orqali ulang.',
        });
      }
      try {
        // Admin uploads are frequently full-resolution phone-camera photos
        // (several MB) shown at small sizes everywhere (catalog cards,
        // product thumbnails, cart lines) — that mismatch is what made
        // image loads feel slow. Re-encode as WebP capped at 1600px on the
        // long edge (never upscaled) before it ever reaches Blob storage,
        // so every consumer of this URL — site, admin, mini app — benefits
        // automatically. SVG (vector) and GIF (possibly animated) pass
        // through untouched.
        const PASSTHROUGH_IMAGE_TYPES = new Set(['image/svg+xml', 'image/gif']);
        let uploadBuffer: Buffer = file.buffer;
        let uploadContentType = file.mimetype;
        let uploadExt = (file.originalname.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';

        if (!PASSTHROUGH_IMAGE_TYPES.has(file.mimetype)) {
          try {
            uploadBuffer = await sharp(file.buffer)
              .rotate() // respect EXIF orientation before resizing
              .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
              .webp({ quality: 82 })
              .toBuffer();
            uploadContentType = 'image/webp';
            uploadExt = 'webp';
          } catch (resizeErr) {
            // Corrupt/unsupported image data, etc. — fall back to the
            // original upload rather than failing the whole request.
            console.error('[Upload Resize Warning] Falling back to original file.', resizeErr);
            uploadBuffer = file.buffer;
            uploadContentType = file.mimetype;
            uploadExt = (file.originalname.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
          }
        }

        const key = `uploads/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${uploadExt}`;
        const blob = await blobPut(key, uploadBuffer, {
          access: 'public',
          contentType: uploadContentType,
        });
        res.json({ url: blob.url });
      } catch (uploadErr: any) {
        console.error('[Upload Error]', uploadErr);
        res.status(500).json({ error: 'Yuklashda xatolik yuz berdi.', detail: String(uploadErr?.message || uploadErr) });
      }
    });
  });

  app.get('/api/media', requireAdminAuth, async (req, res) => {
    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      return res.json([]);
    }
    try {
      const { blobs } = await blobList({ prefix: 'uploads/' });
      const items = blobs
        .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime())
        .map((b) => ({ url: b.url, pathname: b.pathname, size: b.size, uploadedAt: b.uploadedAt }));
      res.json(items);
    } catch (err: any) {
      console.error('[Media List Error]', err);
      res.status(500).json({ error: 'Media ro‘yxatini olishda xatolik.', detail: String(err?.message || err) });
    }
  });

  app.delete('/api/media', requireAdminAuth, async (req, res) => {
    const { url } = req.body || {};
    if (!url || typeof url !== 'string') {
      return res.status(400).json({ error: 'Fayl URL kerak.' });
    }
    try {
      await blobDel(url);
      res.json({ success: true });
    } catch (err: any) {
      console.error('[Media Delete Error]', err);
      res.status(500).json({ error: 'O‘chirishda xatolik.', detail: String(err?.message || err) });
    }
  });

  // Ensure the database is ready (tables created + seeded) before any
  // /api request is handled. Cheap after the first call: ensureDb()
  // memoizes its promise per running instance.
  app.use('/api', async (req, res, next) => {
    try {
      await ensureDb();
      next();
    } catch (err: any) {
      console.error('[DB Init Error]', err);
      res.status(500).json({ error: 'Database ulanishda xatolik yuz berdi.', detail: String(err?.message || err) });
    }
  });

  // API Routes
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // ANALYTICS / VISIT TRACKING API
  // POST routes here are intentionally public (no requireAdminAuth) --
  // they're called by the public site's own client-side tracker (see
  // apps/web/src/lib/analytics.ts) on every pageview and page exit. Only
  // anonymous, client-generated ids are accepted; no IP, name or phone
  // number is ever read or stored. Requests from known bots/crawlers are
  // dropped (204, no DB write) so they don't inflate the visitor numbers
  // the admin panel shows.
  const BOT_UA_PATTERN = /bot|crawler|spider|crawling|slurp|bingpreview|facebookexternalhit|telegrambot|whatsapp|curl\/|wget\/|python-requests|headlesschrome|phantomjs|googlebot|yandex|bytespider|ahrefsbot|semrushbot|mj12bot|dotbot|pingdom|uptimerobot|lighthouse|pagespeed/i;

  app.post('/api/track', async (req, res) => {
    const ua = req.header('user-agent') || '';
    if (!ua || BOT_UA_PATTERN.test(ua)) {
      return res.status(204).end();
    }

    const { visitorId, sessionId, path: pagePath, referrer, deviceType } = req.body || {};
    if (
      typeof visitorId !== 'string' || !visitorId ||
      typeof sessionId !== 'string' || !sessionId ||
      typeof pagePath !== 'string' || !pagePath
    ) {
      return res.status(400).json({ error: 'visitorId, sessionId va path majburiy.' });
    }

    try {
      const sql = getSql();
      const updateToken = crypto.randomBytes(16).toString('hex');
      const safeReferrer = typeof referrer === 'string' && referrer ? referrer.slice(0, 500) : null;
      const safeDeviceType = ['mobile', 'tablet', 'desktop'].includes(deviceType) ? deviceType : 'desktop';

      const rows = (await sql.query(
        `INSERT INTO page_views (visitor_id, session_id, path, referrer, device_type, update_token)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
        [visitorId.slice(0, 100), sessionId.slice(0, 100), pagePath.slice(0, 300), safeReferrer, safeDeviceType, updateToken]
      )) as any[];

      res.status(201).json({ id: rows[0].id, token: updateToken });
    } catch (err: any) {
      // Tracking must never break the visitor's actual page load/navigation.
      console.error('[Track Error]', err);
      res.status(204).end();
    }
  });

  // POST (not PATCH): the client flushes this via navigator.sendBeacon,
  // which only supports POST, when the visitor leaves or changes page --
  // that's the only reliable moment to know how long they stayed.
  // update_token (returned by POST /api/track above) must match so a
  // guessed/enumerated id can't be used to plant fake durations.
  app.post('/api/track/duration', async (req, res) => {
    const { id, token, durationSeconds } = req.body || {};
    const dur = Number(durationSeconds);
    if (!id || typeof token !== 'string' || !token || !Number.isFinite(dur) || dur < 0) {
      return res.status(204).end();
    }

    try {
      const sql = getSql();
      const cappedDuration = Math.min(Math.round(dur), 6 * 3600); // clamp obviously-bogus values
      await sql.query(
        `UPDATE page_views SET duration_seconds = $1 WHERE id = $2 AND update_token = $3`,
        [cappedDuration, id, token]
      );
    } catch (err: any) {
      console.error('[Track Duration Error]', err);
    }
    res.status(204).end();
  });

  // LEADS API
  // GET is admin-only: leads carry customer names and phone numbers.
  app.get('/api/leads', requireAdminAuth, async (req, res) => {
    const leads = await getAll('leads', 'seq DESC');
    res.json(leads);
  });

  // POST stays public — this is how the site's own contact/order forms
  // (and the Telegram mini app) submit a new lead.
  app.post('/api/leads', async (req, res) => {
    const { fullName, phone, productId, productName, category, quantity, comment, source, type } = req.body;

    if (!fullName || !phone) {
      return res.status(400).json({ error: 'Ism va telefon raqami kiritilishi shart.' });
    }

    const newLead = {
      id: `lead-${Date.now()}`,
      type: type || (productId ? 'product_request' : 'consultation'),
      fullName: fullName.trim(),
      phone: phone.trim(),
      productId: productId || undefined,
      productName: productName || undefined,
      category: category || undefined,
      // quantity can legitimately be 0 — only fall back to 1 when it's genuinely missing.
      quantity: (quantity !== undefined && quantity !== null && quantity !== '') ? Number(quantity) : 1,
      comment: comment ? comment.trim() : '',
      source: source || '/',
      status: 'NEW' as const,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isRead: false,
      adminNotes: ''
    };

    await insertRow('leads', newLead);

    // Create Notification
    const newNotif = {
      id: `notif-${Date.now()}`,
      leadId: newLead.id,
      title: 'Yangi so‘rov kelib tushdi',
      message: `${newLead.fullName} - ${newLead.productName || 'Konsultatsiya'}`,
      createdAt: newLead.createdAt,
      isRead: false
    };
    await insertRow('notifications', newNotif);

    // Trigger Telegram Notification. Awaited deliberately: on Vercel's
    // serverless runtime a fire-and-forget call here gets killed the
    // moment the HTTP response is sent, so the notification would
    // arrive late (only if the container happens to be reused for a
    // later request) or never arrive at all. Awaiting costs one Telegram
    // API round-trip (~200-400ms) but guarantees delivery.
    await sendTelegramNotification(newLead);

    res.status(201).json({ success: true, lead: newLead });
  });

  app.patch('/api/leads/:id', requireAdminAuth, async (req, res) => {
    const { id } = req.params;
    const { status, adminNotes, isRead } = req.body;

    const patch: Record<string, unknown> = { updatedAt: new Date().toISOString() };
    if (status !== undefined) patch.status = status;
    if (adminNotes !== undefined) patch.adminNotes = adminNotes;
    if (isRead !== undefined) patch.isRead = isRead;

    const updated = await patchRow('leads', id, patch);
    if (!updated) {
      return res.status(404).json({ error: 'So‘rov topilmadi.' });
    }

    res.json({ success: true, lead: updated });
  });

  app.delete('/api/leads/:id', requireAdminAuth, async (req, res) => {
    const { id } = req.params;
    await deleteRow('leads', id);
    res.json({ success: true });
  });

  // PRODUCTS API
  app.get('/api/products', async (req, res) => {
    const products = await getAll('products', 'seq DESC');
    res.json(products);
  });

  app.post('/api/products', requireAdminAuth, async (req, res) => {
    const product = {
      ...req.body,
      id: `prod-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    await insertRow('products', product);
    res.status(201).json(product);
  });

  app.put('/api/products/:id', requireAdminAuth, async (req, res) => {
    const { id } = req.params;
    const updated = await patchRow('products', id, { ...req.body, updatedAt: new Date().toISOString() });
    if (!updated) return res.status(404).json({ error: 'Mahsulot topilmadi.' });
    res.json(updated);
  });

  app.delete('/api/products/:id', requireAdminAuth, async (req, res) => {
    const { id } = req.params;
    await deleteRow('products', id);
    res.json({ success: true });
  });

  // CATEGORIES API
  app.get('/api/categories', async (req, res) => {
    const categories = await getAll('categories', `(data->>'sortOrder')::int NULLS LAST, seq ASC`);
    res.json(categories);
  });

  app.post('/api/categories', requireAdminAuth, async (req, res) => {
    const category = {
      ...req.body,
      id: `cat-${Date.now()}`
    };
    await insertRow('categories', category);
    res.status(201).json(category);
  });

  app.put('/api/categories/:id', requireAdminAuth, async (req, res) => {
    const { id } = req.params;
    const updated = await patchRow('categories', id, req.body);
    if (!updated) return res.status(404).json({ error: 'Kategoriya topilmadi.' });
    res.json(updated);
  });

  app.delete('/api/categories/:id', requireAdminAuth, async (req, res) => {
    const { id } = req.params;
    await deleteRow('categories', id);
    res.json({ success: true });
  });

  // HERO BANNERS API
  app.get('/api/banners', async (req, res) => {
    const banners = await getAll('hero_banners', `(data->>'sortOrder')::int NULLS LAST, seq ASC`);
    res.json(banners);
  });

  app.put('/api/banners', requireAdminAuth, async (req, res) => {
    const banners = await replaceAllBanners(req.body);
    res.json(banners);
  });

  // SERVICES API
  app.get('/api/services', async (req, res) => {
    const services = await getAll('services', `(data->>'sortOrder')::int NULLS LAST, seq ASC`);
    res.json(services);
  });

  app.post('/api/services', requireAdminAuth, async (req, res) => {
    const service = { ...req.body, id: `serv-${Date.now()}` };
    await insertRow('services', service);
    res.status(201).json(service);
  });

  app.put('/api/services/:id', requireAdminAuth, async (req, res) => {
    const { id } = req.params;
    const updated = await patchRow('services', id, req.body);
    if (!updated) return res.status(404).json({ error: 'Xizmat topilmadi.' });
    res.json(updated);
  });

  app.delete('/api/services/:id', requireAdminAuth, async (req, res) => {
    const { id } = req.params;
    await deleteRow('services', id);
    res.json({ success: true });
  });

  // PROJECTS API
  app.get('/api/projects', async (req, res) => {
    const projects = await getAll('projects', 'seq DESC');
    res.json(projects);
  });

  app.post('/api/projects', requireAdminAuth, async (req, res) => {
    const project = { ...req.body, id: `proj-${Date.now()}` };
    await insertRow('projects', project);
    res.status(201).json(project);
  });

  app.put('/api/projects/:id', requireAdminAuth, async (req, res) => {
    const { id } = req.params;
    const updated = await patchRow('projects', id, req.body);
    if (!updated) return res.status(404).json({ error: 'Loyiha topilmadi.' });
    res.json(updated);
  });

  app.delete('/api/projects/:id', requireAdminAuth, async (req, res) => {
    const { id } = req.params;
    await deleteRow('projects', id);
    res.json({ success: true });
  });

  // PARTNERS API
  app.get('/api/partners', async (req, res) => {
    const partners = await getAll('partners', `(data->>'sortOrder')::int NULLS LAST, seq ASC`);
    res.json(partners);
  });

  app.post('/api/partners', requireAdminAuth, async (req, res) => {
    const partner = { ...req.body, id: `part-${Date.now()}` };
    await insertRow('partners', partner);
    res.status(201).json(partner);
  });

  app.put('/api/partners/:id', requireAdminAuth, async (req, res) => {
    const { id } = req.params;
    const updated = await patchRow('partners', id, req.body);
    if (!updated) return res.status(404).json({ error: 'Hamkor topilmadi.' });
    res.json(updated);
  });

  app.delete('/api/partners/:id', requireAdminAuth, async (req, res) => {
    const { id } = req.params;
    await deleteRow('partners', id);
    res.json({ success: true });
  });

  // CERTIFICATES API
  app.get('/api/certificates', async (req, res) => {
    const certificates = await getAll('certificates', `(data->>'sortOrder')::int NULLS LAST, seq ASC`);
    res.json(certificates);
  });

  app.post('/api/certificates', requireAdminAuth, async (req, res) => {
    const certificate = { ...req.body, id: req.body.id || `cert-${Date.now()}` };
    await insertRow('certificates', certificate);
    res.status(201).json(certificate);
  });

  app.put('/api/certificates/:id', requireAdminAuth, async (req, res) => {
    const { id } = req.params;
    const updated = await patchRow('certificates', id, req.body);
    if (!updated) return res.status(404).json({ error: 'Sertifikat topilmadi.' });
    res.json(updated);
  });

  app.delete('/api/certificates/:id', requireAdminAuth, async (req, res) => {
    const { id } = req.params;
    await deleteRow('certificates', id);
    res.json({ success: true });
  });

  // SETTINGS API
  // Public settings shape only — telegramBotToken/telegramChatId (and any
  // other secret field an admin may have saved into this same JSONB blob)
  // must NEVER reach this response: this endpoint has no auth and is read
  // by every visitor's browser (site footer/contact) and the Telegram mini
  // app on every load.
  const PUBLIC_SETTINGS_FIELDS = [
    'companyName', 'phone1', 'phone2', 'email', 'addressUz', 'addressRu',
    'telegram', 'instagram', 'facebook', 'youtube', 'mapIframeUrl',
    'workingHoursUz', 'workingHoursRu',
  ] as const;

  function toPublicSettings(settings: Record<string, unknown> | undefined | null) {
    const out: Record<string, unknown> = {};
    for (const key of PUBLIC_SETTINGS_FIELDS) {
      if (settings && settings[key] !== undefined) out[key] = settings[key];
    }
    return out;
  }

  app.get('/api/settings', async (req, res) => {
    const settings = await getSettings<Record<string, unknown>>();
    res.json(toPublicSettings(settings));
  });

  // Full settings, including telegramBotToken/telegramChatId — admin
  // panel only, so it can populate its own settings form.
  app.get('/api/admin/settings', requireAdminAuth, async (req, res) => {
    const settings = await getSettings<Record<string, unknown>>();
    res.json(settings);
  });

  app.put('/api/settings', requireAdminAuth, async (req, res) => {
    const settings = await updateSettings(req.body);
    res.json(settings);
  });

  // NOTIFICATIONS API
  app.get('/api/notifications', requireAdminAuth, async (req, res) => {
    const notifications = await getAll('notifications', 'seq DESC');
    res.json(notifications);
  });

  app.patch('/api/notifications/read-all', requireAdminAuth, async (req, res) => {
    const notifications = await getAll<{ id: string }>('notifications');
    await Promise.all(notifications.map((n) => patchRow('notifications', n.id, { isRead: true })));
    res.json({ success: true });
  });

  // ADMIN ANALYTICS — aggregates page_views (see /api/track above) for the
  // admin panel's "Статистика" page. Admin-only: raw page_views rows carry
  // no PII, but the aggregate traffic picture is still business-sensitive.
  // All figures for the requested period are computed in one batch of
  // parallel queries rather than one request per metric, matching the
  // round-trip-minimizing approach already used by doInit() above.
  app.get('/api/admin/analytics', requireAdminAuth, async (req, res) => {
    const RANGE_DAYS: Record<string, number> = { '7d': 7, '30d': 30, '90d': 90 };
    const rangeParam = RANGE_DAYS[String(req.query.range)] ? String(req.query.range) : '7d';
    const days = RANGE_DAYS[rangeParam];

    const now = new Date();
    const since = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
    const prevSince = new Date(since.getTime() - days * 24 * 60 * 60 * 1000);
    const sinceIso = since.toISOString();

    try {
      const sql = getSql();
      const [
        summaryRows,
        prevSummaryRows,
        bounceRows,
        visitorTypeRows,
        timeseriesRows,
        topPagesRows,
        deviceRows,
        durationRows,
        referrerRows,
      ] = (await Promise.all([
        sql.query(
          `SELECT COUNT(DISTINCT visitor_id) AS unique_visitors,
                  COUNT(DISTINCT session_id) AS sessions,
                  COUNT(*) AS page_views,
                  AVG(duration_seconds) FILTER (WHERE duration_seconds IS NOT NULL) AS avg_duration
           FROM page_views WHERE created_at >= $1`,
          [sinceIso]
        ),
        sql.query(
          `SELECT COUNT(DISTINCT visitor_id) AS unique_visitors, COUNT(*) AS page_views
           FROM page_views WHERE created_at >= $1 AND created_at < $2`,
          [prevSince.toISOString(), sinceIso]
        ),
        sql.query(
          `WITH session_counts AS (
             SELECT session_id, COUNT(*) AS views FROM page_views
             WHERE created_at >= $1 GROUP BY session_id
           )
           SELECT COUNT(*) FILTER (WHERE views = 1) AS single_view_sessions, COUNT(*) AS total_sessions
           FROM session_counts`,
          [sinceIso]
        ),
        sql.query(
          `WITH period_visitors AS (
             SELECT DISTINCT visitor_id FROM page_views WHERE created_at >= $1
           ),
           first_seen AS (
             SELECT visitor_id, MIN(created_at) AS first_seen_at FROM page_views GROUP BY visitor_id
           )
           SELECT
             COUNT(*) FILTER (WHERE fs.first_seen_at >= $1) AS new_visitors,
             COUNT(*) FILTER (WHERE fs.first_seen_at < $1) AS returning_visitors
           FROM period_visitors pv JOIN first_seen fs ON fs.visitor_id = pv.visitor_id`,
          [sinceIso]
        ),
        sql.query(
          `SELECT date_trunc('day', created_at) AS day,
                  COUNT(DISTINCT visitor_id) AS visitors,
                  COUNT(*) AS page_views
           FROM page_views WHERE created_at >= $1
           GROUP BY day ORDER BY day ASC`,
          [sinceIso]
        ),
        sql.query(
          `SELECT path, COUNT(*) AS views, COUNT(DISTINCT visitor_id) AS unique_visitors,
                  AVG(duration_seconds) FILTER (WHERE duration_seconds IS NOT NULL) AS avg_duration
           FROM page_views WHERE created_at >= $1
           GROUP BY path ORDER BY views DESC LIMIT 10`,
          [sinceIso]
        ),
        sql.query(
          `SELECT COALESCE(device_type, 'desktop') AS device_type, COUNT(*) AS count
           FROM page_views WHERE created_at >= $1
           GROUP BY device_type ORDER BY count DESC`,
          [sinceIso]
        ),
        sql.query(
          `SELECT
             CASE
               WHEN duration_seconds < 10 THEN '0-10s'
               WHEN duration_seconds < 30 THEN '10-30s'
               WHEN duration_seconds < 60 THEN '30-60s'
               WHEN duration_seconds < 180 THEN '1-3m'
               WHEN duration_seconds < 600 THEN '3-10m'
               ELSE '10m+'
             END AS bucket,
             COUNT(*) AS count
           FROM page_views WHERE created_at >= $1 AND duration_seconds IS NOT NULL
           GROUP BY bucket`,
          [sinceIso]
        ),
        sql.query(
          `SELECT
             CASE WHEN referrer IS NULL OR referrer = '' THEN 'To‘g‘ridan-to‘g‘ri'
                  ELSE regexp_replace(referrer, '^https?://([^/]+).*$', '\\1')
             END AS source,
             COUNT(DISTINCT session_id) AS sessions
           FROM page_views WHERE created_at >= $1
           GROUP BY source ORDER BY sessions DESC LIMIT 8`,
          [sinceIso]
        ),
      ])) as any[][];

      // Fill in zero-visit days so the timeseries chart has one point per
      // calendar day in range, not just the days that happened to have traffic.
      const dayMap = new Map<string, { visitors: number; pageViews: number }>();
      for (const row of timeseriesRows) {
        const key = new Date(row.day).toISOString().slice(0, 10);
        dayMap.set(key, { visitors: Number(row.visitors), pageViews: Number(row.page_views) });
      }
      const timeseries: { date: string; visitors: number; pageViews: number }[] = [];
      for (let i = days - 1; i >= 0; i--) {
        const key = new Date(now.getTime() - i * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
        timeseries.push({ date: key, ...(dayMap.get(key) || { visitors: 0, pageViews: 0 }) });
      }

      const summary = (summaryRows[0] || {}) as any;
      const prevSummary = (prevSummaryRows[0] || {}) as any;
      const bounce = (bounceRows[0] || {}) as any;
      const visitorTypes = (visitorTypeRows[0] || {}) as any;

      const pctDelta = (curr: number, prev: number): number | null => {
        if (!prev) return null;
        return Math.round(((curr - prev) / prev) * 1000) / 10;
      };

      const uniqueVisitors = Number(summary.unique_visitors || 0);
      const pageViews = Number(summary.page_views || 0);
      const totalSessions = Number(bounce.total_sessions || 0);

      const DURATION_BUCKET_ORDER = ['0-10s', '10-30s', '30-60s', '1-3m', '3-10m', '10m+'];
      const durationBucketMap = new Map(durationRows.map((r: any) => [r.bucket, Number(r.count)]));

      res.json({
        range: rangeParam,
        since: sinceIso,
        summary: {
          uniqueVisitors,
          uniqueVisitorsDeltaPct: pctDelta(uniqueVisitors, Number(prevSummary.unique_visitors || 0)),
          sessions: Number(summary.sessions || 0),
          pageViews,
          pageViewsDeltaPct: pctDelta(pageViews, Number(prevSummary.page_views || 0)),
          avgDurationSeconds: summary.avg_duration ? Math.round(Number(summary.avg_duration)) : null,
          bounceRatePct: totalSessions > 0 ? Math.round((Number(bounce.single_view_sessions) / totalSessions) * 1000) / 10 : null,
          newVisitors: Number(visitorTypes.new_visitors || 0),
          returningVisitors: Number(visitorTypes.returning_visitors || 0),
        },
        timeseries,
        topPages: topPagesRows.map((r: any) => ({
          path: r.path,
          views: Number(r.views),
          uniqueVisitors: Number(r.unique_visitors),
          avgDurationSeconds: r.avg_duration ? Math.round(Number(r.avg_duration)) : null,
        })),
        devices: deviceRows.map((r: any) => ({ deviceType: r.device_type, count: Number(r.count) })),
        durationBuckets: DURATION_BUCKET_ORDER.map((b) => ({ bucket: b, count: durationBucketMap.get(b) || 0 })),
        referrers: referrerRows.map((r: any) => ({ source: r.source, sessions: Number(r.sessions) })),
      });
    } catch (err: any) {
      console.error('[Analytics Error]', err);
      res.status(500).json({ error: 'Statistikani olishda xatolik yuz berdi.', detail: String(err?.message || err) });
    }
  });

  // TELEGRAM MINI APP — bot menu button + /start webhook
  // Reuses the existing TELEGRAM_BOT_TOKEN (already configured above for
  // lead notifications) to turn the existing bot into a launcher for the
  // Mini App served at /bot. No new bot or token is needed.
  async function getTelegramToken(): Promise<string | undefined> {
    try {
      const settings = await getSettings();
      return (settings?.telegramBotToken as string) || process.env.TELEGRAM_BOT_TOKEN;
    } catch {
      return process.env.TELEGRAM_BOT_TOKEN;
    }
  }

  // Telegram's webhook endpoint (below) has to stay publicly reachable --
  // Telegram itself calls it, with no x-admin-key -- so unlike every other
  // mutating route it can't go behind requireAdminAuth. Previously it had
  // NO verification at all that a request actually came from Telegram,
  // which meant anyone who found the URL could POST a forged '/getid'
  // group message and silently redirect every future customer lead
  // notification to their own Telegram chat (see the /getid handler
  // below). Telegram's fix for exactly this is a secret_token registered
  // with setWebhook and echoed back on every real call as the
  // X-Telegram-Bot-Api-Secret-Token header; this derives that token from
  // the bot token itself (already a secret only this server knows) so no
  // extra env var is needed.
  function getWebhookSecret(token: string): string {
    return crypto.createHash('sha256').update(`${token}:webhook-secret`).digest('hex');
  }

  // Read-only diagnostic: asks Telegram directly what it has on file for
  // this bot's webhook (registered URL, last delivery error, pending
  // update count). Token never leaves the server -- the admin panel only
  // ever sees this JSON back.
  app.get('/api/admin/telegram/webhook-info', requireAdminAuth, async (req, res) => {
    const token = await getTelegramToken();
    if (!token) {
      return res.status(400).json({ error: 'TELEGRAM_BOT_TOKEN sozlanmagan (Sayt Sozlamalari yoki env).' });
    }
    try {
      const r = await fetch(`https://api.telegram.org/bot${token}/getWebhookInfo`);
      const data = await r.json();
      res.json(data);
    } catch (err: any) {
      console.error('[Telegram Webhook Info Error]', err);
      res.status(500).json({ error: String(err?.message || err) });
    }
  });

  // One-time (idempotent) setup call: points the bot's menu button and
  // webhook at this deployment. Safe to call again after a domain change.
  app.post('/api/admin/telegram/setup-miniapp', requireAdminAuth, async (req, res) => {
    const token = await getTelegramToken();
    if (!token) {
      return res.status(400).json({ error: 'TELEGRAM_BOT_TOKEN sozlanmagan (Sayt Sozlamalari yoki env).' });
    }

    const origin = `https://${req.headers.host}`;
    const miniAppUrl = `${origin}/bot?v=${BUILD_VERSION}`;
    const webhookUrl = `${origin}/api/telegram/webhook`;

    try {
      const [menuRes, webhookRes, commandsRes] = await Promise.all([
        fetch(`https://api.telegram.org/bot${token}/setChatMenuButton`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            menu_button: { type: 'web_app', text: '🛒 Katalog', web_app: { url: miniAppUrl } },
          }),
        }).then((r) => r.json()),
        fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            url: webhookUrl,
            drop_pending_updates: false,
            secret_token: getWebhookSecret(token),
          }),
        }).then((r) => r.json()),
        fetch(`https://api.telegram.org/bot${token}/setMyCommands`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ commands: [{ command: 'start', description: 'Katalogni ochish' }] }),
        }).then((r) => r.json()),
      ]);

      res.json({ miniAppUrl, webhookUrl, menuRes, webhookRes, commandsRes });
    } catch (err: any) {
      console.error('[Telegram Mini App Setup Error]', err);
      res.status(500).json({ error: String(err?.message || err) });
    }
  });

  // One-time (idempotent) setup call: sets the bot's public profile text
  // (the "what can this bot do?" description + the short about text shown
  // when the bot is shared/forwarded). Bot profile PHOTO has no Bot API
  // equivalent — Telegram only allows that via BotFather's /setuserpic,
  // uploaded manually.
  app.post('/api/admin/telegram/set-profile', requireAdminAuth, async (req, res) => {
    const token = await getTelegramToken();
    if (!token) {
      return res.status(400).json({ error: 'TELEGRAM_BOT_TOKEN sozlanmagan (Sayt Sozlamalari yoki env).' });
    }

    const description =
      (req.body?.description as string) ||
      "SANSO - quyosh energiyasi bilan ishlaydigan suv isitgichlari ishlab chiqaruvchi. Katalog, narxlar va buyurtma shu bot orqali.";
    const shortDescription =
      (req.body?.shortDescription as string) ||
      "SANSO rasmiy boti. Quyosh suv isitgichlari katalogi, narxlar va buyurtma.";

    try {
      const [descRes, shortDescRes] = await Promise.all([
        fetch(`https://api.telegram.org/bot${token}/setMyDescription`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ description }),
        }).then((r) => r.json()),
        fetch(`https://api.telegram.org/bot${token}/setMyShortDescription`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ short_description: shortDescription }),
        }).then((r) => r.json()),
      ]);

      res.json({ description, shortDescription, descRes, shortDescRes });
    } catch (err: any) {
      console.error('[Telegram Profile Setup Error]', err);
      res.status(500).json({ error: String(err?.message || err) });
    }
  });

  app.post('/api/telegram/webhook', async (req, res) => {
    const token = await getTelegramToken();
    if (!token) return res.status(503).json({ ok: false });

    // Reject anything that isn't really from Telegram (see
    // getWebhookSecret above) before acking or acting on it.
    const provided = req.header('x-telegram-bot-api-secret-token') || '';
    if (!timingSafeEqualStr(provided, getWebhookSecret(token))) {
      return res.status(401).json({ ok: false });
    }

    // Ack only AFTER the work below finishes: on Vercel the function is
    // frozen as soon as the response is sent, so replying first silently
    // dropped the /start and /getid reply messages. Errors are caught and
    // still answered 2xx so Telegram doesn't retry.
    try {
      const message = req.body?.message;
      if (!message?.chat?.id) return res.json({ ok: true });

      const chatId = message.chat.id;
      const text: string = message.text || '';

      if (text.startsWith('/start')) {
        const origin = `https://${req.headers.host}`;
        await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            text: "SANSO SOLAR botiga xush kelibsiz! ☀️\n\nQuyosh suv isitgichlari katalogini ko'rish, mahsulot tanlash va buyurtma berish uchun pastdagi tugmani bosing.",
            reply_markup: {
              inline_keyboard: [[
                { text: '🛍️ Katalogni ochish', web_app: { url: `${origin}/bot?v=${BUILD_VERSION}` } },
              ]],
            },
          }),
        });
      }

      // /getid -- group-only admin utility. Typed inside a group the bot
      // is a member of, it registers THAT group as the lead-notification
      // target (replacing whatever telegramChatId held before) and
      // confirms it right there in the chat. Exists because this group's
      // numeric chat id couldn't otherwise be recovered: it isn't a
      // supergroup (no message permalinks to read it from), and a
      // diagnostic bot couldn't be added to the group to look it up.
      if (text.trim() === '/getid' && (message.chat.type === 'group' || message.chat.type === 'supergroup')) {
        await updateSettings({ telegramChatId: String(chatId) });
        await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            text: `✅ Ushbu guruh endi SANSO SOLAR buyurtma bildirishnomalarini qabul qiladi.\n\nGuruh ID: <code>${chatId}</code>`,
            parse_mode: 'HTML',
          }),
        });
      }
    } catch (err) {
      console.error('[Telegram Webhook Error]', err);
    }
    res.json({ ok: true });
  });

  // Vite Middleware or Static Production Serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  if (process.env.VERCEL !== '1') {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`[SANSO SOLAR Server] Server listening on http://0.0.0.0:${PORT}`);
    });
  }
}

startServer();

export default app;
