import type { Category } from '@/types';
import { nanoid } from 'nanoid';

// Helper to create category
const createCat = (name: string, icon: string, type: 'income' | 'expense', parentId?: string): Category => ({
  id: nanoid(),
  name,
  icon,
  type,
  parentId
});

export const DEFAULT_ICONS = [
  'Utensils', 'Bus', 'ShoppingBag', 'Home', 'Gamepad2', 'Briefcase', 
  'TrendingUp', 'Gift', 'Coffee', 'Zap', 'Smartphone', 'Shirt', 
  'Monitor', 'Car', 'Plane', 'Book', 'Stethoscope', 'MoreHorizontal'
];

export const generateDefaultCategories = (): Category[] => {
  const categories: Category[] = [];

  // --- Expense ---
  const food = createCat('餐饮', 'Utensils', 'expense');
  categories.push(food);
  categories.push(createCat('早餐', 'Coffee', 'expense', food.id));
  categories.push(createCat('午餐', 'Utensils', 'expense', food.id));
  categories.push(createCat('晚餐', 'Utensils', 'expense', food.id));
  categories.push(createCat('饮料', 'Coffee', 'expense', food.id));

  const transport = createCat('交通', 'Bus', 'expense');
  categories.push(transport);
  categories.push(createCat('地铁/公交', 'Bus', 'expense', transport.id));
  categories.push(createCat('打车', 'Car', 'expense', transport.id));
  categories.push(createCat('差旅', 'Plane', 'expense', transport.id));

  const shopping = createCat('购物', 'ShoppingBag', 'expense');
  categories.push(shopping);
  categories.push(createCat('服饰', 'Shirt', 'expense', shopping.id));
  categories.push(createCat('数码', 'Monitor', 'expense', shopping.id));
  categories.push(createCat('日用', 'ShoppingBag', 'expense', shopping.id));

  const housing = createCat('居住', 'Home', 'expense');
  categories.push(housing);
  categories.push(createCat('房租', 'Home', 'expense', housing.id));
  categories.push(createCat('水电网', 'Zap', 'expense', housing.id));

  const entertainment = createCat('娱乐', 'Gamepad2', 'expense');
  categories.push(entertainment);
  categories.push(createCat('游戏', 'Gamepad2', 'expense', entertainment.id));
  categories.push(createCat('电影', 'Monitor', 'expense', entertainment.id));

  // --- Income ---
  const work = createCat('职业', 'Briefcase', 'income');
  categories.push(work);
  categories.push(createCat('工资', 'Briefcase', 'income', work.id));
  categories.push(createCat('奖金', 'Gift', 'income', work.id));

  const investment = createCat('理财', 'TrendingUp', 'income');
  categories.push(investment);

  const other = createCat('其他', 'MoreHorizontal', 'income');
  categories.push(other);

  return categories;
};
