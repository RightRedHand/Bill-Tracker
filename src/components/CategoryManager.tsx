import { useState } from 'react';
import { useCategories } from '@/hooks/use-categories';
import type { Category, TransactionType } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { IconPicker } from './IconPicker';
import { Trash2, Plus, ChevronRight, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

export function CategoryManager() {
  const { categories, addCategory, updateCategory, deleteCategory } = useCategories();
  const [activeType, setActiveType] = useState<TransactionType>('expense');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const parents = categories.filter(c => c.type === activeType && !c.parentId);
  
  const toggleExpand = (id: string) => {
    setExpanded(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleAddParent = () => {
    addCategory({
      name: '新分类',
      icon: 'Tag',
      type: activeType
    });
  };

  const handleAddChild = (parentId: string) => {
    addCategory({
      name: '子分类',
      icon: 'Tag',
      type: activeType,
      parentId
    });
    setExpanded(prev => ({ ...prev, [parentId]: true }));
  };

  return (
    <div className="flex flex-col h-[500px]">
      <Tabs value={activeType} onValueChange={(v) => setActiveType(v as TransactionType)} className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-4">
          <TabsTrigger value="expense" className="font-bold data-[state=active]:bg-expense data-[state=active]:text-white">支出分类</TabsTrigger>
          <TabsTrigger value="income" className="font-bold data-[state=active]:bg-income data-[state=active]:text-white">收入分类</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="flex-1 overflow-y-auto space-y-2 pr-2">
        {parents.map(p => (
          <div key={p.id} className="border-2 border-black/10 rounded-lg p-2 bg-white hover:border-black/30 transition-colors">
            {/* Parent Row */}
            <div className="flex items-center gap-2">
              <button onClick={() => toggleExpand(p.id)} className="p-1 hover:bg-gray-100 rounded">
                {expanded[p.id] ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
              
              <IconPicker value={p.icon} onChange={(icon) => updateCategory(p.id, { icon })} />
              
              <Input 
                value={p.name} 
                onChange={(e) => updateCategory(p.id, { name: e.target.value })}
                className="h-10 font-bold border-transparent hover:border-input focus:border-black"
              />
              
              <Button size="icon" variant="ghost" onClick={() => handleAddChild(p.id)} title="添加子分类">
                <Plus className="w-4 h-4" />
              </Button>
              <Button size="icon" variant="ghost" onClick={() => deleteCategory(p.id)} className="text-destructive hover:bg-destructive/10">
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>

            {/* Children Rows */}
            {expanded[p.id] && (
              <div className="ml-10 mt-2 space-y-2 border-l-2 border-black/10 pl-2">
                {categories.filter(c => c.parentId === p.id).map(c => (
                  <div key={c.id} className="flex items-center gap-2">
                    <IconPicker value={c.icon} onChange={(icon) => updateCategory(c.id, { icon })} />
                    <Input 
                      value={c.name} 
                      onChange={(e) => updateCategory(c.id, { name: e.target.value })}
                      className="h-9 text-sm border-transparent hover:border-input focus:border-black"
                    />
                    <Button size="icon" variant="ghost" onClick={() => deleteCategory(c.id)} className="h-8 w-8 text-destructive hover:bg-destructive/10">
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
                {categories.filter(c => c.parentId === p.id).length === 0 && (
                   <div className="text-xs text-muted-foreground p-2">暂无子分类</div>
                )}
              </div>
            )}
          </div>
        ))}
        
        <Button onClick={handleAddParent} variant="outline" className="w-full border-dashed border-2 border-black/20 hover:border-black hover:bg-black/5 h-12">
          <Plus className="mr-2 w-4 h-4" /> 添加一级分类
        </Button>
      </div>
    </div>
  );
}
