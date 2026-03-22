'use client';
import { useEffect } from 'react';
import { useThemeStore } from '@/store/themeStore';

export default function ThemeInit() {
  const setTheme = useThemeStore(s => s.setTheme);

  useEffect(() => {
    const stored = localStorage.getItem('lumibeauty-theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = stored === 'dark' || (!stored && prefersDark);
    setTheme(isDark);
  }, [setTheme]);

  return null;
}
