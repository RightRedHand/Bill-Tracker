import { useState, useEffect } from 'react';
import type { Category } from '@/types';
import { generateDefaultCategories } from '@/lib/defaults';
import { toast } from 'sonner';
import { nanoid } from 'nanoid';

const STORAGE_KEY = 'bill-tracker-categories';

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
      return generateDefaultCategories();
    } catch (e) {
      return generateDefaultCategories();
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(categories));
  }, [categories]);

  const addCategory = (category: Omit<Category, 'id'>) => {
    setCategories(prev => [...prev, { ...category, id: nanoid() }]);
    toast.success('分类已添加');
  };

  const updateCategory = (id: string, updates: Partial<Category>) => {
    setCategories(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
    toast.success('分类已更新');
  };

  const deleteCategory = (id: string) => {
    // Also delete subcategories
    setCategories(prev => prev.filter(c => c.id !== id && c.parentId !== id));
    toast.success('分类已删除');
  };

  const resetCategories = () => {
    if(confirm('确定要重置分类吗？')) {
      setCategories(generateDefaultCategories());
      toast.success('分类已重置');
    }
  };

  return {
    categories,
    addCategory,
    updateCategory,
    deleteCategory,
    resetCategories
  };
}
