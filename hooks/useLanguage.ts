import { useState, useEffect } from 'react';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { Language, translations } from '@/lib/i18n/translations';

export function useLanguage() {
  const [language, setLanguage] = useState<Language>('en');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLanguage();
  }, []);

  async function loadLanguage() {
    try {
      let savedLang: string | null = null;
      
      if (Platform.OS === 'web') {
        savedLang = localStorage.getItem('language');
      } else {
        savedLang = await SecureStore.getItemAsync('language');
      }
      
      if (savedLang) {
        setLanguage(savedLang as Language);
      }
    } catch (error) {
      console.error('Error loading language:', error);
    } finally {
      setLoading(false);
    }
  }

  async function changeLanguage(newLang: Language) {
    try {
      if (Platform.OS === 'web') {
        localStorage.setItem('language', newLang);
      } else {
        await SecureStore.setItemAsync('language', newLang);
      }
      setLanguage(newLang);
    } catch (error) {
      console.error('Error saving language:', error);
    }
  }

  const t = (key: string) => {
    const keys = key.split('.');
    let value = translations[language];
    for (const k of keys) {
      value = value?.[k];
    }
    return value || key;
  };

  return {
    language,
    loading,
    changeLanguage,
    t,
  };
}