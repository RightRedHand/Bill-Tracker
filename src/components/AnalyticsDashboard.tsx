import { useState, useMemo } from 'react';
import type { Transaction } from '@/types';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { format, parseISO, startOfMonth, endOfMonth, startOfYear, endOfYear, isWithinInterval } from 'date-fns';

interface AnalyticsDashboardProps {
  transactions: Transaction[];
}

// Colors for charts
const COLORS = [
  '#000000', // Black
  '#00E08F', // Mint (Income)
  '#FF5E5E', // Coral (Expense)
  '#FFD700', // Gold
  '#8A2BE2', // Violet
  '#FF4500', // OrangeRed
  '#1E90FF', // DodgerBlue
  '#32CD32', // LimeGreen
];

export function AnalyticsDashboard({ transactions }: AnalyticsDashboardProps) {
  const [year, setYear] = useState<string>(format(new Date(), 'yyyy'));
  const [month, setMonth] = useState<string>(format(new Date(), 'MM'));
  const [period, setPeriod] = useState<'month' | 'year'>('month');
  const [type, setType] = useState<'expense' | 'income'>('expense');
  const [drillParentId, setDrillParentId] = useState<string | null>(null);

  // Filter Data by Time and Type
  const filteredData = useMemo(() => {
    let start, end;
    const date = new Date(parseInt(year), parseInt(month) - 1);

    if (period === 'month') {
      start = startOfMonth(date);
      end = endOfMonth(date);
    } else {
      start = startOfYear(date);
      end = endOfYear(date);
    }

    return transactions.filter(t => {
      if (t.type !== type) return false;
      const tDate = parseISO(t.date);
      return isWithinInterval(tDate, { start, end });
    });
  }, [transactions, year, month, period, type]);

  // Aggregate Data
  const chartData = useMemo(() => {
    const map = new Map<string, { id: string, name: string, value: number }>();

    filteredData.forEach(t => {
      // Logic for grouping
      let key = '';
      let name = '';
      let id = '';

      if (drillParentId) {
        // Level 2: Show children of selected parent
        // Only include if this transaction belongs to the drillParentId
        if (t.parentCategoryId === drillParentId || (t.categoryId === drillParentId && !t.parentCategoryId)) {
             // If t is the parent itself or a child
             if (t.parentCategoryId === drillParentId) {
                key = t.categoryId;
                name = t.categoryName;
                id = t.categoryId;
             } else {
               // Transaction on the parent itself
                key = t.categoryId;
                name = t.categoryName + ' (其他)';
                id = t.categoryId;
             }
        } else {
          return; // Skip
        }
      } else {
        // Level 1: Show Parents
        if (t.parentCategoryId) {
          key = t.parentCategoryId;
          name = t.parentCategoryName || 'Unknown';
          id = t.parentCategoryId;
        } else {
          // It's a root category
          key = t.categoryId;
          name = t.categoryName;
          id = t.categoryId;
        }
      }
      
      const existing = map.get(key);
      map.set(key, { id, name, value: (existing?.value || 0) + t.amount });
    });

    return Array.from(map.values()).sort((a, b) => b.value - a.value);
  }, [filteredData, drillParentId]);

  const totalAmount = useMemo(() => chartData.reduce((acc, cur) => acc + cur.value, 0), [chartData]);

  const handleDrillDown = (data: any) => {
    if (!drillParentId && data && data.id) {
       // Check if this category has children or is a group? 
       // In our logic, if we are at L1, data.id IS the parentId (or root id).
       // We can drill down.
       setDrillParentId(data.id);
    }
  };

  return (
    <div className="space-y-6 mb-8">
      {/* Controls */}
      <div className="flex flex-wrap gap-4 bg-white p-4 border-2 border-black shadow-brutal rounded-lg items-center justify-between">
        <div className="flex gap-2">
           <Select value={type} onValueChange={(v: any) => { setType(v); setDrillParentId(null); }}>
            <SelectTrigger className="w-[100px] border-2 border-black font-bold">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="expense">支出</SelectItem>
              <SelectItem value="income">收入</SelectItem>
            </SelectContent>
          </Select>

          <Select value={period} onValueChange={(v: any) => { setPeriod(v); setDrillParentId(null); }}>
            <SelectTrigger className="w-[100px] border-2 border-black font-bold">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="month">月视图</SelectItem>
              <SelectItem value="year">年视图</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-2 items-center">
           <Select value={year} onValueChange={setYear}>
            <SelectTrigger className="w-[100px] border-black">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Array.from({ length: 5 }).map((_, i) => {
                const y = (new Date().getFullYear() - i).toString();
                return <SelectItem key={y} value={y}>{y}年</SelectItem>;
              })}
            </SelectContent>
          </Select>

          {period === 'month' && (
            <Select value={month} onValueChange={setMonth}>
              <SelectTrigger className="w-[80px] border-black">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: 12 }).map((_, i) => {
                  const m = (i + 1).toString().padStart(2, '0');
                  return <SelectItem key={m} value={m}>{m}月</SelectItem>;
                })}
              </SelectContent>
            </Select>
          )}
        </div>
      </div>

      {/* Summary */}
      <div className="text-center py-4 bg-black text-white shadow-brutal rounded-lg">
        <h3 className="text-lg font-bold uppercase opacity-80">{period === 'month' ? `${month}月` : `${year}年`} 总{type === 'expense' ? '支出' : '收入'}</h3>
        <p className="text-4xl font-black font-mono">¥ {totalAmount.toFixed(2)}</p>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <Card className="border-2 border-black shadow-brutal">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="font-bold">占比分析</CardTitle>
            {drillParentId && (
              <Button size="sm" variant="outline" onClick={() => setDrillParentId(null)} className="h-8">
                <ArrowLeft className="w-4 h-4 mr-1" /> 返回一级
              </Button>
            )}
          </CardHeader>
          <CardContent className="h-[300px]">
            {chartData.length > 0 ? (
               <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                    onClick={handleDrillDown}
                    cursor="pointer"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="#000" strokeWidth={2} />
                    ))}
                  </Pie>
                  <RechartsTooltip contentStyle={{ border: '2px solid black', borderRadius: '4px', boxShadow: '4px 4px 0 0 #000' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground">暂无数据</div>
            )}
          </CardContent>
        </Card>

        {/* Bar Chart */}
        <Card className="border-2 border-black shadow-brutal">
          <CardHeader>
             <CardTitle className="font-bold">排行分析</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
             {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                  <XAxis type="number" hide />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    width={80} 
                    tick={{ fontSize: 12, fontWeight: 'bold' }} 
                    interval={0}
                  />
                  <RechartsTooltip cursor={{ fill: '#f4f4f5' }} contentStyle={{ border: '2px solid black', borderRadius: '4px' }} />
                  <Bar dataKey="value" onClick={handleDrillDown} cursor="pointer" radius={[0, 4, 4, 0]} barSize={20}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="#000" strokeWidth={1} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground">暂无数据</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
