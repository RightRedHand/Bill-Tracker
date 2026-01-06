import { useState } from 'react';
import { useTransactions } from '@/hooks/use-transactions';
import { useCategories } from '@/hooks/use-categories';
import { Button } from '@/components/ui/button';
import { Plus, Download, Upload } from 'lucide-react';
import { exportToCSV, parseCSV } from '@/lib/csv';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { TransactionForm } from '@/components/TransactionForm';
import { SummaryCards } from '@/components/SummaryCards';
import { AnalyticsDashboard } from '@/components/AnalyticsDashboard';
import { TransactionList } from '@/components/TransactionList';
import { CategoryManager } from '@/components/CategoryManager';
import { Settings } from 'lucide-react';
import heroImg from '@/assets/hero.jpg';

export default function Home() {
  const { transactions, addTransaction, updateTransaction, deleteTransaction, importTransactions } = useTransactions();
  const { categories } = useCategories();
  const [isAddOpen, setIsAddOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f4f3f0] pb-20">
      {/* Hero Header */}
      <header className="relative w-full h-[240px] md:h-[320px] overflow-hidden border-b-4 border-black bg-black">
        <div className="absolute inset-0 opacity-80">
          <img src={heroImg} className="w-full h-full object-cover" alt="Finance Hero" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col items-center justify-end pb-12">
          <div className="absolute top-4 right-4 z-50">
          <Dialog>
            <DialogTrigger asChild>
              <Button size="icon" variant="secondary" className="brutal-btn rounded-full h-12 w-12 bg-white text-black border-2 border-black">
                <Settings className="h-6 w-6" />
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl border-4 border-black shadow-brutal max-h-[85vh] flex flex-col">
              <DialogHeader>
                <DialogTitle className="text-3xl font-black font-display">分类管理</DialogTitle>
              </DialogHeader>
              <CategoryManager />
            </DialogContent>
          </Dialog>
        </div>
        <h1 className="text-5xl md:text-7xl font-black text-white tracking-tighter font-display drop-shadow-[4px_4px_0_#000]">
            BILL TRACKER
          </h1>
          <p className="text-white/80 font-mono mt-2 bg-black/50 px-2">KEEP IT RAW. KEEP IT REAL.</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 -mt-8 relative z-10 max-w-5xl">
        
        <SummaryCards transactions={transactions} />


        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-black font-display uppercase tracking-tight">Transactions</h2>
          
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="icon"
              className="brutal-btn bg-white"
              onClick={() => exportToCSV(transactions)}
              title="导出 CSV"
            >
              <Download className="h-4 w-4" />
            </Button>
            <div className="relative">
               <input
                type="file"
                accept=".csv"
                className="absolute inset-0 opacity-0 cursor-pointer"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    try {
                      const data = await parseCSV(file);
                      if (data.length > 0) {
                        const fullData = data.map(d => {
                          const match = categories.find(c => c.name === d.categoryName && c.type === d.type);
                          return {
                             ...d,
                             id: crypto.randomUUID(),
                             createdAt: Date.now(),
                             categoryId: match?.id || 'imported',
                             categoryName: d.categoryName,
                             parentCategoryId: match?.parentId,
                             parentCategoryName: match?.parentId ? categories.find(p => p.id === match.parentId)?.name : undefined
                          };
                        });
                        importTransactions(fullData as any);
                      } else {
                        toast.error('未找到有效数据');
                      }
                    } catch (err) {
                      console.error(err);
                      toast.error('CSV 解析失败');
                    }
                    e.target.value = ''; // Reset input
                  }
                }}
              />
              <Button 
                variant="outline" 
                size="icon"
                className="brutal-btn bg-white"
                title="导入 CSV"
              >
                <Upload className="h-4 w-4" />
              </Button>
            </div>
          </div>
          
          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="brutal-btn bg-black text-white hover:bg-black/80 h-12 px-6 rounded-none text-lg">
                <Plus className="mr-2 h-6 w-6" /> 记一笔
              </Button>
            </DialogTrigger>
            <DialogContent className="w-screen h-screen max-w-none max-h-none p-0 border-none rounded-none sm:border-4 sm:border-black sm:shadow-brutal sm:w-[480px] sm:h-[800px] sm:rounded-lg sm:max-h-[90vh] bg-white overflow-hidden flex flex-col">
              <DialogHeader className="sr-only">
                <DialogTitle>记一笔</DialogTitle>
              </DialogHeader>
              <TransactionForm 
                onSubmit={(data) => {
                  addTransaction(data);
                  setIsAddOpen(false);
                }}
                onCancel={() => setIsAddOpen(false)}
                initialData={{
                  type: 'expense',
                  amount: 0,
                  date: new Date().toISOString(),
                  categoryId: '',
                  categoryName: '',
                  description: ''
                }}
              />
            </DialogContent>
          </Dialog>
        </div>

        <TransactionList 
          transactions={transactions}
          onDelete={deleteTransaction}
          onUpdate={updateTransaction}
        />
        
        <div className="my-8">
          <h2 className="text-3xl font-black font-display uppercase tracking-tight mb-4">Analytics</h2>
          <AnalyticsDashboard transactions={transactions} />
        </div>
      </main>

      <footer className="text-center py-8 text-muted-foreground text-sm font-mono mt-12 border-t-2 border-black/10">
        <p>BUILT WITH ANYGEN • NEO-BRUTALISM EDITION</p>
      </footer>
    </div>
  );
}
