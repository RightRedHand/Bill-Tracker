import { useMemo, useState } from 'react';
import type { Transaction, TransactionFormData } from '@/types';
import { format, parseISO, isSameMonth } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Trash2, Edit2, Filter } from 'lucide-react';
import { TransactionForm } from './TransactionForm';
import { cn } from '@/lib/utils';
import emptyStateImg from '@/assets/empty-state.jpg';

interface TransactionListProps {
  transactions: Transaction[];
  onDelete: (id: string) => void;
  onUpdate: (id: string, data: TransactionFormData) => void;
}

export function TransactionList({ transactions, onDelete, onUpdate }: TransactionListProps) {
  const [filterMonth, setFilterMonth] = useState<string>(format(new Date(), 'yyyy-MM'));
  const [filterType, setFilterType] = useState<string>('all');
  const [editingId, setEditingId] = useState<string | null>(null);

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const matchMonth = filterMonth ? t.date.startsWith(filterMonth) : true;
      const matchType = filterType === 'all' ? true : t.type === filterType;
      return matchMonth && matchType;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, filterMonth, filterType]);

  const editingTransaction = useMemo(() => 
    transactions.find(t => t.id === editingId),
    [transactions, editingId]
  );

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 bg-white p-4 rounded-lg border-2 border-black shadow-brutal-sm">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="h-4 w-4" />
          <span className="font-bold">筛选:</span>
        </div>
        <Input 
          type="month" 
          value={filterMonth} 
          onChange={(e) => setFilterMonth(e.target.value)}
          className="brutal-input w-full sm:w-auto"
        />
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="brutal-input w-full sm:w-[150px]">
            <SelectValue placeholder="类型" />
          </SelectTrigger>
          <SelectContent className="border-2 border-black shadow-brutal">
            <SelectItem value="all" className="font-medium cursor-pointer">全部类型</SelectItem>
            <SelectItem value="income" className="font-medium cursor-pointer text-income">只看收入</SelectItem>
            <SelectItem value="expense" className="font-medium cursor-pointer text-expense">只看支出</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* List */}
      <div className="bg-white border-2 border-black shadow-brutal rounded-lg overflow-hidden">
        {filteredTransactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <img 
              src={emptyStateImg} 
              alt="No Data" 
              className="w-48 h-auto mb-6 border-2 border-black shadow-brutal-sm rotate-[-2deg]"
            />
            <h3 className="text-xl font-bold font-display">暂无数据</h3>
            <p className="text-muted-foreground mt-2">该月份还没有记账记录哦</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-secondary/50 border-b-2 border-black">
                <TableRow>
                  <TableHead className="font-bold text-black">日期</TableHead>
                  <TableHead className="font-bold text-black">分类</TableHead>
                  <TableHead className="font-bold text-black">备注</TableHead>
                  <TableHead className="font-bold text-black text-right">金额</TableHead>
                  <TableHead className="font-bold text-black text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTransactions.map((t) => (
                  <TableRow key={t.id} className="hover:bg-accent/10 border-black/10">
                    <TableCell className="font-medium font-mono text-sm">
                      {format(parseISO(t.date), 'MM-dd HH:mm', { locale: zhCN })}
                    </TableCell>
                    <TableCell>
                      <span className="inline-block px-2 py-1 rounded bg-black text-white text-xs font-bold border border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,0.2)]">
                        {t.categoryName}
                      </span>
                    </TableCell>
                    <TableCell className="max-w-[150px] truncate text-muted-foreground">
                      {t.description || '-'}
                    </TableCell>
                    <TableCell className={cn(
                      "text-right font-black font-mono text-base",
                      t.type === 'income' ? 'text-income' : 'text-expense'
                    )}>
                      {t.type === 'income' ? '+' : '-'} {t.amount.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          className="h-8 w-8 hover:bg-black hover:text-white transition-colors border border-transparent hover:border-black"
                          onClick={() => setEditingId(t.id)}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          className="h-8 w-8 text-destructive hover:bg-destructive hover:text-white transition-colors border border-transparent hover:border-destructive-foreground"
                          onClick={() => {
                            if (confirm('确定要删除这条记录吗？')) {
                              onDelete(t.id);
                            }
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editingId} onOpenChange={(open) => !open && setEditingId(null)}>
        <DialogContent className="border-2 border-black shadow-brutal max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black font-display">编辑记录</DialogTitle>
          </DialogHeader>
          {editingTransaction && (
            <TransactionForm 
              initialData={editingTransaction}
              onSubmit={(data) => {
                onUpdate(editingTransaction.id, data);
                setEditingId(null);
              }}
              onCancel={() => setEditingId(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
