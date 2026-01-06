import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Delete, Calendar, Paperclip, Wallet } from 'lucide-react';
import { useState, useEffect } from 'react';
import { format } from 'date-fns';

interface TransactionKeypadProps {
  value: number;
  onChange: (value: number) => void;
  onSubmit: () => void;
  onDateClick: () => void;
  date: Date;
  type: 'income' | 'expense';
}

export function TransactionKeypad({ value, onChange, onSubmit, onDateClick, date, type }: TransactionKeypadProps) {
  const [display, setDisplay] = useState(value ? value.toString() : '0');
  const [expression, setExpression] = useState(''); // To track "100 + " state

  // Sync internal display if external value changes drastically (e.g. reset)
  useEffect(() => {
    if (value === 0 && display !== '0' && !expression) {
       setDisplay('0');
    }
  }, [value]);

  const handlePress = (key: string) => {
    if (key === 'backspace') {
      setDisplay(prev => {
        if (prev.length <= 1) return '0';
        return prev.slice(0, -1);
      });
      return;
    }

    if (['+', '-', '*', '/'].includes(key)) {
      // Operator
      try {
        // Calculate current result if there's a pending operation?
        // Simple logic: display is current number. 
        // If we hit +, we save current display + operator.
        // For simplicity, let's just use string eval logic carefully or simple accumulator.
        // Let's stick to a string builder approach but display the *current input* primarily.
        
        // Better approach for visual feedback: "100 +"
        setExpression(display + ' ' + key + ' ');
        setDisplay('0');
      } catch (e) {}
      return;
    }

    if (key === '=') {
      try {
        if (!expression) return; // Nothing to calc
        // eslint-disable-next-line no-new-func
        const result = new Function(`return ${expression + display}`)();
        const final = Number(result).toFixed(2).replace(/\.00$/, '');
        setDisplay(final);
        setExpression('');
        onChange(Number(final));
      } catch (e) {
        setDisplay('Error');
        setExpression('');
      }
      return;
    }

    if (key === 'OK') {
      // If there is a pending expression, calculate it first
      if (expression) {
         try {
            // eslint-disable-next-line no-new-func
            const result = new Function(`return ${expression + display}`)();
            const final = Number(result);
            onChange(final);
            setExpression('');
            // Then submit? Or just update value?
            // Usually OK means "Done".
            // Let's update value then submit.
            // We need to wait for state update? 
            // Better to pass the calculated value directly to submit if we could.
            // For now, let's just calc and set.
            setDisplay(final.toString());
            // Delay submit slightly or expect parent to read 'value'?
            // Parent reads 'value' prop. We called onChange.
            // We should execute onSubmit.
            // But onChange is async? No, usually sync in React state but batched.
            // Let's trust the calc result.
             // Actually, the parent uses the value from state.
             // We should call onChange(final) then onSubmit().
             onSubmit(); 
         } catch(e) {}
      } else {
        onChange(Number(display));
        onSubmit();
      }
      return;
    }

    if (key === '.') {
      if (display.includes('.')) return;
      setDisplay(prev => prev + '.');
      return;
    }

    // Numbers
    setDisplay(prev => {
      if (prev === '0' || prev === 'Error') return key;
      return prev + key;
    });
  };

  // Sync changes to parent whenever display updates (if no expression pending)
  useEffect(() => {
    if (!expression) {
      onChange(Number(display));
    }
  }, [display, expression, onChange]);

  const numBtnClass = "h-14 text-2xl font-bold bg-white border-2 border-transparent hover:border-black/10 hover:bg-gray-50 active:bg-gray-100 rounded-lg transition-all";
  const opBtnClass = "h-14 text-xl font-bold bg-gray-100 border-2 border-transparent hover:border-black/10 hover:bg-gray-200 rounded-lg";
  const actionBtnClass = cn(
    "h-[120px] text-xl font-black rounded-lg shadow-brutal-sm transition-all active:translate-y-1 active:shadow-none border-2 border-black text-white flex flex-col items-center justify-center gap-1",
    type === 'expense' ? "bg-expense" : "bg-income"
  );

  return (
    <div className="flex flex-col bg-gray-50 border-t-2 border-black/10 pb-safe">
      {/* Aux Bar */}
      <div className="flex items-center gap-2 px-4 py-2 border-b border-gray-200 overflow-x-auto">
        <Button variant="outline" size="sm" onClick={onDateClick} className="rounded-full border-black/10 text-xs font-bold gap-1 h-8 bg-white whitespace-nowrap">
           <Calendar className="w-3 h-3" />
           {format(date, 'MM/dd')}
        </Button>
        <Button variant="outline" size="sm" className="rounded-full border-black/10 text-xs font-bold gap-1 h-8 bg-white whitespace-nowrap text-muted-foreground">
           <Wallet className="w-3 h-3" />
           账户
        </Button>
         <Button variant="outline" size="sm" className="rounded-full border-black/10 text-xs font-bold gap-1 h-8 bg-white whitespace-nowrap text-muted-foreground">
           <Paperclip className="w-3 h-3" />
           附件
        </Button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-4 gap-2 p-2">
         {/* Row 1 */}
         <Button onClick={() => handlePress('7')} className={numBtnClass}>7</Button>
         <Button onClick={() => handlePress('8')} className={numBtnClass}>8</Button>
         <Button onClick={() => handlePress('9')} className={numBtnClass}>9</Button>
         <Button onClick={() => handlePress('backspace')} className={opBtnClass}><Delete className="w-6 h-6" /></Button>

         {/* Row 2 */}
         <Button onClick={() => handlePress('4')} className={numBtnClass}>4</Button>
         <Button onClick={() => handlePress('5')} className={numBtnClass}>5</Button>
         <Button onClick={() => handlePress('6')} className={numBtnClass}>6</Button>
         <Button onClick={() => handlePress('+')} className={opBtnClass}>+</Button>

         {/* Row 3 */}
         <Button onClick={() => handlePress('1')} className={numBtnClass}>1</Button>
         <Button onClick={() => handlePress('2')} className={numBtnClass}>2</Button>
         <Button onClick={() => handlePress('3')} className={numBtnClass}>3</Button>
         <Button onClick={() => handlePress('-')} className={opBtnClass}>-</Button>

         {/* Row 4 */}
         <Button onClick={() => handlePress('.')} className={numBtnClass}>.</Button>
         <Button onClick={() => handlePress('0')} className={numBtnClass}>0</Button>
         
         {/* Big OK Button spanning 2 rows? Or just standard? 
             The layout in screenshot:
             Right col has Backspace, then maybe +/- keys.
             Bottom right is a big "OK" button? Or "Done"?
             Let's make the last column: Backspace, +, -, OK (height 2x?)
             
             Let's try a different grid for the right column.
         */}
         <div className="col-start-3 row-start-4">
             {/* Use the '.' slot for '00' maybe? No standard is . 0 OK */}
         </div>
      </div>
      
      {/* Absolute Overlay for better layout to match screenshot more closely? 
          Actually, let's use a standard 4x4 grid but merge cells if needed.
          
          Col 1-3: Numbers
          Col 4: Ops + OK
      */}
    </div>
  );
}

