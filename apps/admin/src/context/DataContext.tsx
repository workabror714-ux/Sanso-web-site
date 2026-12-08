import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Category, Product, SiteSettings, Lead, AdminNotification, LeadStatus
} from '@sanso/shared/types';
import {
  initialCategories, initialProducts, initialSiteSettings, initialLeads
} from '@sanso/shared/data/initialData';

// Every mutating admin API call (and the two reads below that expose
// customer/business data — leads and notifications) must carry the admin
// key so server.ts's requireAdminAuth middleware accepts it. The key is
// whatever was entered as the password on the admin login screen (see
// AuthContext.tsx) — the server checks it against the ADMIN_API_KEY
// environment variable. Public, read-only endpoints (categories,
// products,
// settings) are intentionally left as plain fetch() below since the
// public site and the Telegram mini app also need to read them without
// any admin session.
function adminFetch(url: string, options: RequestInit = {}) {
  const key = localStorage.getItem('sanso_admin_key') || '';
  return fetch(url, {
    ...options,
    headers: {
      ...(options.headers || {}),
      'x-admin-key': key,
    },
  });
}

interface DataContextType {
  categories: Category[];
  products: Product[];
  settings: SiteSettings;
  leads: Lead[];
  notifications: AdminNotification[];
  isLoading: boolean;

  createLead: (leadData: Partial<Lead>) => Promise<{ success: boolean; lead?: Lead; error?: string }>;
  updateLeadStatus: (id: string, status: LeadStatus, adminNotes?: string) => Promise<void>;
  markLeadRead: (id: string) => Promise<void>;
  deleteLead: (id: string) => Promise<void>;

  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateProduct: (id: string, product: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;

  addCategory: (category: Omit<Category, 'id'>) => Promise<void>;
  updateCategory: (id: string, category: Partial<Category>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;

  updateSettings: (settings: Partial<SiteSettings>) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [settings, setSettings] = useState<SiteSettings>(initialSiteSettings);
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchAllData = async () => {
    try {
      setIsLoading(true);
      // Without a saved admin key (login screen) these always answer 401, so
      // don't send them at all.
      const hasKey = !!localStorage.getItem('sanso_admin_key');
      const authed = (url: string) => hasKey ? adminFetch(url).then(r => r.ok ? r.json() : null) : Promise.resolve(null);
      const [
        resCats, resProds, resSetts, resLeads, resNotifs
      ] = await Promise.all([
        fetch('/api/categories').then(r => r.ok ? r.json() : null),
        fetch('/api/products').then(r => r.ok ? r.json() : null),
        // Full settings (incl. Telegram token/chat id) — admin-only, auth'd.
        authed('/api/admin/settings'),
        // Leads and notifications carry customer contact details —
        // admin-only, auth'd.
        authed('/api/leads'),
        authed('/api/notifications'),
      ]);

      if (resCats) setCategories(resCats);
      if (resProds) setProducts(resProds);
      if (resSetts) setSettings(resSetts);
      if (resLeads) setLeads(resLeads);
      if (resNotifs) setNotifications(resNotifs);
    } catch (err) {
      console.warn('API fetch error, using initial data', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const createLead = async (leadData: Partial<Lead>) => {
    try {
      // Public endpoint — no admin key needed, this is also how the
      // public site itself submits leads.
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(leadData)
      });
      const data = await res.json();
      if (data.success && data.lead) {
        setLeads(prev => [data.lead, ...prev]);
        return { success: true, lead: data.lead };
      }
      return { success: false, error: data.error || 'Произошла ошибка' };
    } catch (err: any) {
      const fallbackLead: Lead = {
        id: `lead-${Date.now()}`,
        type: leadData.type || 'consultation',
        fullName: leadData.fullName || 'Mijoz',
        phone: leadData.phone || '',
        productId: leadData.productId,
        productName: leadData.productName,
        category: leadData.category,
        quantity: leadData.quantity || 1,
        comment: leadData.comment || '',
        source: leadData.source || '/',
        status: 'NEW',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isRead: false
      };
      setLeads(prev => [fallbackLead, ...prev]);
      return { success: true, lead: fallbackLead };
    }
  };

  const updateLeadStatus = async (id: string, status: LeadStatus, adminNotes?: string) => {
    setLeads(prev => prev.map(l => l.id === id ? { ...l, status, adminNotes: adminNotes !== undefined ? adminNotes : l.adminNotes, updatedAt: new Date().toISOString() } : l));
    try {
      await adminFetch(`/api/leads/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, adminNotes })
      });
    } catch (e) {}
  };

  const markLeadRead = async (id: string) => {
    setLeads(prev => prev.map(l => l.id === id ? { ...l, isRead: true } : l));
    try {
      await adminFetch(`/api/leads/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isRead: true })
      });
    } catch (e) {}
  };

  const deleteLead = async (id: string) => {
    setLeads(prev => prev.filter(l => l.id !== id));
    try {
      await adminFetch(`/api/leads/${id}`, { method: 'DELETE' });
    } catch (e) {}
  };

  const addProduct = async (prodData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const res = await adminFetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(prodData)
      });
      const newProd = await res.json();
      setProducts(prev => [newProd, ...prev]);
    } catch (e) {
      const fallbackProd: Product = {
        ...prodData,
        id: `prod-${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      setProducts(prev => [fallbackProd, ...prev]);
    }
  };

  const updateProduct = async (id: string, prodData: Partial<Product>) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, ...prodData, updatedAt: new Date().toISOString() } : p));
    try {
      await adminFetch(`/api/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(prodData)
      });
    } catch (e) {}
  };

  const deleteProduct = async (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    try {
      await adminFetch(`/api/products/${id}`, { method: 'DELETE' });
    } catch (e) {}
  };

  const addCategory = async (catData: Omit<Category, 'id'>) => {
    try {
      const res = await adminFetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(catData)
      });
      const newCat = await res.json();
      setCategories(prev => [...prev, newCat]);
    } catch (e) {
      setCategories(prev => [...prev, { ...catData, id: `cat-${Date.now()}` }]);
    }
  };

  const updateCategory = async (id: string, catData: Partial<Category>) => {
    setCategories(prev => prev.map(c => c.id === id ? { ...c, ...catData } : c));
    try {
      await adminFetch(`/api/categories/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(catData)
      });
    } catch (e) {}
  };

  const deleteCategory = async (id: string) => {
    setCategories(prev => prev.filter(c => c.id !== id));
    try {
      await adminFetch(`/api/categories/${id}`, { method: 'DELETE' });
    } catch (e) {}
  };

  const updateSettings = async (newSettings: Partial<SiteSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
    try {
      await adminFetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSettings)
      });
    } catch (e) {}
  };

  const markAllNotificationsRead = async () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    try {
      await adminFetch('/api/notifications/read-all', { method: 'PATCH' });
    } catch (e) {}
  };

  return (
    <DataContext.Provider value={{
      categories, products, settings, leads, notifications, isLoading,
      createLead, updateLeadStatus, markLeadRead, deleteLead,
      addProduct, updateProduct, deleteProduct,
      addCategory, updateCategory, deleteCategory,
      updateSettings, markAllNotificationsRead
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
