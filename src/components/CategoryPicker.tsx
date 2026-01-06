import { useState, useMemo, useEffect } from 'react';
import type { Category, TransactionType } from '@/types';
import { DynamicIcon } from '@/components/DynamicIcon';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface CategoryPickerProps {
  type: TransactionType;
  value: string; // categoryId
  onChange: (categoryId: string) => void;
  categories: Category[];
}

export function CategoryPicker({ type, value, onChange, categories }: CategoryPickerProps) {
  // Filter by type
  const typeCategories = useMemo(() => 
    categories.filter(c => c.type === type), 
  [categories, type]);

  // Group into Parents and Children
  const { parents, childrenMap } = useMemo(() => {
    const parents = typeCategories.filter(c => !c.parentId);
    const childrenMap = new Map<string, Category[]>();
    
    typeCategories.filter(c => c.parentId).forEach(c => {
      if (c.parentId) {
        const list = childrenMap.get(c.parentId) || [];
        list.push(c);
        childrenMap.set(c.parentId, list);
      }
    });

    return { parents, childrenMap };
  }, [typeCategories]);

  // Determine currently selected parent
  const [selectedParentId, setSelectedParentId] = useState<string | null>(null);

  // Initialize selectedParent based on value
  useEffect(() => {
    if (value) {
      const selected = categories.find(c => c.id === value);
      if (selected) {
        if (selected.parentId) {
          setSelectedParentId(selected.parentId);
        } else {
          // It's a parent itself
          setSelectedParentId(selected.id);
        }
      }
    } else if (parents.length > 0 && !selectedParentId) {
      // Default to first parent
      setSelectedParentId(parents[0].id);
    }
  }, [value, categories, parents]);

  return (
    <div className="flex flex-col h-[300px] border-2 border-black shadow-brutal bg-white rounded-lg overflow-hidden">
      {/* Sidebar (Parents) + Main (Children) */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <ScrollArea className="w-[100px] bg-secondary/30 border-r-2 border-black">
          <div className="flex flex-col p-2 gap-2">
            {parents.map(p => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedParentId(p.id)}
                className={cn(
                  "flex flex-col items-center justify-center p-2 rounded-md transition-all border-2",
                  selectedParentId === p.id 
                    ? "bg-white border-black shadow-brutal-sm scale-95" 
                    : "border-transparent hover:bg-black/5"
                )}
              >
                <div className={cn(
                  "p-2 rounded-full mb-1",
                  selectedParentId === p.id ? "bg-black text-white" : "bg-gray-200 text-gray-500"
                )}>
                  <DynamicIcon name={p.icon} className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-center leading-tight">{p.name}</span>
              </button>
            ))}
          </div>
        </ScrollArea>

        {/* Main Area */}
        <ScrollArea className="flex-1 p-4 bg-white">
          <div className="grid grid-cols-3 gap-3">
            {selectedParentId && childrenMap.get(selectedParentId)?.map(c => (
              <button
                key={c.id}
                type="button"
                onClick={() => onChange(c.id)}
                className={cn(
                  "flex flex-col items-center justify-center p-3 rounded-lg border-2 transition-all",
                  value === c.id 
                    ? "border-black bg-accent text-accent-foreground shadow-brutal-sm" 
                    : "border-gray-100 hover:border-black/20 hover:bg-gray-50"
                )}
              >
                <DynamicIcon name={c.icon} className="w-6 h-6 mb-2" />
                <span className="text-sm font-bold">{c.name}</span>
              </button>
            ))}
            {/* Allow selecting the parent itself if it has no children? Or always? */}
            {/* Let's allow adding a "General" subcat if none exist, but for now just show what's there */}
            {selectedParentId && (!childrenMap.get(selectedParentId) || childrenMap.get(selectedParentId)?.length === 0) && (
               <button
                type="button"
                onClick={() => onChange(selectedParentId)}
                className={cn(
                  "flex flex-col items-center justify-center p-3 rounded-lg border-2 transition-all",
                  value === selectedParentId 
                    ? "border-black bg-accent text-accent-foreground shadow-brutal-sm" 
                    : "border-gray-100 hover:border-black/20 hover:bg-gray-50"
                )}
              >
                <span className="text-sm font-bold text-muted-foreground">直接记入该类</span>
              </button>
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
