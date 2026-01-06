import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Drawer, DrawerContent, DrawerTrigger, DrawerClose } from '@/components/ui/drawer';
import { Delete, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CalculatorSheetProps {
  value: number;
  onChange: (value: number) => void;
  className?: string;
}

export function CalculatorSheet({ value, onChange, className }: CalculatorSheetProps) {
  const [display, setDisplay] = useState(value ? value.toString() : '');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (open && value) {
      setDisplay(value.toString());
    } else if (open && !value) {
      setDisplay('');
    }
  }, [open, value]);

  const handlePress = (key: string) => {
    if (key === 'C') {
      setDisplay('');
    } else if (key === 'backspace') {
      setDisplay(prev => prev.slice(0, -1));
    } else if (key === '=') {
      try {
        // Safe evaluation for + and - only
        // eslint-disable-next-line no-new-func
        const result = new Function(`return ${display}`)();
        setDisplay(Number(result).toFixed(2).replace(/\.00$/, ''));
      } catch (e) {
        // ignore error
      }
    } else {
      setDisplay(prev => prev + key);
    }
  };

  const handleConfirm = () => {
    try {
      // eslint-disable-next-line no-new-func
      const result = new Function(`return ${display || '0'}`)();
      onChange(Number(result));
      setOpen(false);
    } catch (e) {
      onChange(0);
      setOpen(false);
    }
  };

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>
        <div className={cn("relative cursor-pointer", className)}>
           <Input 
             readOnly 
             value={value || ''} 
             placeholder="0.00"
             className="pointer-events-none brutal-input text-lg font-bold"
           />
           <div className="absolute inset-0" />
        </div>
      </DrawerTrigger>
      <DrawerContent className="p-4 pb-8">
        <div className="flex flex-col gap-4">
          <div className="text-4xl font-black font-mono text-right p-4 bg-secondary border-2 border-black shadow-brutal-sm tracking-wider min-h-[80px] flex items-center justify-end overflow-hidden">
            {display || '0'}
          </div>
          
          <div className="grid grid-cols-4 gap-2">
            {['7', '8', '9', '+'].map(k => (
              <Button key={k} onClick={() => handlePress(k)} variant="outline" className="h-14 text-2xl font-bold brutal-btn">{k}</Button>
            ))}
            {['4', '5', '6', '-'].map(k => (
              <Button key={k} onClick={() => handlePress(k)} variant="outline" className="h-14 text-2xl font-bold brutal-btn">{k}</Button>
            ))}
            {['1', '2', '3', 'C'].map(k => (
              <Button key={k} onClick={() => handlePress(k)} variant="outline" className={cn("h-14 text-2xl font-bold brutal-btn", k === 'C' && "text-destructive border-destructive")}>{k}</Button>
            ))}
            <Button onClick={() => handlePress('.')} variant="outline" className="h-14 text-2xl font-bold brutal-btn">.</Button>
            <Button onClick={() => handlePress('0')} variant="outline" className="h-14 text-2xl font-bold brutal-btn">0</Button>
            <Button onClick={() => handlePress('backspace')} variant="outline" className="h-14 brutal-btn flex items-center justify-center"><Delete className="w-6 h-6" /></Button>
            <Button onClick={() => handlePress('=')} variant="outline" className="h-14 text-2xl font-bold brutal-btn bg-black text-white hover:bg-black/90">=</Button>
          </div>
          
          <Button onClick={handleConfirm} className="h-14 text-xl font-black brutal-btn bg-income text-white hover:bg-income/90 w-full mt-2">
            <Check className="mr-2 w-6 h-6" /> 完成
          </Button>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
