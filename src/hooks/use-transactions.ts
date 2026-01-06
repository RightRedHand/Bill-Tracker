import { useState, useEffect } from 'react';
import type { Transaction, TransactionFormData, Category } from '@/types';
import { generateDefaultCategories } from '@/lib/defaults';
import { nanoid } from 'nanoid';
import { toast } from 'sonner';

const STORAGE_KEY = 'bill-tracker-data';

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      let data = stored ? JSON.parse(stored) : [];
      
      // Migration Logic: Convert old data (category string) to new format
      const defaults = generateDefaultCategories();
      let migrated = false;

      data = data.map((t: any) => {
        if (!t.categoryId && t.category) { // Old format
          migrated = true;
          const match = defaults.find(c => c.name === t.category);
          let parentMatch: Category | undefined;
          if (match?.parentId) {
            parentMatch = defaults.find(p => p.id === match.parentId);
          }
          
          return {
            ...t,
            categoryId: match?.id || 'legacy',
            categoryName: t.category, // Keep original name
            parentCategoryId: match?.parentId,
            parentCategoryName: parentMatch?.name,
            // Ensure date is ISO string, old data was YYYY-MM-DD
            // We want exact time if possible, but old data only has date.
            // Append current time or 00:00:00? 00:00:00 is safer.
            date: t.date.includes('T') ? t.date : `${t.date}T00:00:00`
          };
        }
        return t;
      });

      if (migrated) {
        console.log('Migrated legacy data');
      }
      return data;
    } catch (e) {
      console.error('Failed to load transactions', e);
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    } catch (e) {
      console.error('Failed to save transactions', e);
      toast.error('保存数据失败，可能是存储空间已满');
    }
  }, [transactions]);

  const addTransaction = (data: TransactionFormData) => {
    const newTransaction: Transaction = {
      ...data,
      id: nanoid(),
      createdAt: Date.now(),
    };
    setTransactions(prev => [newTransaction, ...prev]);
    toast.success('已记一笔');
  };

  const updateTransaction = (id: string, data: TransactionFormData) => {
    setTransactions(prev =>
      prev.map(t => (t.id === id ? { ...t, ...data } : t))
    );
    toast.success('更新成功');
  };

  const deleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
    toast.success('删除成功');
  };

  const importTransactions = (data: Transaction[]) => {
    setTransactions(prev => [...data, ...prev]);
    toast.success(`成功导入 ${data.length} 条数据`);
  };

  return {
    transactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    importTransactions,
  };
}
