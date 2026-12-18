import { PEOPLE, SPLITS, addExpense, category, initialState, money, remaining, type DemoState } from '../lib/demo';
import {
  compartidosScreen,
  inicioScreen,
  movimientosScreen,
  pagosScreen,
  sheet,
  toast,
  type Tab,
} from '../lib/screens';
import { addExtra, coupleLedger, coupleResult, currentSplit, initialCouple, nextExtra, type CoupleState } from '../lib/couple';

type AppName = 'hero' | 'demo';

const MAX_AMOUNT = 1_000_000;
const COUNT_MS = 700;
const TOAST_MS = 2600;
const COPY_RESET_MS = 2000;

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(pointer: fine)');

const states: Record<AppName, DemoState> = { hero: initialState(), demo: initialState() };
let couple: CoupleState = initialCouple();
let demoTab: Tab = 'inicio';
let freshSharedId: string | undefined;
let sheetTrigger: HTMLElement | null = null;
const toastTimers = new Map<AppName, number>();

function appRoot(name: AppName): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[data-app="${name}"]`);
}

function screenFor(name: AppName): string {
  const state = states[name];
  if (name === 'hero') return inicioScreen(state, 'hero');
  if (demoTab === 'movimientos') return movimientosScreen(state, 'demo');
  if (demoTab === 'pagos') return pagosScreen('demo');
  if (demoTab === 'compartidos') return compartidosScreen(couple, 'demo');
  return inicioScreen(state, 'demo');
}

interface RingSnapshot {
  offset: string;
  amount: number;
}

function snapshot(name: AppName): RingSnapshot | null {
  const arc = appRoot(name)?.querySelector<SVGCircleElement>('[data-ring-arc]');
  if (!arc) return null;
  return { offset: arc.style.strokeDashoffset, amount: remaining(states[name]) };
}

function balanceMarkup(amount: number): string {
  const whole = money(Math.abs(Math.round(amount))).replace('$', '');
  return `${amount < 0 ? '-' : ''}<span class="align-top text-[0.42em] leading-[1.6]">$</span>${whole}`;
}

function easeOutExpo(t: number): number {
  return t === 1 ? 1 : 1 - 2 ** (-10 * t);
}

function countTo(element: Element, from: number, to: number): void {
  if (reducedMotion.matches || from === to) {
    element.innerHTML = balanceMarkup(to);
    return;
  }
  const start = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / COUNT_MS);
    element.innerHTML = balanceMarkup(from + (to - from) * easeOutExpo(t));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function animateRing(name: AppName, before: RingSnapshot | null): void {
  const root = appRoot(name);
  const arc = root?.querySelector<SVGCircleElement>('[data-ring-arc]');
  if (!root || !arc || !before || reducedMotion.matches) return;
  const target = arc.style.strokeDashoffset;
  arc.style.transition = 'none';
  arc.style.strokeDashoffset = before.offset;
  arc.getBoundingClientRect();
  arc.style.transition = '';
  requestAnimationFrame(() => {
    arc.style.strokeDashoffset = target;
  });
  const balance = root.querySelector('[data-balance]');
  if (balance && !states[name].hidden) countTo(balance, before.amount, remaining(states[name]));
}

function render(name: AppName, before: RingSnapshot | null = null): void {
  const root = appRoot(name);
  if (!root) return;
  root.innerHTML = screenFor(name);
  if (name === 'demo') root.dataset.tabCurrent = demoTab;
  animateRing(name, before);
}

function showToast(name: AppName, text: string): void {
  const region = appRoot(name)?.querySelector<HTMLElement>('[data-toast]');
  if (!region) return;
  region.innerHTML = toast(text);
  window.clearTimeout(toastTimers.get(name));
  toastTimers.set(
    name,
    window.setTimeout(() => {
      region.innerHTML = '';
    }, TOAST_MS),
  );
}

function closeSheet(name: AppName, restoreFocus = true): void {
  appRoot(name)?.querySelector('[data-sheet]')?.remove();
  if (restoreFocus && sheetTrigger?.isConnected) sheetTrigger.focus();
  sheetTrigger = null;
}

function openSheet(name: AppName, categoryId: string, trigger: HTMLElement | null): void {
  const screen = appRoot(name)?.firstElementChild;
  if (!screen) return;
  screen.querySelector('[data-sheet]')?.remove();
  screen.insertAdjacentHTML('beforeend', sheet(categoryId));
  screen.querySelector<HTMLElement>('[data-sheet]')?.setAttribute('data-category', categoryId);
  if (trigger) sheetTrigger = trigger;
  if (finePointer.matches) {
    const input = screen.querySelector<HTMLInputElement>('input[name="amount"]');
    input?.focus({ preventScroll: true });
    input?.select();
  } else {
    screen.querySelector<HTMLElement>('[data-sheet-panel]')?.focus({ preventScroll: true });
  }
}

function save(name: AppName, categoryId: string, amount: number): void {
  const before = snapshot(name);
  closeSheet(name, false);
  states[name] = addExpense(states[name], categoryId, amount);
  render(name, before);
  showToast(name, `Anotado: -${money(amount)} en ${category(categoryId).name}`);
  if (name === 'hero') document.querySelector('[data-action="reset-hero"]')?.classList.remove('hidden');
  const focusTarget = appRoot(name)?.querySelector<HTMLElement>(`[data-quick="${categoryId}"]`);
  focusTarget?.focus({ preventScroll: true });
}

function parseAmount(raw: string): number | null {
  const value = Number(raw.replace(/[$,\s]/g, ''));
  if (!Number.isFinite(value) || value <= 0 || value >= MAX_AMOUNT) return null;
  return Math.round(value * 100) / 100;
}

function sheetCategory(name: AppName): string {
  return appRoot(name)?.querySelector<HTMLElement>('[data-sheet]')?.dataset.category ?? 'comida';
}

function renderCouple(): void {
  const split = currentSplit(couple);
  const ledger = document.querySelector('[data-couple-ledger]');
  const result = document.querySelector('[data-couple-result]');
  const caption = document.querySelector('[data-split-caption]');
  if (ledger) ledger.innerHTML = coupleLedger(couple, freshSharedId);
  if (result) result.innerHTML = coupleResult(couple);
  if (caption) caption.textContent = `Ana ${split.ana}% · Luis ${split.luis}%`;
  document.querySelectorAll<HTMLElement>('[data-split]').forEach((button) => {
    button.setAttribute('aria-checked', String(button.dataset.split === split.id));
  });
  const extra = nextExtra(couple);
  const addButton = document.querySelector<HTMLButtonElement>('[data-action="add-shared"]');
  const addLabel = document.querySelector('[data-add-shared-label]');
  if (addButton && addLabel) {
    addButton.disabled = !extra;
    addButton.classList.toggle('opacity-50', !extra);
    addLabel.textContent = extra ? `Anotar «${extra.description}» que pagó ${PEOPLE[extra.paidBy]}` : 'Ya anotaste todos los ejemplos';
  }
  const changed = couple.expenses.length !== initialCouple().expenses.length || couple.splitId !== SPLITS[0].id;
  document.querySelector('[data-action="reset-shared"]')?.classList.toggle('hidden', !changed);
  if (demoTab === 'compartidos') render('demo');
}

function copy(button: HTMLElement): void {
  const text = button.dataset.copy ?? '';
  const label = button.querySelector('[data-copy-label]');
  const done = () => {
    if (!label) return;
    label.textContent = 'Copiada';
    window.setTimeout(() => {
      label.textContent = 'Copiar';
    }, COPY_RESET_MS);
  };
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text).then(done, () => selectText(button));
    return;
  }
  selectText(button);
}

function selectText(button: HTMLElement): void {
  const code = button.parentElement?.querySelector('[data-mcp-url]');
  if (!code) return;
  const range = document.createRange();
  range.selectNodeContents(code);
  window.getSelection()?.removeAllRanges();
  window.getSelection()?.addRange(range);
}

function handleAction(action: string, element: HTMLElement, name: AppName | null): void {
  if (action === 'open-sheet' && name) openSheet(name, 'comida', element);
  if (action === 'close-sheet' && name) closeSheet(name);
  if (action === 'toggle-hidden' && name) {
    states[name] = { ...states[name], hidden: !states[name].hidden };
    render(name);
    appRoot(name)?.querySelector<HTMLElement>('[data-action="toggle-hidden"]')?.focus({ preventScroll: true });
  }
  if (action === 'reset-hero') {
    states.hero = initialState();
    render('hero');
    element.classList.add('hidden');
  }
  if (action === 'reset-demo') {
    states.demo = initialState();
    demoTab = 'inicio';
    render('demo');
  }
  if (action === 'add-shared') {
    const extra = nextExtra(couple);
    couple = addExtra(couple);
    freshSharedId = extra?.id;
    renderCouple();
  }
  if (action === 'reset-shared') {
    couple = initialCouple();
    freshSharedId = undefined;
    renderCouple();
  }
  if (action === 'copy') copy(element);
}

document.addEventListener('click', (event) => {
  const element = (event.target as HTMLElement).closest<HTMLElement>(
    '[data-quick],[data-action],[data-sheet-category],[data-tab],[data-split]',
  );
  if (!element) return;
  const name = (element.closest<HTMLElement>('[data-app]')?.dataset.app as AppName | undefined) ?? null;

  if (element.dataset.quick && name) {
    openSheet(name, element.dataset.quick, element);
    return;
  }
  if (element.dataset.sheetCategory && name) {
    openSheet(name, element.dataset.sheetCategory, null);
    if (!finePointer.matches) {
      appRoot(name)?.querySelector<HTMLElement>(`[data-sheet-category="${element.dataset.sheetCategory}"]`)?.focus({ preventScroll: true });
    }
    return;
  }
  if (element.dataset.tab && name === 'demo') {
    demoTab = element.dataset.tab as Tab;
    render('demo');
    appRoot('demo')?.querySelector<HTMLElement>(`[data-tab="${demoTab}"]`)?.focus({ preventScroll: true });
    return;
  }
  if (element.dataset.split) {
    couple = { ...couple, splitId: element.dataset.split };
    freshSharedId = undefined;
    renderCouple();
    return;
  }
  if (element.dataset.action) handleAction(element.dataset.action, element, name);
});

document.addEventListener('submit', (event) => {
  const form = (event.target as HTMLElement).closest<HTMLFormElement>('[data-sheet-form]');
  if (!form) return;
  event.preventDefault();
  const name = form.closest<HTMLElement>('[data-app]')?.dataset.app as AppName | undefined;
  const input = form.querySelector<HTMLInputElement>('input[name="amount"]');
  if (!name || !input) return;
  const amount = parseAmount(input.value);
  if (amount === null) {
    input.setAttribute('aria-invalid', 'true');
    input.classList.add('border-alert');
    input.value = '';
    input.placeholder = 'Escribe un monto';
    input.focus();
    return;
  }
  save(name, sheetCategory(name), amount);
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  (['hero', 'demo'] as AppName[]).forEach((name) => {
    if (appRoot(name)?.querySelector('[data-sheet]')) closeSheet(name);
  });
});

function setupTour(): void {
  const phone = document.querySelector<HTMLElement>('[data-tour-phone]');
  const steps = document.querySelectorAll<HTMLElement>('[data-step]');
  if (!phone || !steps.length || !('IntersectionObserver' in window)) return;
  const show = (id: string) => {
    phone.querySelectorAll<HTMLElement>('[data-screen]').forEach((screen) => {
      screen.dataset.active = String(screen.dataset.screen === id);
    });
  };
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) show((entry.target as HTMLElement).dataset.step ?? 'inicio');
      });
    },
    { rootMargin: '-50% 0px -50% 0px' },
  );
  steps.forEach((step) => observer.observe(step));
}

function setupHeader(): void {
  const header = document.querySelector<HTMLElement>('[data-header]');
  if (!header) return;
  const update = () => {
    header.dataset.scrolled = String(window.scrollY > 8);
  };
  update();
  window.addEventListener('scroll', update, { passive: true });
}

function setupMobileCta(): void {
  const bar = document.querySelector<HTMLElement>('[data-mobile-cta]');
  const headerCta = document.querySelector<HTMLElement>('[data-header-cta]');
  const narrow = window.matchMedia('(max-width: 767.98px)');
  const link = document.querySelector<HTMLElement>('[data-mobile-cta-link]');
  const heroCta = document.querySelector('[data-hero-cta]');
  const closing = document.querySelector('#empieza');
  if (!bar || !link || !heroCta || !closing || !('IntersectionObserver' in window)) return;
  const seen = new Map<Element, boolean>([
    [heroCta, true],
    [closing, false],
  ]);
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => seen.set(entry.target, entry.isIntersecting));
    const pastHero = !seen.get(heroCta) && heroCta.getBoundingClientRect().top < 0;
    const visible = pastHero && !seen.get(closing);
    bar.dataset.visible = String(visible);
    link.tabIndex = visible ? 0 : -1;
    if (headerCta) {
      headerCta.dataset.yield = String(visible);
      headerCta.tabIndex = visible && narrow.matches ? -1 : 0;
    }
  });
  observer.observe(heroCta);
  observer.observe(closing);
}

setupTour();
setupHeader();
setupMobileCta();
