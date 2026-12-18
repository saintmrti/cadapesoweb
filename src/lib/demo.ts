/** Sample data for the hero phone. Names, icons and rules match the app. */

export interface Category {
  id: string;
  name: string;
  icon: string;
  spent: number;
}

export interface DemoState {
  budget: number;
  hidden: boolean;
  categories: Category[];
}

export interface Period {
  name: string;
  start: string;
  end: string;
  today: string;
}

const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const SHORTCUT_COUNT = 4;

export function initialState(): DemoState {
  return {
    budget: 12000,
    hidden: false,
    categories: [
      { id: 'comida', name: 'Comida', icon: '🍔', spent: 2155 },
      { id: 'transporte', name: 'Transporte', icon: '🚌', spent: 720 },
      { id: 'casa', name: 'Casa', icon: '🏠', spent: 530 },
      { id: 'regalos', name: 'Regalos', icon: '🎁', spent: 350 },
      { id: 'salidas', name: 'Salidas y lujos', icon: '🎉', spent: 0 },
      { id: 'salud', name: 'Salud e Higiene', icon: '💊', spent: 0 },
      { id: 'ropa', name: 'Ropa', icon: '👕', spent: 0 },
      { id: 'mascotas', name: 'Mascotas', icon: '🐾', spent: 0 },
    ],
  };
}

export function remaining(state: DemoState): number {
  return state.budget - state.categories.reduce((sum, category) => sum + category.spent, 0);
}

export function addExpense(state: DemoState, categoryId: string, amount: number): DemoState {
  return {
    ...state,
    categories: state.categories.map((category) =>
      category.id === categoryId ? { ...category, spent: category.spent + amount } : category,
    ),
  };
}

/** The app offers the four categories with the most spending. */
export function shortcuts(state: DemoState): Category[] {
  return state.categories.toSorted((a, b) => b.spent - a.spent).slice(0, SHORTCUT_COUNT);
}

export function amountText(value: number): string {
  const hasCents = Math.round(value * 100) % 100 !== 0;
  return value.toLocaleString('es-MX', { minimumFractionDigits: hasCents ? 2 : 0, maximumFractionDigits: 2 });
}

export function currentPeriod(now: Date): Period {
  const [year, month, day] = [now.getFullYear(), now.getMonth(), now.getDate()];
  const firstHalf = day <= 15;
  const lastDay = new Date(year, month + 1, 0).getDate();
  const label = (d: number) => `${d} ${MONTHS[month].slice(0, 3)} ${year}`;
  return {
    name: `${firstHalf ? '1.ª' : '2.ª'} quincena · ${MONTHS[month]}`,
    start: label(firstHalf ? 1 : 16),
    end: label(firstHalf ? 15 : lastDay),
    today: [day, month + 1].map((n) => String(n).padStart(2, '0')).join('/') + `/${year}`,
  };
}
