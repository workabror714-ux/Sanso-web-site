import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Phone, User, CheckCircle2 } from 'lucide-react';
import { PhoneInput } from './PhoneInput';
import { useLanguage } from '../context/LanguageContext';
import { useData } from '../context/DataContext';
import { ArrowButton, RevealWords, SunMark } from './ui';
import { telHref } from '@sanso/shared/utils/links';

export const ContactSection: React.FC = () => {
  const { language, t, getLoc } = useLanguage();
  const { createLead, settings, banners } = useData();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');

  const bg = (banners.find((b) => b.active) || banners[0])?.bgImageUrl;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!fullName.trim() || phone.length !== 9) {
      setError(language === 'ru' ? 'Заполните имя и номер телефона (9 цифр)' : 'Ism va telefon raqamingizni to‘liq kiriting (9 ta raqam)');
      return;
    }
    setIsSubmitting(true);
    const res = await createLead({ type: 'consultation', fullName, phone: `+998${phone}`, source: window.location.pathname + '#consultation-form' });
    setIsSubmitting(false);
    if (res.success) {
      setIsSuccess(true);
      setFullName('');
      setPhone('');
      setTimeout(() => setIsSuccess(false), 5000);
    } else {
      setError(res.error || 'Xatolik yuz berdi');
    }
  };

  return (
    <section id="contact-home" className="scroll-mt-28 bg-[var(--paper)] px-2 pb-2 sm:px-3 sm:pb-3">
      <div className="relative overflow-hidden rounded-[36px] bg-[var(--ink)] text-white">
        {bg && <img src={bg} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />}
        <div className="absolute inset-0 bg-[linear-gradient(110deg,rgba(8,19,37,.96)_20%,rgba(8,19,37,.6)_100%)]" />
        <SunMark className="pointer-events-none absolute -bottom-40 -right-40 h-[520px] w-[520px] text-[var(--lime)]/[0.08] animate-spin-slow" />

        <div className="sanso-container relative grid gap-12 py-20 sm:py-28 lg:grid-cols-[1.1fr_.9fr] lg:items-center">
          <div>
            <div className="kicker-dark">{t('consultation')}</div>
            <h2 className="display mt-6 text-[2.5rem] sm:text-6xl lg:text-[4.6rem]">
              <RevealWords text={language === 'ru' ? 'Переходите на энергию солнца' : 'Quyosh energiyasiga o‘ting'} />
            </h2>
            <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-white/65">
              {language === 'ru'
                ? 'Оставьте имя и номер — специалист подберёт систему под ваш объём и тип водоснабжения.'
                : 'Ism va raqamingizni qoldiring — mutaxassis hajm va suv tizimingizga mos tizimni tanlab beradi.'}
            </p>

            {settings.phone1 && (
              <a href={telHref(settings.phone1)} className="group mt-10 inline-flex items-center gap-4">
                <span className="animate-pulse-ring grid h-14 w-14 place-items-center rounded-full bg-[var(--lime)] text-[var(--ink)]">
                  <Phone className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-xs text-white/50">{t('callUs')}</span>
                  <span className="font-mono-num text-2xl font-medium tracking-[-0.02em] transition-colors group-hover:text-[var(--lime)] sm:text-3xl">{settings.phone1}</span>
                </span>
              </a>
            )}
            {getLoc(settings, 'workingHours') && (
              <p className="mt-4 text-xs text-white/45">{getLoc(settings, 'workingHours')}</p>
            )}
          </div>

          <div className="glass rounded-[28px] p-6 sm:p-8">
            <AnimatePresence mode="wait">
              {isSuccess ? (
                <motion.div
                  key="ok"
                  initial={{ opacity: 0, scale: .95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-3 py-10 text-center"
                >
                  <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[var(--lime)] text-[var(--ink)]"><CheckCircle2 className="h-8 w-8" /></span>
                  <h4 className="text-xl font-medium">{t('successTitle')}</h4>
                  <p className="text-sm text-white/60">{t('successMsg')}</p>
                </motion.div>
              ) : (
                <motion.form key="form" onSubmit={handleSubmit} className="space-y-4" id="consultation-form" exit={{ opacity: 0 }}>
                  <p className="text-lg font-medium tracking-[-0.01em]">{language === 'ru' ? 'Бесплатная консультация' : 'Bepul konsultatsiya'}</p>
                  {error && <div className="rounded-2xl border border-[var(--danger)]/40 bg-[var(--danger)]/15 p-3 text-xs text-[#F3B7A8]">{error}</div>}
                  <div>
                    <label className="field-label !text-white/55">{t('fullName')} *</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                      <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder={language === 'ru' ? 'Ваше имя' : 'Ism va familiya'} className="field-input-dark" />
                    </div>
                  </div>
                  <div>
                    <label className="field-label !text-white/55">{t('phoneNumber')} *</label>
                    <PhoneInput value={phone} onChange={setPhone} required />
                  </div>
                  <ArrowButton type="submit" variant="lime" disabled={isSubmitting} className="mt-2 w-full [&>span:first-child]:flex-1 [&>span:first-child]:justify-center" id="btn-submit-contact-form">
                    {isSubmitting ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-[var(--ink)]/30 border-t-[var(--ink)]" /> : t('callMe')}
                  </ArrowButton>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};
