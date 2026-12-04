import React, { useState } from 'react';
import { Plus, Edit, Trash2, Wrench, X, MessageSquare, Search, Calculator, Truck, ShieldCheck } from 'lucide-react';
import { useData } from '../context/DataContext';
import { ServiceItem } from '@sanso/shared/types';
import { ImageUploader } from '../components/ImageUploader';

const ICON_OPTIONS: { value: string; Icon: any }[] = [
  { value: 'MessageSquare', Icon: MessageSquare },
  { value: 'Search', Icon: Search },
  { value: 'Calculator', Icon: Calculator },
  { value: 'Truck', Icon: Truck },
  { value: 'Wrench', Icon: Wrench },
  { value: 'ShieldCheck', Icon: ShieldCheck },
];

export const AdminServices: React.FC = () => {
  const { services, addService, updateService, deleteService } = useData();
  const [editingService, setEditingService] = useState<Partial<ServiceItem> | null>(null);

  const handleOpenNew = () => {
    setEditingService({
      titleUz: '',
      titleRu: '',
      descUz: '',
      descRu: '',
      iconName: 'Wrench',
      imageUrl: '',
      active: true,
      sortOrder: services.length + 1
    });
  };

  const handleSave = async () => {
    if (!editingService || !editingService.titleUz) return;
    if (editingService.id) {
      await updateService(editingService.id, editingService);
    } else {
      await addService(editingService as Omit<ServiceItem, 'id'>);
    }
    setEditingService(null);
  };

  return (
    <div className="space-y-6 text-xs text-white">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-editorial font-light text-white italic">Управление услугами</h1>
          <p className="text-zinc-400 mt-1">Виды услуг: консультации, аудит, монтаж и сервисное обслуживание.</p>
        </div>

        <button
          onClick={handleOpenNew}
          className="px-4 py-2.5 bg-[#064E3B] hover:bg-[#064E3B]/80 font-bold text-white uppercase tracking-wider flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Добавить услугу</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((s) => {
          const IconComp = ICON_OPTIONS.find(o => o.value === s.iconName)?.Icon || Wrench;
          return (
          <div key={s.id} className="bg-black/40 border border-white/10 p-5 space-y-3">
            <span className="grid h-9 w-9 place-items-center rounded bg-[#064E3B]/30 text-emerald-400">
              <IconComp className="w-4 h-4" />
            </span>
            <h3 className="font-bold text-white text-base">{s.titleUz}</h3>
            <p className="text-zinc-400 text-xs leading-relaxed">{s.descUz}</p>

            <div className="flex items-center justify-between pt-3 border-t border-white/10">
              <span className="text-[#F59E0B] font-mono">#{s.sortOrder}</span>
              <div className="space-x-2">
                <button onClick={() => setEditingService(s)} className="p-1.5 bg-black/60 border border-white/10 hover:border-[#064E3B]">
                  <Edit className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => deleteService(s.id)} className="p-1.5 bg-black/60 border border-white/10 hover:border-rose-800 text-rose-400">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
          );
        })}
      </div>

      {editingService && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#1A1A1A] border border-white/10 w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-bold text-sm">Данные услуги</h3>
              <button onClick={() => setEditingService(null)}><X className="w-5 h-5" /></button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">Название UZ *</label>
                <input
                  type="text"
                  value={editingService.titleUz || ''}
                  onChange={(e) => setEditingService({ ...editingService, titleUz: e.target.value })}
                  className="w-full p-2.5 bg-black/60 border border-white/10"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">Название RU *</label>
                <input
                  type="text"
                  value={editingService.titleRu || ''}
                  onChange={(e) => setEditingService({ ...editingService, titleRu: e.target.value })}
                  className="w-full p-2.5 bg-black/60 border border-white/10"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">Описание UZ</label>
                <textarea
                  rows={3}
                  value={editingService.descUz || ''}
                  onChange={(e) => setEditingService({ ...editingService, descUz: e.target.value })}
                  className="w-full p-2.5 bg-black/60 border border-white/10"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">Описание RU</label>
                <textarea
                  rows={3}
                  value={editingService.descRu || ''}
                  onChange={(e) => setEditingService({ ...editingService, descRu: e.target.value })}
                  className="w-full p-2.5 bg-black/60 border border-white/10"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">Иконка</label>
                <div className="flex flex-wrap gap-2">
                  {ICON_OPTIONS.map(({ value, Icon }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setEditingService({ ...editingService, iconName: value })}
                      title={value}
                      className={`grid h-10 w-10 place-items-center border ${
                        (editingService.iconName || 'Wrench') === value
                          ? 'border-[#064E3B] bg-[#064E3B]/40 text-emerald-400'
                          : 'border-white/10 bg-black/60 text-zinc-400'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </button>
                  ))}
                </div>
              </div>

              <ImageUploader
                label="Изображение (необязательно)"
                value={editingService.imageUrl || ''}
                onChange={(url) => setEditingService({ ...editingService, imageUrl: url })}
              />
            </div>

            <div className="pt-3 border-t border-white/10 flex justify-end gap-2">
              <button onClick={() => setEditingService(null)} className="px-4 py-2 bg-black/60 border border-white/10">
                Отмена
              </button>
              <button onClick={handleSave} className="px-5 py-2 bg-[#064E3B] hover:bg-[#064E3B]/80 font-bold text-white uppercase tracking-wider">
                Сохранить
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
