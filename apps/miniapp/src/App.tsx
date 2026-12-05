import React, { useEffect, useState } from 'react';
import { Product } from '@sanso/shared/types';
import { TelegramProvider, useTelegram } from './context/TelegramContext';
import { CartProvider } from './context/CartContext';
import { MiniDataProvider } from './context/MiniDataContext';
import { LanguageProvider } from './context/LanguageContext';
import { BottomNav, TabKey } from './components/BottomNav';
import { CatalogPage } from './pages/CatalogPage';
import { ProductPage } from './pages/ProductPage';
import { CartPage } from './pages/CartPage';
import { ContactPage } from './pages/ContactPage';
import { ProfilePage } from './pages/ProfilePage';

const MiniAppShell: React.FC = () => {
  const [tab, setTab] = useState<TabKey>('catalog');
  const [openProduct, setOpenProduct] = useState<Product | null>(null);
  const { webApp } = useTelegram();

  // Telegram's native BackButton closes the product detail view when open,
  // mirroring how a normal browser back-button/swipe would behave.
  useEffect(() => {
    if (!webApp?.BackButton) return;

    const handleBack = () => setOpenProduct(null);

    if (openProduct) {
      webApp.BackButton.show();
      webApp.BackButton.onClick(handleBack);
    } else {
      webApp.BackButton.hide();
    }

    return () => {
      webApp.BackButton.offClick?.(handleBack);
    };
  }, [openProduct, webApp]);

  const goToTab = (nextTab: TabKey) => {
    setOpenProduct(null);
    setTab(nextTab);
  };

  return (
    <div className="min-h-screen bg-[#0E100D] text-white antialiased" style={{ colorScheme: 'dark' }}>
      {openProduct ? (
        <ProductPage
          product={openProduct}
          onBack={() => setOpenProduct(null)}
          onGoToCart={() => goToTab('cart')}
        />
      ) : (
        <>
          {tab === 'catalog' && <CatalogPage onOpenProduct={setOpenProduct} />}
          {tab === 'cart' && <CartPage onBrowse={() => goToTab('catalog')} />}
          {tab === 'contact' && <ContactPage />}
          {tab === 'profile' && <ProfilePage />}
          <BottomNav active={tab} onChange={goToTab} />
        </>
      )}
    </div>
  );
};

const MiniApp: React.FC = () => {
  // Dark canvas behind the app so iOS/Android overscroll never flashes the site's light background.
  useEffect(() => {
    const prev = document.body.style.background;
    document.body.style.background = '#0E100D';
    return () => { document.body.style.background = prev; };
  }, []);

  return (
    <TelegramProvider>
      <LanguageProvider>
        <MiniDataProvider>
          <CartProvider>
            <MiniAppShell />
          </CartProvider>
        </MiniDataProvider>
      </LanguageProvider>
    </TelegramProvider>
  );
};

export default MiniApp;
