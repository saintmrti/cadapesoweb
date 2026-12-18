import type { IconName } from './icons';

export type Kind = 'gasto' | 'ingreso';

export interface Category {
  id: string;
  name: string;
  icon: IconName;
  kind: Kind;
  goalPct?: number;
  /** Example amount prefilled in the demo form so a visitor can save without typing. */
  example?: number;
}

export interface Movement {
  id: string;
  categoryId: string;
  description: string;
  amount: number;
  day: string;
  kind: Kind;
}

export interface DemoState {
  budget: number;
  movements: Movement[];
  hidden: boolean;
}

export const PERIOD = {
  name: 'Quincena 2 · Diciembre',
  range: '16 – 31 dic',
  today: '21 dic',
  dayIndex: 6,
  days: 16,
  owner: 'Ana',
};

export const CATEGORIES: Category[] = [
  { id: 'comida', name: 'Comida', icon: 'utensils', kind: 'gasto', goalPct: 8, example: 180 },
  { id: 'transporte', name: 'Transporte', icon: 'bus', kind: 'gasto', goalPct: 10, example: 120 },
  { id: 'super', name: 'Súper', icon: 'shopping-cart', kind: 'gasto', goalPct: 25, example: 680 },
  { id: 'salidas', name: 'Salidas', icon: 'ticket', kind: 'gasto', goalPct: 2, example: 160 },
  { id: 'salud', name: 'Salud', icon: 'heart-pulse', kind: 'gasto', goalPct: 5 },
  { id: 'sueldo', name: 'Sueldo', icon: 'wallet', kind: 'ingreso' },
];

export const QUICK_IDS = ['comida', 'transporte', 'super', 'salidas'];

const INITIAL_MOVEMENTS: Movement[] = [
  { id: 'm7', categoryId: 'comida', description: 'Café', amount: 75, day: '21 dic', kind: 'gasto' },
  { id: 'm6', categoryId: 'transporte', description: 'Viaje en taxi', amount: 185, day: '20 dic', kind: 'gasto' },
  { id: 'm5', categoryId: 'salidas', description: 'Cine', amount: 310, day: '19 dic', kind: 'gasto' },
  { id: 'm4', categoryId: 'salud', description: 'Farmacia', amount: 400, day: '18 dic', kind: 'gasto' },
  { id: 'm3', categoryId: 'comida', description: 'Tacos', amount: 240, day: '18 dic', kind: 'gasto' },
  { id: 'm2', categoryId: 'transporte', description: 'Gasolina', amount: 650, day: '17 dic', kind: 'gasto' },
  { id: 'm1', categoryId: 'super', description: 'Despensa', amount: 1280, day: '16 dic', kind: 'gasto' },
  { id: 'm0', categoryId: 'sueldo', description: 'Sueldo de la quincena', amount: 14500, day: '16 dic', kind: 'ingreso' },
];

export function initialState(): DemoState {
  return { budget: 12000, movements: INITIAL_MOVEMENTS.map((m) => ({ ...m })), hidden: false };
}

export function category(id: string): Category {
  const found = CATEGORIES.find((c) => c.id === id);
  if (!found) throw new Error(`Unknown category ${id}`);
  return found;
}

export function spent(state: DemoState): number {
  return state.movements.filter((m) => m.kind === 'gasto').reduce((sum, m) => sum + m.amount, 0);
}

export function received(state: DemoState): number {
  return state.movements.filter((m) => m.kind === 'ingreso').reduce((sum, m) => sum + m.amount, 0);
}

export function remaining(state: DemoState): number {
  return state.budget - spent(state);
}

export function availableShare(state: DemoState): number {
  return remaining(state) / state.budget;
}

export function spentIn(state: DemoState, categoryId: string): number {
  return state.movements
    .filter((m) => m.kind === 'gasto' && m.categoryId === categoryId)
    .reduce((sum, m) => sum + m.amount, 0);
}

export interface GoalRow {
  category: Category;
  goal: number;
  spent: number;
  share: number;
}

export function goalRows(state: DemoState): GoalRow[] {
  return CATEGORIES.filter((c) => c.goalPct).map((c) => {
    const goal = (state.budget * (c.goalPct ?? 0)) / 100;
    const used = spentIn(state, c.id);
    return { category: c, goal, spent: used, share: used / goal };
  });
}

export interface Slice {
  category: Category;
  amount: number;
  share: number;
}

export function slices(state: DemoState): Slice[] {
  const total = spent(state);
  return CATEGORIES.filter((c) => c.kind === 'gasto')
    .map((c) => ({ category: c, amount: spentIn(state, c.id), share: total ? spentIn(state, c.id) / total : 0 }))
    .filter((s) => s.amount > 0)
    .sort((a, b) => b.amount - a.amount);
}

let sequence = 0;

export function addExpense(state: DemoState, categoryId: string, amount: number, description?: string): DemoState {
  sequence += 1;
  const movement: Movement = {
    id: `n${sequence}`,
    categoryId,
    description: description?.trim() || category(categoryId).name,
    amount,
    day: 'Hoy',
    kind: category(categoryId).kind,
  };
  return { ...state, movements: [movement, ...state.movements] };
}

export function money(value: number, options: { sign?: boolean } = {}): string {
  const abs = Math.abs(value);
  const hasCents = Math.round(abs * 100) % 100 !== 0;
  const digits = abs.toLocaleString('es-MX', {
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: 2,
  });
  const prefix = value < 0 ? '-' : options.sign && value > 0 ? '+' : '';
  return `${prefix}$${digits}`;
}

export function percent(share: number): string {
  return `${Math.round(share * 100)}%`;
}

export type Person = 'ana' | 'luis';

export interface SharedExpense {
  id: string;
  description: string;
  amount: number;
  paidBy: Person;
}

export interface Split {
  id: string;
  label: string;
  ana: number;
  luis: number;
}

export const SPLITS: Split[] = [
  { id: 'mitad', label: '50 / 50', ana: 50, luis: 50 },
  { id: 'proporcional', label: '40 / 60', ana: 40, luis: 60 },
];

export const PEOPLE: Record<Person, string> = { ana: 'Ana', luis: 'Luis' };

export const SHARED_EXPENSES: SharedExpense[] = [
  { id: 's1', description: 'Súper de la semana', amount: 1800, paidBy: 'ana' },
  { id: 's2', description: 'Renta', amount: 9000, paidBy: 'luis' },
  { id: 's3', description: 'Luz', amount: 420, paidBy: 'ana' },
  { id: 's4', description: 'Cena de aniversario', amount: 640, paidBy: 'ana' },
];

export const SHARED_EXTRAS: SharedExpense[] = [
  { id: 'x1', description: 'Gasolina', amount: 700, paidBy: 'luis' },
  { id: 'x2', description: 'Farmacia', amount: 380, paidBy: 'ana' },
  { id: 'x3', description: 'Internet', amount: 599, paidBy: 'luis' },
];

export interface Settlement {
  from: Person;
  to: Person;
  amount: number;
  total: number;
}

export function shareOf(expense: SharedExpense, split: Split, person: Person): number {
  return Math.round((expense.amount * split[person]) / 100);
}

export function settle(expenses: SharedExpense[], split: Split): Settlement {
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  const anaPaid = expenses.filter((e) => e.paidBy === 'ana').reduce((sum, e) => sum + e.amount, 0);
  const anaShare = expenses.reduce((sum, e) => sum + shareOf(e, split, 'ana'), 0);
  const balance = anaPaid - anaShare;
  return balance < 0
    ? { from: 'ana', to: 'luis', amount: -balance, total }
    : { from: 'luis', to: 'ana', amount: balance, total };
}
