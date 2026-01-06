import { 
  Utensils, Bus, ShoppingBag, Home, Gamepad2, Briefcase, 
  TrendingUp, Gift, Coffee, Zap, Smartphone, Shirt, 
  Monitor, Car, Plane, Book, Stethoscope, MoreHorizontal,
  Music, Film, DollarSign, CreditCard, Wallet, Heart,
  Smile, Sun, Moon, Cloud, Umbrella, Key, Lock,
  MapPin, Flag, Star, Tag, Archive, Plus, Settings
} from 'lucide-react';
import { cn } from '@/lib/utils';

export const ICON_MAP: Record<string, any> = {
  Utensils, Bus, ShoppingBag, Home, Gamepad2, Briefcase, 
  TrendingUp, Gift, Coffee, Zap, Smartphone, Shirt, 
  Monitor, Car, Plane, Book, Stethoscope, MoreHorizontal,
  Music, Film, DollarSign, CreditCard, Wallet, Heart,
  Smile, Sun, Moon, Cloud, Umbrella, Key, Lock,
  MapPin, Flag, Star, Tag, Archive, Plus, Settings
};

interface DynamicIconProps {
  name: string;
  className?: string;
}

export function DynamicIcon({ name, className }: DynamicIconProps) {
  const Icon = ICON_MAP[name] || MoreHorizontal;
  return <Icon className={cn("w-6 h-6", className)} />;
}
