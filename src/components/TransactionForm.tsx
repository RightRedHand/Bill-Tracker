import { useState, useMemo, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import type { TransactionFormData, Category, TransactionType } from '@/types';
import { useCategories } from '@/hooks/use-categories';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { DynamicIcon } from '@/components/DynamicIcon';
import { TransactionKeypadV2 } from '@/components/TransactionKeypad';
import { Input } from '@/components/ui/input';
import { Tag } from 'lucide-react';

interface TransactionFormProps {
  onSubmit: (data: TransactionFormData) => void;
  initialData?: TransactionFormData;
  onCancel?: () => void;
}

export function TransactionForm({ onSubmit, initialData, onCancel }: TransactionFormProps) {
  const { categories } = useCategories();
  
  // State for UI control
  const [activeType, setActiveType] = useState<TransactionType>(initialData?.type || 'expense');
  const [selectedParentId, setSelectedParentId] = useState<string | null>(null);
  const [amount, setAmount] = useState<number>(initialData?.amount || 0);
  const [date, setDate] = useState<Date>(initialData?.date ? new Date(initialData.date) : new Date());
  const [desc, setDesc] = useState(initialData?.description || '');

  // Form hooks just for final submission structure if needed, or we can just build the object manually
  // We will build manually since the UI is custom.
  
  // Filter categories
  const parents = useMemo(() => 
    categories.filter(c => c.type === activeType && !c.parentId),
  [categories, activeType]);

  const childrenMap = useMemo(() => {
    const map = new Map<string, Category[]>();
    categories.filter(c => c.parentId).forEach(c => {
       if (c.parentId) {
          const list = map.get(c.parentId) || [];
          list.push(c);
          map.set(c.parentId, list);
       }
    });
    return map;
  }, [categories]);

  // Auto-select first category if none
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(initialData?.categoryId || '');

  useEffect(() => {
    // If switching type, reset selection to first available
    if (activeType !== (initialData?.type || 'expense') || !selectedCategoryId) {
       if (parents.length > 0) {
          // If the first parent has children, select first child? Or parent itself?
          // Design shows parents are selectable groups or just filters?
          // Design shows "Food" -> "Breakfast/Lunch...".
          // User clicks "Food", then sees subcats.
          // User must pick a leaf node usually.
          // Let's default to selecting the first parent's first child if exists, or parent itself.
          const firstP = parents[0];
          const kids = childrenMap.get(firstP.id);
          if (kids && kids.length > 0) {
             setSelectedCategoryId(kids[0].id);
             setSelectedParentId(firstP.id);
          } else {
             setSelectedCategoryId(firstP.id);
             setSelectedParentId(firstP.id);
          }
       }
    }
  }, [activeType, parents]); // careful with dependency loops

  // When clicking a parent, show its children
  const handleParentClick = (pId: string) => {
    setSelectedParentId(pId);
    // Auto select first child?
    const kids = childrenMap.get(pId);
    if (kids && kids.length > 0) {
      setSelectedCategoryId(kids[0].id);
    } else {
      setSelectedCategoryId(pId);
    }
  };

  const handleChildClick = (cId: string) => {
    setSelectedCategoryId(cId);
  };

  const handleSubmit = () => {
    if (amount <= 0) return;
    
    const cat = categories.find(c => c.id === selectedCategoryId);
    const parent = cat?.parentId ? categories.find(p => p.id === cat.parentId) : undefined;
    
    // If selected a parent but it has children, maybe we should force selecting a child?
    // For now allow it.

    onSubmit({
      type: activeType,
      amount,
      date: format(date, "yyyy-MM-dd'T'HH:mm:ss"),
      description: desc,
      categoryId: selectedCategoryId,
      categoryName: cat?.name || 'Unknown',
      parentCategoryId: parent?.id || (cat?.parentId ? undefined : cat?.id), // if cat is parent, parentId is self? No.
      parentCategoryName: parent?.name || (cat?.parentId ? undefined : cat?.name)
    });
  };

  const currentCategory = categories.find(c => c.id === selectedCategoryId);

  return (
    <div className="flex flex-col h-full bg-white select-none">
      {/* Top Tabs */}
      <div className="flex items-center justify-center pt-4 pb-2 gap-8 bg-white border-b border-gray-100">
         <button onClick={onCancel} className="absolute left-4 p-2 text-muted-foreground">
           {/* Back Arrow or Cancel */}
           <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6" /></svg>
         </button>
         
         <div className="flex gap-6 text-lg font-bold">
            <button 
              onClick={() => setActiveType('expense')}
              className={cn("relative px-2 py-1 transition-colors", activeType === 'expense' ? "text-expense" : "text-gray-400")}
            >
              支出
              {activeType === 'expense' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-expense rounded-full mt-1" />}
            </button>
            <button 
              onClick={() => setActiveType('income')}
              className={cn("relative px-2 py-1 transition-colors", activeType === 'income' ? "text-income" : "text-gray-400")}
            >
              收入
              {activeType === 'income' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-income rounded-full mt-1" />}
            </button>
         </div>
         
         <button className="absolute right-4 p-2 text-gray-900 font-bold">编辑</button>
      </div>

      {/* Category Area - Two Level */}
      <div className="flex-1 overflow-hidden flex flex-col">
         {/* Level 1: Horizontal Scroll Parents */}
         <div className="h-[90px] min-h-[90px] overflow-x-auto overflow-y-hidden whitespace-nowrap px-4 py-2 flex gap-4 no-scrollbar items-center border-b border-gray-50">
            {parents.map(p => (
              <button 
                key={p.id} 
                onClick={() => handleParentClick(p.id)}
                className="flex flex-col items-center gap-1 min-w-[60px]"
              >
                 <div className={cn(
                   "w-12 h-12 rounded-full flex items-center justify-center transition-all bg-gray-50",
                   selectedParentId === p.id && (activeType === 'expense' ? "bg-expense/10 text-expense" : "bg-income/10 text-income")
                 )}>
                    <DynamicIcon name={p.icon} className="w-6 h-6" />
                 </div>
                 <span className={cn("text-xs font-bold", selectedParentId === p.id ? "text-black" : "text-gray-500")}>
                   {p.name}
                 </span>
              </button>
            ))}
            <button className="flex flex-col items-center gap-1 min-w-[60px]">
               <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center text-gray-400">
                  <DynamicIcon name="Settings" className="w-6 h-6" />
               </div>
               <span className="text-xs text-gray-400">设置</span>
            </button>
         </div>

         {/* Level 2: Grid Children */}
         <div className="flex-1 overflow-y-auto p-4 bg-gray-50/50">
            <div className="grid grid-cols-5 gap-4">
               {selectedParentId && childrenMap.get(selectedParentId)?.map(c => (
                 <button 
                   key={c.id}
                   onClick={() => handleChildClick(c.id)}
                   className="flex flex-col items-center gap-1"
                 >
                    <div className={cn(
                       "w-10 h-10 rounded-full flex items-center justify-center transition-all",
                       selectedCategoryId === c.id 
                         ? (activeType === 'expense' ? "bg-expense text-white shadow-md" : "bg-income text-white shadow-md")
                         : "bg-white text-gray-600"
                    )}>
                       <DynamicIcon name={c.icon} className="w-5 h-5" />
                    </div>
                    <span className={cn("text-xs", selectedCategoryId === c.id ? "font-bold text-black" : "text-gray-500")}>
                      {c.name}
                    </span>
                 </button>
               ))}
               
               {/* Add Button Placeholder */}
               <button className="flex flex-col items-center gap-1 opacity-50">
                  <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-gray-400 border border-dashed border-gray-300">
                     <DynamicIcon name="Plus" className="w-5 h-5" />
                  </div>
                  <span className="text-xs text-gray-400">新增</span>
               </button>
            </div>
         </div>
      </div>

      {/* Input Display Bar */}
      <div className="flex items-center px-4 py-3 bg-white border-t border-gray-100">
         <div className="flex items-center gap-2 flex-1">
            <Tag className="w-5 h-5 text-gray-400" />
            <span className="font-bold text-sm whitespace-nowrap">{currentCategory?.name || '未分类'}</span>
            <input 
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="添加备注..." 
              className="flex-1 bg-transparent border-none outline-none text-sm text-gray-600 placeholder:text-gray-300"
            />
         </div>
         <div className={cn("text-3xl font-black font-mono", activeType === 'expense' ? "text-expense" : "text-income")}>
            {amount.toFixed(2)}
         </div>
      </div>

      {/* Keypad */}
      <TransactionKeypadV2 
        value={amount} 
        onChange={setAmount} 
        onSubmit={handleSubmit}
        date={date}
        onDateClick={() => {
          // Open native picker or custom? Native for now but hidden
          // Or just allow simple date change.
          const input = document.createElement('input');
          input.type = 'datetime-local';
          input.value = format(date, "yyyy-MM-dd'T'HH:mm");
          input.onchange = (e: any) => {
             if(e.target.value) setDate(new Date(e.target.value));
          };
          input.click();
        }}
        type={activeType}
      />
    </div>
  );
}
