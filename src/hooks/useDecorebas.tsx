import * as React from 'react';
import { Decoreba } from '@/types/decoreba';
import { showSuccess, showError } from '@/utils/toast';

const STORAGE_KEY = 'decorebas_app_data';

// Função utilitária para calcular o próximo timestamp de revisão
const calculateNextReview = (lastReviewed: number, interval: Decoreba['reviewInterval']): number => {
  const { value, unit } = interval;
  let milliseconds = 0;

  if (unit === 'hours') {
    milliseconds = value * 60 * 60 * 1000;
  } else if (unit === 'days') {
    milliseconds = value * 24 * 60 * 60 * 1000;
  }

  return lastReviewed + milliseconds;
};

export function useDecorebas() {
  const [decorebas, setDecorebas] = React.useState<Decoreba[]>([]);
  const [isLoaded, setIsLoaded] = React.useState(false);

  // 1. Carregar dados do localStorage ao montar
  React.useEffect(() => {
    try {
      const storedData = localStorage.getItem(STORAGE_KEY);
      if (storedData) {
        const parsedData: Decoreba[] = JSON.parse(storedData);
        // Garante que decorebas antigas sem 'subject' tenham um valor padrão
        const sanitizedData = parsedData.map(d => ({
            ...d,
            subject: d.subject || 'Geral'
        }));
        setDecorebas(sanitizedData);
      }
    } catch (error) {
      console.error("Failed to load decorebas from localStorage", error);
      showError("Erro ao carregar dados locais.");
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // 2. Salvar dados no localStorage sempre que 'decorebas' mudar
  React.useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(decorebas));
      } catch (error) {
        console.error("Failed to save decorebas to localStorage", error);
        showError("Erro ao salvar dados locais.");
      }
    }
  }, [decorebas, isLoaded]);

  const addDecoreba = (newDecoreba: Omit<Decoreba, 'id' | 'lastReviewed' | 'nextReview'>) => {
    const now = Date.now();
    const id = crypto.randomUUID();
    
    const decorebaToAdd: Decoreba = {
      ...newDecoreba,
      id,
      lastReviewed: now,
      nextReview: calculateNextReview(now, newDecoreba.reviewInterval),
    };

    setDecorebas(prev => [...prev, decorebaToAdd]);
    showSuccess("Decoreba adicionada com sucesso!");
  };

  const markAsReviewed = (id: string) => {
    setDecorebas(prev => 
      prev.map(d => {
        if (d.id === id) {
          const now = Date.now();
          return {
            ...d,
            lastReviewed: now,
            nextReview: calculateNextReview(now, d.reviewInterval),
          };
        }
        return d;
      })
    );
    showSuccess("Revisão registrada!");
  };

  const deleteDecoreba = (id: string) => {
    setDecorebas(prev => prev.filter(d => d.id !== id));
    showSuccess("Decoreba removida.");
  };

  const getDecorebasForReview = React.useMemo(() => {
    const now = Date.now();
    return decorebas.filter(d => d.nextReview <= now).sort((a, b) => a.nextReview - b.nextReview);
  }, [decorebas]);

  const getUpcomingDecorebas = React.useMemo(() => {
    const now = Date.now();
    return decorebas.filter(d => d.nextReview > now).sort((a, b) => a.nextReview - b.nextReview);
  }, [decorebas]);

  const uniqueSubjects = React.useMemo(() => {
    const subjects = decorebas.map(d => d.subject).filter(Boolean);
    return Array.from(new Set(subjects)).sort((a, b) => a.localeCompare(b));
  }, [decorebas]);

  return {
    decorebas,
    isLoaded,
    addDecoreba,
    markAsReviewed,
    deleteDecoreba,
    getDecorebasForReview,
    getUpcomingDecorebas,
    uniqueSubjects,
  };
}