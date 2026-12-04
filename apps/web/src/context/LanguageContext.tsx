import React, { createContext, useContext, useState } from 'react';
import { Language } from '@sanso/shared/types';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  getLoc: <T extends Record<string, any>>(obj: T | undefined | null, fieldPrefix: string) => string;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  uz: {
    home: 'Bosh sahifa',
    catalog: 'Katalog',
    about: 'Biz haqimizda',
    services: 'Xizmatlar',
    projects: 'Loyihalar',
    contact: 'Bog‘lanish',
    admin: 'Boshqaruv',
    consultation: 'Konsultatsiya olish',
    callUs: 'Bizga qo‘ng‘iroq qiling',
    viewProducts: 'Mahsulotlarni ko‘rish',
    freeConsultation: 'Bepul konsultatsiya',
    featuredProducts: 'Mashhur mahsulotlar',
    allCategories: 'Barcha kategoriyalar',
    categories: 'Kategoriyalar',
    details: 'Batafsil',
    buyNow: 'Sotib olish / So‘rov yuborish',
    requestQuote: 'Narxni aniqlash',
    inStock: 'Mavjud',
    onOrder: 'Buyurtma berish mumkin',
    outOfStock: 'Tugagan',
    specifications: 'Texnik xususiyatlari',
    features: 'Afzalliklari va imkoniyatlari',
    warranty: 'Kafolat va xizmat muddati',
    relatedProducts: 'O‘xshash mahsulotlar',
    sendRequest: 'So‘rov yuborish',
    fullName: 'Ism va familiya',
    phoneNumber: 'Telefon raqamingiz',
    quantity: 'Miqdori',
    comment: 'Izoh yoki qo‘shimcha savollar',
    close: 'Yopish',
    successTitle: 'Rahmat! So‘rovingiz qabul qilindi',
    successMsg: 'Tez orada mutaxassisimiz siz bilan bog‘lanadi.',
    whySanso: 'Nega aynan SANSO SOLAR?',
    process: 'Qanday ishlaymiz?',
    partners: 'Bizning ishonchli hamkorlarimiz',
    contactHeading: 'Quyosh energiyasiga o‘tishga tayyormisiz?',
    contactSubheading: 'So‘rov qoldiring va 15 daqiqa ichida mutaxassisimiz sizga mos tizimni hisoblab beradi.',
    callMe: 'Menga qo‘ng‘iroq qiling',
    address: 'Manzil',
    workingHours: 'Ish vaqti',
    copyright: 'Barcha huquqlar himoyalangan.',
    catalogKicker: 'SANSO KATALOG',
    featuredKicker: 'SANSO MAHSULOTLARI',
    projectsKicker: 'AMALGA OSHIRILGAN LOYIHALAR',
    servicesKicker: 'INJENERLIK VA SERVIS',
    whySansoKicker: 'SANSO AFZALLIKLARI',
    processKicker: 'JARAYON',
    contactKicker: 'BOG‘LANISH',
    portfolioKicker: 'BIZNING PORTFOLIOMIZ',
    partnersKicker: 'HAMKORLAR',
    heroKicker: 'SANSO • O‘ZBEKISTON',
    aboutKicker: 'SANSO HAQIDA'
  },
  ru: {
    home: 'Главная',
    catalog: 'Каталог',
    about: 'О компании',
    services: 'Услуги',
    projects: 'Проекты',
    contact: 'Контакты',
    admin: 'Панель управления',
    consultation: 'Получить консультацию',
    callUs: 'Позвонить нам',
    viewProducts: 'Смотреть каталог',
    freeConsultation: 'Бесплатная консультация',
    featuredProducts: 'Популярные товары',
    allCategories: 'Все категории',
    categories: 'Категории',
    details: 'Подробнее',
    buyNow: 'Купить / Оставить заявку',
    requestQuote: 'Узнать цену',
    inStock: 'В наличии',
    onOrder: 'Под заказ',
    outOfStock: 'Нет в наличии',
    specifications: 'Технические характеристики',
    features: 'Преимущества и особенности',
    warranty: 'Гарантия и срок службы',
    relatedProducts: 'Похожие товары',
    sendRequest: 'Отправить заявку',
    fullName: 'Имя и фамилия',
    phoneNumber: 'Номер телефона',
    quantity: 'Количество',
    comment: 'Комментарий или вопросы',
    close: 'Закрыть',
    successTitle: 'Спасибо! Ваша заявка принята',
    successMsg: 'Наш специалист свяжется с вами в ближайшее время.',
    whySanso: 'Почему выбирают SANSO SOLAR?',
    process: 'Как мы работаем?',
    partners: 'Наши партнеры',
    contactHeading: 'Готовы перейти на солнечную энергию?',
    contactSubheading: 'Оставьте заявку и наш специалист рассчитает оптимальную систему за 15 минут.',
    callMe: 'Перезвоните мне',
    address: 'Адрес',
    workingHours: 'Режим работы',
    copyright: 'Все права защищены.',
    catalogKicker: 'КАТАЛОГ SANSO',
    featuredKicker: 'ПРОДУКЦИЯ SANSO',
    projectsKicker: 'РЕАЛИЗОВАННЫЕ ПРОЕКТЫ',
    servicesKicker: 'ИНЖЕНЕРИЯ И СЕРВИС',
    whySansoKicker: 'ПРЕИМУЩЕСТВА SANSO',
    processKicker: 'ПРОЦЕСС',
    contactKicker: 'КОНТАКТЫ',
    portfolioKicker: 'НАШЕ ПОРТФОЛИО',
    partnersKicker: 'ПАРТНЕРЫ',
    heroKicker: 'SANSO • УЗБЕКИСТАН',
    aboutKicker: 'О SANSO'
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('sanso_lang');
    return (saved === 'ru' ? 'ru' : 'uz') as Language;
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('sanso_lang', lang);
  };

  const getLoc = <T extends Record<string, any>>(obj: T | undefined | null, fieldPrefix: string): string => {
    if (!obj) return '';
    const suffix = language === 'ru' ? 'Ru' : 'Uz';
    const altSuffix = language === 'ru' ? 'Uz' : 'Ru';

    const key = `${fieldPrefix}${suffix}`;
    if (obj[key] !== undefined && obj[key] !== null && String(obj[key]).trim() !== '') {
      return String(obj[key]);
    }
    const altKey = `${fieldPrefix}${altSuffix}`;
    if (obj[altKey] !== undefined && obj[altKey] !== null && String(obj[altKey]).trim() !== '') {
      return String(obj[altKey]);
    }

    const aliases: Record<string, string[]> = {
      name: ['title', 'name'],
      title: ['title', 'name'],
      shortDescription: ['shortDesc', 'shortDescription', 'desc', 'fullDesc'],
      shortDesc: ['shortDesc', 'shortDescription', 'desc', 'fullDesc'],
      description: ['fullDesc', 'desc', 'shortDesc', 'shortDescription'],
      fullDesc: ['fullDesc', 'desc', 'shortDesc', 'shortDescription'],
      location: ['location', 'address']
    };

    const alternativePrefixes = aliases[fieldPrefix] || [];
    for (const altPrefix of alternativePrefixes) {
      if (altPrefix === fieldPrefix) continue;
      const k1 = `${altPrefix}${suffix}`;
      if (obj[k1] !== undefined && obj[k1] !== null && String(obj[k1]).trim() !== '') {
        return String(obj[k1]);
      }
      const k2 = `${altPrefix}${altSuffix}`;
      if (obj[k2] !== undefined && obj[k2] !== null && String(obj[k2]).trim() !== '') {
        return String(obj[k2]);
      }
    }

    return '';
  };

  const t = (key: string): string => {
    return translations[language]?.[key] || translations.uz?.[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, getLoc, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
