export type TransactionType = 'income' | 'expense';

export interface Category {
  id: string;
  name: string;
  icon: string;
  type: TransactionType;
  parentId?: string; // If set, this is a subcategory
  color?: string; // Optional custom color
}

export interface Transaction {
  id: string;
  amount: number;
  
  // Updated category fields
  categoryId: string;      // ID of the selected (sub)category
  categoryName: string;    // Snapshot of name
  parentCategoryId?: string; // ID of the parent category (for L1 grouping)
  parentCategoryName?: string; // Snapshot of parent name

  description: string;
  date: string; // ISO date string (YYYY-MM-DDTHH:mm:ss)
  type: TransactionType;
  createdAt: number;
}

export type TransactionFormData = Omit<Transaction, 'id' | 'createdAt'>;

// Removed hardcoded string arrays, will use dynamic category state
