'use client';
import { create } from 'zustand';
import type { BookingState, Service, ServiceCategory, Master } from '@/types';

interface BookingStore extends BookingState {
  setStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  setService: (service: Service, category: ServiceCategory) => void;
  setMaster: (master: Master) => void;
  setDate: (date: string) => void;
  setTime: (time: string) => void;
  setClientInfo: (info: { clientName?: string; clientPhone?: string; clientEmail?: string; notes?: string }) => void;
  reset: () => void;
}

const initialState: BookingState = {
  step: 1,
  selectedService: null,
  selectedCategory: null,
  selectedMaster: null,
  selectedDate: null,
  selectedTime: null,
  clientName: '',
  clientPhone: '',
  clientEmail: '',
  notes: '',
};

export const useBookingStore = create<BookingStore>((set, get) => ({
  ...initialState,
  setStep: (step) => set({ step }),
  nextStep: () => set({ step: get().step + 1 }),
  prevStep: () => set({ step: Math.max(1, get().step - 1) }),
  setService: (service, category) => set({ selectedService: service, selectedCategory: category, selectedMaster: null, selectedDate: null, selectedTime: null }),
  setMaster: (master) => set({ selectedMaster: master, selectedDate: null, selectedTime: null }),
  setDate: (date) => set({ selectedDate: date, selectedTime: null }),
  setTime: (time) => set({ selectedTime: time }),
  setClientInfo: (info) => set(info),
  reset: () => set(initialState),
}));
