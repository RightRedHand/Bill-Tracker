import type { Transaction } from '@/types';
import { format } from 'date-fns';

export function exportToCSV(transactions: Transaction[]) {
  const headers = ['Date', 'Type', 'Category', 'ParentCategory', 'Amount', 'Description'];
  const rows = transactions.map(t => [
    t.date,
    t.type,
    t.categoryName || '',
    t.parentCategoryName || '',
    t.amount.toFixed(2),
    `"${t.description.replace(/"/g, '""')}"`
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(r => r.join(','))
  ].join('\n');

  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `bill_tracker_export_${format(new Date(), 'yyyyMMdd_HHmmss')}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export interface CSVTransactionData {
  date: string;
  type: 'income' | 'expense';
  categoryName: string;
  amount: number;
  description: string;
}

export async function parseCSV(file: File): Promise<CSVTransactionData[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      if (!text) return resolve([]);

      try {
        const lines = text.split(/\r?\n/).filter(line => line.trim() !== '');
        const data: CSVTransactionData[] = [];
        
        const startIndex = lines[0].toLowerCase().startsWith('date') ? 1 : 0;

        for (let i = startIndex; i < lines.length; i++) {
          const line = lines[i];
          const parts = line.split(','); 
          
          if (parts.length < 4) continue;

          const cleanParts = parts.map(p => p.replace(/^"|"$/g, '').replace(/""/g, '"'));

          // Old format: Date,Type,Category,Amount,Description
          // New format: Date,Type,Category,ParentCategory,Amount,Description
          
          // Try to detect format based on length or headers?
          // Let's assume standard order. If 6 cols, index 2 is cat, 3 is parent. 
          // If 5 cols, index 2 is cat, 3 is amount.
          
          let date, typeStr, category, amountStr, description;
          
          if (cleanParts.length >= 6) {
             [date, typeStr, category, , amountStr, description] = cleanParts;
          } else {
             [date, typeStr, category, amountStr, description] = cleanParts;
          }

          const amount = parseFloat(amountStr);
          const type = typeStr.trim().toLowerCase();

          if (isNaN(amount) || (type !== 'income' && type !== 'expense')) continue;

          data.push({
            date: date.trim(),
            type: type as 'income' | 'expense',
            categoryName: category.trim(),
            amount,
            description: description?.trim() || ''
          });
        }
        resolve(data);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });
}
