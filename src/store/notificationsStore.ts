'use client';
import { create } from 'zustand';
import type { Booking } from '@/types';

export interface Notification {
  id: string;
  type: 'reminder' | 'confirmation' | 'cancellation' | 'status_change';
  title: string;
  message: string;
  bookingId?: string;
  isRead: boolean;
  createdAt: string;
}

interface NotificationsStore {
  notifications: Notification[];
  addNotification: (n: Omit<Notification, 'id' | 'createdAt' | 'isRead'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearAll: () => void;
  createBookingReminders: (booking: Booking) => void;
  getUnreadCount: () => number;
}

export const useNotificationsStore = create<NotificationsStore>((set, get) => ({
  notifications: [],

  addNotification: (n) => set({
    notifications: [{
      ...n,
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      isRead: false,
      createdAt: new Date().toISOString(),
    }, ...get().notifications].slice(0, 50), // Keep last 50
  }),

  markAsRead: (id) => set({
    notifications: get().notifications.map(n => n.id === id ? { ...n, isRead: true } : n),
  }),

  markAllAsRead: () => set({
    notifications: get().notifications.map(n => ({ ...n, isRead: true })),
  }),

  clearAll: () => set({ notifications: [] }),

  createBookingReminders: (booking: Booking) => {
    const store = get();
    // Immediate confirmation notification
    store.addNotification({
      type: 'confirmation',
      title: 'Запис підтверджено! 🌸',
      message: `${booking.serviceName} до ${booking.masterName} — ${booking.date} о ${booking.time}`,
      bookingId: booking.id,
    });

    // Simulate day-before reminder (in real app would be scheduled)
    const bookingDate = new Date(booking.date);
    const today = new Date();
    const daysUntil = Math.ceil((bookingDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysUntil === 1) {
      store.addNotification({
        type: 'reminder',
        title: 'Нагадування: запис завтра! ⏰',
        message: `Завтра о ${booking.time}: ${booking.serviceName} до ${booking.masterName}`,
        bookingId: booking.id,
      });
    } else if (daysUntil <= 7 && daysUntil > 1) {
      store.addNotification({
        type: 'reminder',
        title: `Нагадування: запис через ${daysUntil} дн. ⏰`,
        message: `${booking.date} о ${booking.time}: ${booking.serviceName} до ${booking.masterName}`,
        bookingId: booking.id,
      });
    }
  },

  getUnreadCount: () => get().notifications.filter(n => !n.isRead).length,
}));
