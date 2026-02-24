'use client';
import { create } from 'zustand';
import type { Booking } from '@/types';
import { mockBookings } from '@/data/mock';

interface BookingsStore {
  bookings: Booking[];
  addBooking: (booking: Omit<Booking, 'id' | 'createdAt'>) => Booking;
  cancelBooking: (id: string) => void;
  updateStatus: (id: string, status: Booking['status']) => void;
  getUserBookings: (userId: string) => Booking[];
  getMasterBookings: (masterId: string) => Booking[];
}

export const useBookingsStore = create<BookingsStore>((set, get) => ({
  bookings: mockBookings,

  addBooking: (bookingData) => {
    const booking: Booking = {
      ...bookingData,
      id: `book-${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
    };
    set({ bookings: [...get().bookings, booking] });
    return booking;
  },

  cancelBooking: (id) => set({
    bookings: get().bookings.map(b => b.id === id ? { ...b, status: 'cancelled' } : b),
  }),

  updateStatus: (id, status) => set({
    bookings: get().bookings.map(b => b.id === id ? { ...b, status } : b),
  }),

  getUserBookings: (userId) => get().bookings.filter(b => b.clientId === userId),
  getMasterBookings: (masterId) => get().bookings.filter(b => b.masterId === masterId),
}));