// Re-implementing with a cleaner grid to match standard financial keyboards
export function TransactionKeypadV2({ value, onChange, onSubmit, onDateClick, date, type }: TransactionKeypadProps) {
  const [display, setDisplay] = useState('0');
  const [expression, setExpression] = useState(''); 

  useEffect(() => {
     // If value is 0 and we aren't typing, reset.
     if (value === 0 && !expression && display !== '0') setDisplay('0');
  }, [value]);

  const updateVal = (val: number) => onChange(val);

  const onKey = (k: string) => {
    if (k === 'DEL') {
      setDisplay(prev => prev.length > 1 ? prev.slice(0, -1) : '0');
      return;
    }
    if (k === 'OK') {
      if (expression) {
         try {
           // eslint-disable-next-line no-new-func
           const res = new Function(`return ${expression + display}`)();
           updateVal(Number(res));
           setExpression('');
           setDisplay(String(res));
           setTimeout(onSubmit, 0);
         } catch(e) {}
      } else {
        updateVal(Number(display));
        onSubmit();
      }
      return;
    }
    if (['+','-','*','/'].includes(k)) {
       setExpression(display + k);
       setDisplay('0');
       return;
    }
    if (k === '.') {
      if (!display.includes('.')) setDisplay(d => d + '.');
      return;
    }
    // Num
    setDisplay(prev => prev === '0' ? k : prev + k);
  };

  // Sync to parent
  useEffect(() => {
    if (!expression) updateVal(Number(display));
  }, [display]);


  const btnBase = "active:scale-95 transition-transform flex items-center justify-center text-xl font-bold bg-white rounded-lg shadow-sm border border-b-4 border-gray-200 active:border-b-0 active:translate-y-1 h-[60px]";
  const opBtn = "bg-gray-100 text-black";
  const okBtn = type === 'expense' ? "bg-expense text-white border-expense/50" : "bg-income text-white border-income/50";

  return (
    <div className="flex flex-col bg-gray-50 pb-safe pt-2">
       {/* Toolbar */}
       <div className="flex items-center gap-3 px-4 py-2 overflow-x-auto no-scrollbar">
          <button onClick={onDateClick} className="flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-full border border-gray-200 text-sm font-bold shadow-sm whitespace-nowrap">
            <Calendar className="w-4 h-4" />
            {format(date, 'MM月dd日')}
          </button>
          <button className="flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-full border border-gray-200 text-sm font-bold shadow-sm whitespace-nowrap text-muted-foreground">
            <Wallet className="w-4 h-4" />
            账户
          </button>
           <button className="flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-full border border-gray-200 text-sm font-bold shadow-sm whitespace-nowrap text-muted-foreground">
            <Paperclip className="w-4 h-4" />
            图片
          </button>
       </div>

       {/* Keypad Grid */}
       <div className="flex p-2 gap-2">
          {/* Numbers Area (3x4) */}
          <div className="grid grid-cols-3 gap-2 flex-1">
             {[1,2,3,4,5,6,7,8,9].map(n => (
               <button key={n} onClick={() => onKey(String(n))} className={btnBase}>{n}</button>
             ))}
             <button onClick={() => onKey('.')} className={btnBase}>.</button>
             <button onClick={() => onKey('0')} className={btnBase}>0</button>
             <button onClick={() => onKey('DEL')} className={btnBase}><Delete className="w-6 h-6" /></button>
          </div>

          {/* Ops Area (1x4) */}
          <div className="flex flex-col gap-2 w-[25%]">
             <button onClick={() => onKey('+')} className={cn(btnBase, opBtn, "h-full")}>+</button>
             <button onClick={() => onKey('-')} className={cn(btnBase, opBtn, "h-full")}>-</button>
             <button onClick={() => onKey('OK')} className={cn(btnBase, okBtn, "h-[130px] text-lg")}>完成</button>
          </div>
       </div>
    </div>
  );
}
