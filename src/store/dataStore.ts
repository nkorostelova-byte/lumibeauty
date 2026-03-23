'use client';
import { create } from 'zustand';
import { services, serviceCategories, masters as mockMasters, galleryItems as mockGallery } from '@/data/mock';
import type { Service, Master, GalleryItem } from '@/types';

// ============ TYPES ============
export interface DataGalleryItem extends GalleryItem {
  // extra editable fields
}

// Master already has isActive from types/index.ts
export type DataMaster = Master;

export type DataService = Service;

interface DataStore {
  // Services (admin-editable, synced to public booking/services page)
  services: DataService[];
  addService: (s: Omit<DataService, 'id'>) => void;
  updateService: (id: string, updates: Partial<DataService>) => void;
  toggleServiceActive: (id: string) => void;

  // Masters (admin-editable, synced to public masters page)
  masters: DataMaster[];
  updateMaster: (id: string, updates: Partial<DataMaster>) => void;
  toggleMasterActive: (id: string) => void;
  updateMasterAvatar: (id: string, avatarDataUrl: string) => void;

  // Gallery (admin-editable, synced to public gallery page)
  gallery: DataGalleryItem[];
  addGalleryItem: (item: Omit<DataGalleryItem, 'id' | 'createdAt'>) => void;
  removeGalleryItem: (id: string) => void;
  updateGalleryItem: (id: string, updates: Partial<DataGalleryItem>) => void;
  reorderGallery: (items: DataGalleryItem[]) => void;
}

export const useDataStore = create<DataStore>((set, get) => ({
  // Initialize with mock data
  services: services.map(s => ({ ...s })),
  masters: mockMasters.map(m => ({ ...m, isActive: true })),
  gallery: mockGallery.map(g => ({ ...g })),

  // ---- Services ----
  addService: (sData) => {
    const s: DataService = {
      ...sData,
      id: `svc-${Date.now()}`,
    };
    set({ services: [...get().services, s] });
  },

  updateService: (id, updates) => {
    set({ services: get().services.map(s => s.id === id ? { ...s, ...updates } : s) });
  },

  toggleServiceActive: (id) => {
    set({ services: get().services.map(s => s.id === id ? { ...s, isActive: !s.isActive } : s) });
  },

  // ---- Masters ----
  updateMaster: (id, updates) => {
    set({ masters: get().masters.map(m => m.id === id ? { ...m, ...updates } : m) });
  },

  toggleMasterActive: (id) => {
    set({ masters: get().masters.map(m => m.id === id ? { ...m, isActive: !m.isActive } : m) });
  },

  updateMasterAvatar: (id, avatarDataUrl) => {
    set({ masters: get().masters.map(m => m.id === id ? { ...m, avatar: avatarDataUrl } : m) });
  },

  // ---- Gallery ----
  addGalleryItem: (itemData) => {
    const item: DataGalleryItem = {
      ...itemData,
      id: `gal-${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
    };
    set({ gallery: [item, ...get().gallery] });
  },

  removeGalleryItem: (id) => {
    set({ gallery: get().gallery.filter(g => g.id !== id) });
  },

  updateGalleryItem: (id, updates) => {
    set({ gallery: get().gallery.map(g => g.id === id ? { ...g, ...updates } : g) });
  },

  reorderGallery: (items) => {
    set({ gallery: items });
  },
}));
