import { icon } from './icons';
import {
  PEOPLE,
  SHARED_EXPENSES,
  SHARED_EXTRAS,
  SPLITS,
  money,
  settle,
  shareOf,
  type SharedExpense,
  type Split,
} from './demo';

export interface CoupleState {
  splitId: string;
  expenses: SharedExpense[];
}

export function initialCouple(): CoupleState {
  return { splitId: SPLITS[0].id, expenses: SHARED_EXPENSES.map((e) => ({ ...e })) };
}

export function currentSplit(state: CoupleState): Split {
  return SPLITS.find((s) => s.id === state.splitId) ?? SPLITS[0];
}

export function nextExtra(state: CoupleState): SharedExpense | undefined {
  return SHARED_EXTRAS.find((extra) => !state.expenses.some((e) => e.id === extra.id));
}

export function addExtra(state: CoupleState): CoupleState {
  const extra = nextExtra(state);
  return extra ? { ...state, expenses: [...state.expenses, { ...extra }] } : state;
}

function expenseRow(expense: SharedExpense, split: Split, fresh: boolean): string {
  return `<li class="${fresh ? 'toast-in ' : ''}grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 border-t border-ink/10 py-3.5 first:border-0 first:pt-0">
    <p class="text-[16px] font-semibold leading-tight">${expense.description}</p>
    <p class="text-right text-[16px] font-bold">${money(expense.amount)}</p>
    <p class="text-[13px] text-muted">Pagó ${PEOPLE[expense.paidBy]}</p>
    <p class="text-right text-[13px] text-muted">Ana ${money(shareOf(expense, split, 'ana'))} · Luis ${money(shareOf(expense, split, 'luis'))}</p>
  </li>`;
}

export function coupleLedger(state: CoupleState, freshId?: string): string {
  const split = currentSplit(state);
  return state.expenses.map((e) => expenseRow(e, split, e.id === freshId)).join('');
}

export function coupleResult(state: CoupleState): string {
  const result = settle(state.expenses, currentSplit(state));
  return `
    <p class="text-[28px] font-extrabold leading-[1.1] tracking-[-0.025em] text-balance md:text-[34px]">
      ${PEOPLE[result.from]} transfiere a ${PEOPLE[result.to]} <span class="whitespace-nowrap">${money(result.amount)}</span>
    </p>
    <p class="mt-3 text-[14px] text-white/80">Total del grupo: ${money(result.total)} · ${state.expenses.length} gastos</p>`;
}

export function compartidosBody(state: CoupleState): string {
  const split = currentSplit(state);
  const result = settle(state.expenses, split);
  const rows = state.expenses
    .slice(-4)
    .reverse()
    .map(
      (e) => `<li class="flex items-center gap-2.5 border-t border-ink/10 py-2.5 first:border-0">
        <span class="grid size-9 shrink-0 place-items-center rounded-[10px] bg-ink/[0.06] lg:size-8">${icon('users-round', 'size-[17px]')}</span>
        <div class="min-w-0 flex-1"><p class="truncate text-[14px] font-semibold leading-tight lg:text-[12px]">${e.description}</p><p class="text-[12px] text-muted lg:text-[11px]">Pagó ${PEOPLE[e.paidBy]} · tu parte ${money(shareOf(e, split, 'ana'))}</p></div>
        <span class="text-[14px] font-bold lg:text-[12px]">${money(e.amount)}</span></li>`,
    )
    .join('');
  return `
    <div class="rounded-[16px] bg-white p-4 lg:p-3">
      <div class="flex items-center justify-between"><p class="text-[15px] font-bold lg:text-[13px]">Casa · Ana y Luis</p><span class="rounded-full bg-tile px-2 py-0.5 text-[11px] font-semibold">${split.label}</span></div>
      <p class="mt-3 text-[12px] text-muted lg:text-[11px]">¿Quién debe a quién?</p>
      <p class="text-[17px] font-extrabold tracking-[-0.01em] lg:text-[14px]">${PEOPLE[result.from]} transfiere a ${PEOPLE[result.to]} ${money(result.amount)}</p>
      <div class="mt-3 flex h-10 items-center justify-center rounded-[12px] border border-stroke text-[13px] font-semibold lg:h-9 lg:text-[12px]">Ajustar cuentas</div>
    </div>
    <div class="rounded-[16px] bg-white p-4 lg:p-3"><p class="text-[15px] font-bold lg:text-[13px]">Últimos gastos del grupo</p><ul class="mt-1">${rows}</ul></div>`;
}
