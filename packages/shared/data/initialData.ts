import { Category, Product, HeroBanner, Service, Project, Partner, Certificate, SiteSettings, Lead } from '../types';

// Saytda hech qanday statik (kodga yozilgan) kontent yo'q: barcha mahsulot,
// kategoriya, banner, xizmat, loyiha, hamkor, sertifikat va sozlamalar faqat
// admin panel orqali kiritiladi va /api orqali DB'dan keladi. Bu yerdagi
// qiymatlar faqat ma'lumot yuklanguncha bo'lgan bo'sh boshlang'ich holat.

export const initialCategories: Category[] = [];
export const initialProducts: Product[] = [];
export const initialHeroBanners: HeroBanner[] = [];
export const initialServices: Service[] = [];
export const initialProjects: Project[] = [];
export const initialPartners: Partner[] = [];
export const initialCertificates: Certificate[] = [];

export const initialSiteSettings: SiteSettings = {
  companyName: '',
  phone1: '',
  phone2: '',
  email: '',
  addressUz: '',
  addressRu: '',
  telegram: '',
  instagram: '',
  facebook: '',
  youtube: '',
  mapIframeUrl: '',
  workingHoursUz: '',
  workingHoursRu: '',
};

export const initialSettings = initialSiteSettings;

export const initialLeads: Lead[] = [];
