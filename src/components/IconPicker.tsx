import { DynamicIcon, ICON_MAP } from './DynamicIcon';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { useState } from 'react';

interface IconPickerProps {
  value: string;
  onChange: (icon: string) => void;
}

export function IconPicker({ value, onChange }: IconPickerProps) {
  const [open, setOpen] = useState(false);
  const iconNames = Object.keys(ICON_MAP);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="h-12 w-12 p-0 rounded-lg border-2 border-black shadow-brutal-sm">
           <DynamicIcon name={value} className="w-6 h-6" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md max-h-[80vh] flex flex-col p-6 border-4 border-black shadow-brutal">
        <h3 className="text-lg font-bold mb-4">选择图标</h3>
        <ScrollArea className="flex-1 pr-4">
          <div className="grid grid-cols-6 gap-2">
            {iconNames.map(name => (
              <button
                key={name}
                type="button"
                onClick={() => {
                  onChange(name);
                  setOpen(false);
                }}
                className={cn(
                  "flex items-center justify-center p-2 rounded hover:bg-black/10 transition-colors",
                  value === name && "bg-black text-white"
                )}
                title={name}
              >
                <DynamicIcon name={name} className="w-6 h-6" />
              </button>
            ))}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
