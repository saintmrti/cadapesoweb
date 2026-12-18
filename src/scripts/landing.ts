import { addExpense, currentPeriod, initialState, remaining } from '../lib/demo';
import { balanceMarkup, homeScreen, sheet, toast } from '../lib/phone';

const MAX_AMOUNT = 999_999_999;
const COUNT_MS = 700;
const TOAST_MS = 2600;
const COPY_RESET_MS = 2000;
const DEMO_CATEGORY = 'comida';
const DEMO_AMOUNT = '180';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const narrow = window.matchMedia('(max-width: 767.98px)');
const phone = document.querySelector<HTMLElement>('[data-phone]');
const period = currentPeriod(new Date());

let state = initialState();
let trigger: string | null = null;
let toastTimer = 0;

function find<T extends Element>(selector: string): T | null {
  return phone?.querySelector<T>(selector) ?? null;
}

function countBalance(from: number, to: number): void {
  const start = performance.now();
  const step = (now: number) => {
    const balance = find('[data-balance]');
    if (!balance || state.hidden || remaining(state) !== to) return;
    const t = Math.min(1, (now - start) / COUNT_MS);
    const eased = t === 1 ? 1 : 1 - 2 ** (-10 * t);
    balance.innerHTML = balanceMarkup(t === 1 ? to : Math.round(from + (to - from) * eased));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function render(previousOffset?: string): void {
  if (!phone) return;
  phone.innerHTML = homeScreen(state, period);
  const arc = find<SVGCircleElement>('[data-ring-arc]');
  if (!arc || !previousOffset || reducedMotion.matches) return;
  const target = arc.style.strokeDashoffset;
  arc.style.strokeDashoffset = previousOffset;
  arc.getBoundingClientRect();
  arc.style.strokeDashoffset = target;
}

/** On a phone the form covers the page, so everything behind it stops responding. */
function holdPage(hold: boolean): void {
  let node: HTMLElement | null = phone;
  while (node && node !== document.body) {
    for (const sibling of node.parentElement?.children ?? []) {
      if (sibling !== node) sibling.toggleAttribute('inert', hold && narrow.matches);
    }
    node = node.parentElement;
  }
}

function closeSheet(): void {
  const open = find('[data-sheet]');
  if (!open) return;
  open.remove();
  holdPage(false);
  find<HTMLElement>('.app-home')?.removeAttribute('inert');
  if (trigger) find<HTMLElement>(trigger)?.focus({ preventScroll: true });
}

function openSheet(categoryId: string | null, moveFocus = true): void {
  if (!phone) return;
  find('[data-sheet]')?.remove();
  trigger = categoryId ? `[data-quick="${categoryId}"]` : '[data-action="open-sheet"]';
  phone.insertAdjacentHTML('beforeend', sheet(state, period, categoryId));
  find<HTMLElement>('.app-home')?.setAttribute('inert', '');
  holdPage(true);
  if (!moveFocus) return;
  const target = categoryId ? '[name="amount"]' : '[data-sheet-form]';
  find<HTMLElement>(target)?.focus({ preventScroll: true });
}

function amountError(raw: string): string {
  const text = raw.replace(/[$,\s]/g, '');
  if (!/^\d+(\.\d{0,2})?$/.test(text)) return 'Escribe una cantidad con hasta 2 decimales (ej. 150.50).';
  if (Number(text) === 0) return 'Debe ser mayor que 0.';
  return Number(text) > MAX_AMOUNT ? 'La cantidad máxima es $999,999,999.' : '';
}

function showError(field: HTMLInputElement | HTMLSelectElement, message: string): void {
  const slot = find(`[data-error="${field.name}"]`);
  if (slot) slot.textContent = message;
  if (message) field.setAttribute('aria-invalid', 'true');
  else field.removeAttribute('aria-invalid');
}

function save(announce = true): void {
  const amount = find<HTMLInputElement>('[name="amount"]');
  const category = find<HTMLSelectElement>('[name="category"]');
  if (!amount || !category) return;
  showError(amount, amountError(amount.value));
  showError(category, category.value ? '' : 'Elige una categoría.');
  const invalid = find<HTMLElement>('[aria-invalid="true"]');
  if (invalid) {
    invalid.focus({ preventScroll: true });
    return;
  }

  const before = remaining(state);
  const offset = find<SVGCircleElement>('[data-ring-arc]')?.style.strokeDashoffset;
  const categoryId = category.value;
  state = addExpense(state, categoryId, Number(amount.value.replace(/[$,\s]/g, '')));
  render(offset);
  holdPage(false);
  if (!reducedMotion.matches) countBalance(before, remaining(state));

  const region = find<HTMLElement>('[data-toast]');
  if (region) {
    if (!announce) region.setAttribute('aria-live', 'off');
    region.innerHTML = toast('Transacción guardada.');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => region.replaceChildren(), TOAST_MS);
  }
  document.querySelector('[data-action="reset"]')?.removeAttribute('hidden');
  if (announce) {
    const next = find<HTMLElement>(`[data-quick="${categoryId}"]`) ?? find<HTMLElement>('[data-action="open-sheet"]');
    next?.focus({ preventScroll: true });
  }
}

function copy(button: HTMLElement): void {
  const label = button.querySelector('[data-copy-label]');
  const selectUrl = () => {
    const url = document.querySelector('[data-mcp-url]');
    if (url) window.getSelection()?.selectAllChildren(url);
  };
  if (!navigator.clipboard) {
    selectUrl();
    return;
  }
  navigator.clipboard.writeText(button.dataset.copy ?? '').then(() => {
    if (!label) return;
    label.textContent = 'Copiada';
    window.setTimeout(() => {
      label.textContent = 'Copiar';
    }, COPY_RESET_MS);
  }, selectUrl);
}

function handleAction(action: string, element: HTMLElement): void {
  if (action === 'open-sheet') openSheet(null);
  if (action === 'close-sheet') closeSheet();
  if (action === 'toggle-hidden') {
    state = { ...state, hidden: !state.hidden };
    render();
    find<HTMLElement>('[data-action="toggle-hidden"]')?.focus({ preventScroll: true });
  }
  if (action === 'reset') {
    state = initialState();
    render();
    element.hidden = true;
  }
  if (action === 'copy') copy(element);
}

document.addEventListener('click', (event) => {
  const element = (event.target as Element).closest<HTMLElement>('[data-quick],[data-action]');
  if (element?.dataset.quick) openSheet(element.dataset.quick);
  else if (element?.dataset.action) handleAction(element.dataset.action, element);
});

phone?.addEventListener('submit', (event) => {
  event.preventDefault();
  save();
});

phone?.addEventListener('input', (event) => {
  const field = event.target as HTMLInputElement | HTMLSelectElement;
  if (field.name) showError(field, '');
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeSheet();
});

/** Plays the two taps once when the phone comes into view. Any touch from the visitor ends it. */
function setupPreview(): void {
  if (!phone || narrow.matches || reducedMotion.matches || !('IntersectionObserver' in window)) return;
  const stop = new AbortController();
  const frame = phone.parentElement;
  if (!frame) return;
  const finger = document.createElement('span');
  finger.className = 'app-finger';
  finger.setAttribute('aria-hidden', 'true');

  const wait = (ms: number) =>
    new Promise<void>((resolve, reject) => {
      const timer = window.setTimeout(resolve, ms);
      stop.signal.addEventListener('abort', () => {
        window.clearTimeout(timer);
        reject(stop.signal.reason);
      });
    });
  const tap = async (selector: string) => {
    const target = find(selector);
    const scope = phone.getBoundingClientRect();
    if (!target) return;
    const box = target.getBoundingClientRect();
    finger.style.translate = `${box.x - scope.x + box.width / 2}px ${box.y - scope.y + box.height / 2}px`;
    finger.dataset.on = 'true';
    await wait(680);
    finger.dataset.down = 'true';
    await wait(170);
    delete finger.dataset.down;
  };
  const play = async () => {
    phone.append(finger);
    finger.style.translate = `${phone.clientWidth * 0.75}px ${phone.clientHeight * 0.62}px`;
    await wait(700);
    await tap(`[data-quick="${DEMO_CATEGORY}"] .app-disc`);
    openSheet(DEMO_CATEGORY, false);
    phone.append(finger);
    const amount = find<HTMLInputElement>('[name="amount"]');
    if (!amount) return;
    amount.dataset.typing = '';
    await wait(450);
    for (const digit of DEMO_AMOUNT) {
      await wait(170);
      amount.value += digit;
    }
    await tap('.app-save');
    save(false);
  };

  const cancel = () => {
    stop.abort();
    finger.remove();
    find<HTMLElement>('[data-typing]')?.removeAttribute('data-typing');
  };
  for (const type of ['pointerdown', 'keydown', 'focusin'] as const) {
    phone.addEventListener(type, cancel, { once: true });
  }
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (!stop.signal.aborted) play().catch(() => finger.remove());
    },
    { threshold: 0.75 },
  );
  observer.observe(frame);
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
  const link = document.querySelector<HTMLElement>('[data-mobile-cta-link]');
  const heroCta = document.querySelector('[data-hero-cta]');
  const closing = document.querySelector('#empieza');
  if (!bar || !link || !heroCta || !closing || !('IntersectionObserver' in window)) return;
  const seen = new Map<Element, boolean>([
    [heroCta, true],
    [closing, false],
  ]);
  const phoneFrame = phone?.parentElement;
  if (phoneFrame) seen.set(phoneFrame, false);
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => seen.set(entry.target, entry.isIntersecting));
    const pastHero = !seen.get(heroCta) && heroCta.getBoundingClientRect().top < 0;
    const visible = pastHero && !seen.get(closing) && !(phoneFrame && seen.get(phoneFrame));
    bar.dataset.visible = String(visible);
    link.tabIndex = visible ? 0 : -1;
    if (headerCta) {
      headerCta.dataset.yield = String(visible);
      headerCta.tabIndex = visible && narrow.matches ? -1 : 0;
    }
  });
  seen.forEach((_, element) => observer.observe(element));
}

const builtPeriod = find('.app-period-name span span')?.textContent;
if (builtPeriod !== period.name) render();
setupPreview();
setupHeader();
setupMobileCta();
