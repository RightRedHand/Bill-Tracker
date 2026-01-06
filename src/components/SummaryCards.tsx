import type { Transaction } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowDownIcon, ArrowUpIcon, WalletIcon } from 'lucide-react';

interface SummaryCardsProps {
  transactions: Transaction[];
}

export function SummaryCards({ transactions }: SummaryCardsProps) {
  const income = transactions
    .filter(t => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);

  const expense = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);

  const balance = income - expense;

  return (
    <div className="grid gap-4 md:grid-cols-3 mb-8">
      <Card className="brutal-card bg-white">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">总余额</CardTitle>
          <WalletIcon className="h-6 w-6 text-black" strokeWidth={2.5} />
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-black font-display tracking-tight">¥ {balance.toFixed(2)}</div>
        </CardContent>
      </Card>

      <Card className="brutal-card bg-[#e6fff5] border-income">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-bold uppercase tracking-wider text-income-foreground/80">本月收入</CardTitle>
          <ArrowUpIcon className="h-6 w-6 text-income" strokeWidth={3} />
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-black font-display tracking-tight text-income">¥ {income.toFixed(2)}</div>
        </CardContent>
      </Card>

      <Card className="brutal-card bg-[#fff0f0] border-expense">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-bold uppercase tracking-wider text-expense-foreground/80">本月支出</CardTitle>
          <ArrowDownIcon className="h-6 w-6 text-expense" strokeWidth={3} />
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-black font-display tracking-tight text-expense">¥ {expense.toFixed(2)}</div>
        </CardContent>
      </Card>
    </div>
  );
}
