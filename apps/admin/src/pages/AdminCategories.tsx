import React, { useState } from 'react';
import { Plus, Edit, Trash2, FolderTree, X, Sun, Droplets, Layers3, PanelsTopLeft } from 'lucide-react';
import { useData } from '../context/DataContext';
import { Category } from '@sanso/shared/types';
import { ImageUploader } from '../components/ImageUploader';

const ICON_OPTIONS: { value: string; Icon: any }[] = [
  { value: 'Sun', Icon: Sun },
  { value: 'Droplets', Icon: Droplets },
  { value: 'Layers', Icon: Layers3 },
  { value: 'PanelsTopLeft', Icon: PanelsTopLeft },
];

export const AdminCategories: React.FC = () => {
  const { categories, addCategory, updateCategory, deleteCategory } = useData();
  const [editingCategory, setEditingCategory] = useState<Partial<Category> | null>(null);

  const handleOpenNew = () => {
    setEditingCategory({
      nameUz: '',
      nameRu: '',
      slug: '',
      iconName: 'Sun',
      imageUrl: '',
      descriptionUz: '',
      descriptionRu: '',
      sortOrder: categories.length + 1,
      active: true
    });
  };

  const handleSave = async () => {
    if (!editingCategory || !editingCategory.nameUz) return;
    if (editingCategory.id) {
      await updateCategory(editingCategory.id, editingCategory);
    } else {
      await addCategory(editingCategory as Omit<Category, 'id'>);
    }
    setEditingCategory(null);
  };

  return (
    <div className="space-y-6 text-xs text-white">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-editorial font-light text-white italic">Управление категориями</h1>
          <p className="text-zinc-400 mt-1">Группы товаров и порядок очередности.</p>
        </div>

        <button
          onClick={handleOpenNew}
          className="px-4 py-2.5 bg-[#064E3B] hover:bg-[#064E3B]/80 font-bold text-white uppercase tracking-wider flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Добавить категорию</span>
        </button>
      </div>

      <div className="bg-black/40 border border-white/10 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-black/80 text-zinc-400 uppercase text-[10px] tracking-wider border-b border-white/10">
            <tr>
              <th className="p-3.5">Порядок</th>
              <th className="p-3.5">Название UZ</th>
              <th className="p-3.5">Название RU</th>
              <th className="p-3.5">Slug</th>
              <th className="p-3.5">Активна</th>
              <th className="p-3.5 text-right">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {categories.map((c) => (
              <tr key={c.id} className="hover:bg-white/5">
                <td className="p-3.5 font-mono text-[#F59E0B]">{c.sortOrder}</td>
                <td className="p-3.5 font-bold">{c.nameUz}</td>
                <td className="p-3.5 text-zinc-400">{c.nameRu}</td>
                <td className="p-3.5 font-mono text-emerald-400">{c.slug}</td>
                <td className="p-3.5">
                  {c.active ? (
                    <span className="px-2 py-0.5 bg-[#064E3B]/40 text-emerald-400 border border-[#064E3B]">Активна</span>
                  ) : (
                    <span className="px-2 py-0.5 bg-black/60 text-zinc-500 border border-white/10">Неактивна</span>
                  )}
                </td>
                <td className="p-3.5 text-right space-x-2">
                  <button onClick={() => setEditingCategory(c)} className="p-1.5 bg-black/60 border border-white/10 hover:border-[#064E3B]">
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button 
                    onClick={() => {
                      if (confirm('Вы подтверждаете удаление категории?')) {
                        deleteCategory(c.id);
                      }
                    }} 
                    className="p-1.5 bg-black/60 border border-white/10 hover:border-rose-800 text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editingCategory && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#1A1A1A] border border-white/10 w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-bold text-sm">Данные категории</h3>
              <button onClick={() => setEditingCategory(null)}><X className="w-5 h-5" /></button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">Название UZ *</label>
                <input
                  type="text"
                  value={editingCategory.nameUz || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, nameUz: e.target.value })}
                  className="w-full p-2.5 bg-black/60 border border-white/10"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">Название RU *</label>
                <input
                  type="text"
                  value={editingCategory.nameRu || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, nameRu: e.target.value })}
                  className="w-full p-2.5 bg-black/60 border border-white/10"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">Slug (URL)</label>
                <input
                  type="text"
                  value={editingCategory.slug || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, slug: e.target.value })}
                  className="w-full p-2.5 bg-black/60 border border-white/10 font-mono"
                  placeholder="quyosh-suv-isitgichlari"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">Порядковый номер</label>
                  <input
                    type="number"
                    value={editingCategory.sortOrder ?? 0}
                    onChange={(e) => setEditingCategory({ ...editingCategory, sortOrder: Number(e.target.value) })}
                    className="w-full p-2.5 bg-black/60 border border-white/10"
                  />
                </div>
                <div className="flex items-end pb-2.5">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingCategory.active ?? true}
                      onChange={(e) => setEditingCategory({ ...editingCategory, active: e.target.checked })}
                      className="accent-emerald-500 w-4 h-4"
                    />
                    <span>Активна (отображается на сайте)</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">Иконка</label>
                <div className="flex flex-wrap gap-2">
                  {ICON_OPTIONS.map(({ value, Icon }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setEditingCategory({ ...editingCategory, iconName: value })}
                      title={value}
                      className={`grid h-10 w-10 place-items-center border ${
                        (editingCategory.iconName || 'Sun') === value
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
                label="Изображение"
                value={editingCategory.imageUrl || ''}
                onChange={(url) => setEditingCategory({ ...editingCategory, imageUrl: url })}
              />

              <div>
                <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">Описание UZ</label>
                <textarea
                  rows={2}
                  value={editingCategory.descriptionUz || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, descriptionUz: e.target.value })}
                  className="w-full p-2.5 bg-black/60 border border-white/10"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">Описание RU</label>
                <textarea
                  rows={2}
                  value={editingCategory.descriptionRu || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, descriptionRu: e.target.value })}
                  className="w-full p-2.5 bg-black/60 border border-white/10"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 flex justify-end gap-2">
              <button onClick={() => setEditingCategory(null)} className="px-4 py-2 bg-black/60 border border-white/10">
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
