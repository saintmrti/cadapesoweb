import { icon, type IconName } from './icons';
import { compartidosBody, type CoupleState } from './couple';
import {
  CATEGORIES,
  PERIOD,
  QUICK_IDS,
  availableShare,
  category,
  goalRows,
  money,
  percent,
  received,
  remaining,
  slices,
  spent,
  type DemoState,
} from './demo';

export type Mount = 'hero' | 'tour' | 'demo';
export type Tab = 'inicio' | 'movimientos' | 'pagos' | 'compartidos';

const CIRCUMFERENCE = 2 * Math.PI * 45;

export function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function shown(state: DemoState, text: string): string {
  return state.hidden ? '•••' : text;
}

function chromeClass(mount: Mount): string {
  return mount === 'demo' ? 'flex' : 'hidden lg:flex';
}

export function ringOffset(share: number): number {
  const clamped = Math.max(0, Math.min(1, share));
  return CIRCUMFERENCE * (1 - clamped);
}

function ring(state: DemoState, sizeClass: string): string {
  const share = availableShare(state);
  const over = share < 0;
  const offset = state.hidden ? CIRCUMFERENCE : over ? 0 : ringOffset(share);
  const stroke = over && !state.hidden ? 'var(--color-alert-bright)' : 'var(--color-cream)';
  const amount = remaining(state);
  const [whole] = money(Math.abs(amount)).replace('$', '').split('.');
  const caption = state.hidden ? 'Cantidades ocultas' : over ? `Te pasaste ${percent(-share)}` : `${percent(share)} disponible`;
  return `
  <div class="relative mx-auto ${sizeClass}" data-ring>
    <svg viewBox="0 0 100 100" class="absolute inset-0 size-full -rotate-90 overflow-visible">
      <circle cx="50" cy="50" r="45" fill="none" stroke="rgb(255 255 255 / 0.2)" stroke-width="4.5"/>
      <circle class="ring-arc" data-ring-arc cx="50" cy="50" r="45" fill="none" stroke="${stroke}" stroke-width="4.5" stroke-linecap="round"
        stroke-dasharray="${CIRCUMFERENCE.toFixed(2)}" style="stroke-dashoffset:${offset.toFixed(2)};filter:drop-shadow(0 0 5px rgb(255 248 236 / 0.45))"/>
    </svg>
    <div class="absolute inset-0 grid place-content-center text-center">
      <p class="font-extrabold leading-none tracking-[-0.03em] text-[2.6em]" data-balance>${
        state.hidden
          ? '•••'
          : `${amount < 0 ? '-' : ''}<span class="align-top text-[0.42em] leading-[1.6]">$</span>${whole}`
      }</p>
      <p class="mt-[0.45em] text-[0.82em] font-semibold text-white/90" data-ring-caption>${caption}</p>
    </div>
  </div>`;
}

function statusBar(mount: Mount): string {
  return `
  <div class="${chromeClass(mount)} ${mount === 'demo' ? 'max-lg:hidden' : ''} h-7 shrink-0 items-center justify-between px-6 pt-1 text-[11px] font-semibold" aria-hidden="true">
    <span>12:30</span>
    <span class="h-[18px] w-[72px] rounded-full bg-bezel"></span>
    <span class="flex items-center gap-1"><span class="h-2 w-3 rounded-[2px] bg-current opacity-80"></span><span class="h-2.5 w-5 rounded-[3px] border border-current opacity-80"></span></span>
  </div>`;
}

function appBar(mount: Mount, tone: 'dusk' | 'plain'): string {
  const pill = tone === 'dusk' ? 'bg-white/15 text-white' : 'bg-tile text-ink';
  return `
  <div class="${chromeClass(mount)} shrink-0 items-center gap-2 px-4 pt-2 pb-1" aria-hidden="true">
    <img src="/icons/favicon.svg" alt="" class="size-6 rounded-[7px]" width="24" height="24"/>
    <span class="text-[13px] font-bold">Cada Peso</span>
    <span class="ml-auto rounded-[9px] px-2.5 py-1 text-[11px] font-semibold ${pill}">${PERIOD.owner}</span>
  </div>`;
}

const TABS: { id: Tab; label: string; icon: IconName }[] = [
  { id: 'inicio', label: 'Inicio', icon: 'layout-dashboard' },
  { id: 'movimientos', label: 'Movimientos', icon: 'receipt' },
  { id: 'pagos', label: 'Pagos', icon: 'credit-card' },
  { id: 'compartidos', label: 'Compartidos', icon: 'users-round' },
];

function bottomNav(mount: Mount, active: Tab | null): string {
  const items = TABS.map((tab) => {
    const isActive = tab.id === active;
    const tone = isActive ? 'bg-ink/[0.07] text-action-ink' : 'text-muted';
    const inner = `${icon(tab.icon, 'size-[18px]', isActive ? 2.4 : 2)}<span>${tab.label}</span>`;
    if (mount === 'demo') {
      return `<button type="button" data-tab="${tab.id}" aria-current="${isActive ? 'page' : 'false'}"
        class="press flex min-h-11 flex-1 flex-col items-center justify-center gap-0.5 rounded-[11px] text-[11px] font-semibold tracking-[-0.01em] ${tone}">${inner}</button>`;
    }
    return `<span class="flex h-11 flex-1 flex-col items-center justify-center gap-0.5 rounded-[11px] text-[11px] font-semibold tracking-[-0.01em] ${tone}">${inner}</span>`;
  }).join('');
  const nav = mount === 'demo' ? `<nav aria-label="Secciones de la demo"` : `<div aria-hidden="true"`;
  const close = mount === 'demo' ? '</nav>' : '</div>';
  return `
  ${nav} class="${chromeClass(mount)} absolute inset-x-2 bottom-2 z-20 gap-1 rounded-[16px] bg-white/95 p-1 text-ink shadow-[0_10px_24px_-12px_rgb(27_24_64/0.45)]">
    ${items}
  ${close}`;
}

function quickDisc(mount: Mount, id: string): string {
  const cat = category(id);
  const body = `<span class="grid size-12 place-items-center rounded-full bg-white/15 lg:size-11">${icon(cat.icon, 'size-5')}</span>
    <span class="text-[12px] font-semibold leading-tight lg:text-[11px]">${cat.name}</span>`;
  if (mount === 'tour') {
    return `<span class="flex flex-col items-center gap-1.5">${body}</span>`;
  }
  return `<button type="button" data-quick="${id}" aria-label="Anotar gasto rápido en ${cat.name}"
    class="press flex min-h-11 flex-col items-center gap-1.5 rounded-[14px] p-1 hover:[&>span:first-child]:bg-white/25">${body}</button>`;
}

export function inicioScreen(state: DemoState, mount: Mount): string {
  const ringSizes: Record<Mount, string> = {
    hero: 'size-[230px] text-[16px] lg:size-[168px] lg:text-[13px]',
    tour: 'size-[184px] text-[13px] lg:size-[168px] lg:text-[13px]',
    demo: 'size-[200px] text-[14px] lg:size-[160px] lg:text-[13px]',
  };
  const ringSize = ringSizes[mount];
  const eye = mount === 'demo'
    ? `<button type="button" data-action="toggle-hidden" aria-pressed="${state.hidden}" aria-label="${state.hidden ? 'Mostrar cantidades' : 'Ocultar cantidades'}"
        class="press grid size-11 place-items-center rounded-full bg-white/15 lg:size-8">${icon(state.hidden ? 'eye-off' : 'eye', 'size-4')}</button>`
    : `<span class="grid size-8 place-items-center rounded-full bg-white/15" aria-hidden="true">${icon('eye', 'size-4')}</span>`;
  const newButton = mount === 'tour'
    ? `<span class="flex h-11 w-full items-center justify-center gap-1.5 rounded-[12px] bg-white text-[14px] font-bold text-action-ink lg:h-10 lg:text-[13px]">${icon('plus', 'size-4', 2.5)}Nueva transacción</span>`
    : `<button type="button" data-action="open-sheet" class="press flex h-12 w-full items-center justify-center gap-1.5 rounded-[12px] bg-white text-[15px] font-bold text-action-ink hover:bg-tile lg:h-10 lg:text-[13px]">${icon('plus', 'size-4', 2.5)}Nueva transacción</button>`;
  const bottomSpace = mount === 'demo' ? 'pb-24' : 'pb-6 lg:pb-20';
  return `
  <div class="on-dusk relative flex h-full flex-col bg-dusk text-white">
    ${statusBar(mount)}
    ${appBar(mount, 'dusk')}
    <div class="flex flex-1 flex-col px-5 pt-5 ${bottomSpace} lg:px-4 lg:pt-2">
      <div class="flex items-end justify-between gap-3">
        <div>
          <p class="text-[22px] font-extrabold leading-tight tracking-[-0.02em] lg:text-[19px]">Hola, ${PERIOD.owner}</p>
          <p class="mt-0.5 text-[13px] text-white/85 lg:text-[11px]">${PERIOD.name} · ${PERIOD.range}</p>
        </div>
      </div>
      <div class="mt-5 flex items-center justify-center gap-2 lg:mt-3">
        <span class="text-[15px] font-semibold text-white/90 lg:text-[12px]">Balance</span>${eye}
      </div>
      <div class="mt-3 lg:mt-2">${ring(state, ringSize)}</div>
      <p class="mt-3 text-center text-[13px] text-white/85 lg:mt-2 lg:text-[11px]" data-budget-line>restante del presupuesto · de ${shown(state, money(state.budget))}</p>
      <div class="mt-4 lg:mt-3">${newButton}</div>
      <p class="mt-5 text-center text-[15px] font-bold lg:mt-3 lg:text-[12px]">Anotar gasto rápido</p>
      <div class="mt-2 grid grid-cols-4 gap-1">${QUICK_IDS.map((id) => quickDisc(mount, id)).join('')}</div>
    </div>
    ${bottomNav(mount, 'inicio')}
    <div class="pointer-events-none absolute inset-x-3 top-3 z-30 lg:top-10" role="status" aria-live="polite" data-toast></div>
  </div>`;
}

function plainShell(mount: Mount, title: string, body: string, active: Tab | null, subtitle = ''): string {
  const bottomSpace = mount === 'demo' ? 'mb-[64px] pb-3 fade-bottom' : 'pb-6 lg:mb-[64px] lg:pb-3 lg:fade-bottom';
  return `
  <div class="relative flex h-full flex-col bg-phone-ground text-ink">
    <div class="on-dusk bg-dusk pb-6 text-white lg:pb-5">
      ${statusBar(mount)}
      ${appBar(mount, 'dusk')}
      <div class="px-5 pt-4 lg:px-4 lg:pt-2">
        <p class="text-[24px] font-bold leading-tight tracking-[-0.025em] lg:text-[19px]">${title}</p>
        ${subtitle ? `<p class="mt-0.5 text-[13px] text-white/85 lg:text-[11px]">${subtitle}</p>` : ''}
      </div>
    </div>
    <div class="-mt-3 flex flex-1 flex-col gap-2.5 overflow-hidden px-3 ${bottomSpace} lg:gap-2">${body}</div>
    ${bottomNav(mount, active)}
  </div>`;
}

function card(inner: string, extra = ''): string {
  return `<div class="rounded-[16px] bg-white p-4 lg:p-3 ${extra}">${inner}</div>`;
}

function tile(name: IconName): string {
  return `<span class="grid size-9 shrink-0 place-items-center rounded-[10px] bg-ink/[0.06] text-ink lg:size-8">${icon(name, 'size-[17px]')}</span>`;
}

function bar(share: number): string {
  const over = share > 1;
  const width = Math.min(100, Math.round(share * 100));
  return `<div class="mt-2 h-2 rounded-full bg-ink/[0.08]"><div class="h-full rounded-full ${over ? 'bg-alert' : 'bg-ink'}" style="width:${width}%"></div></div>`;
}

export function metasScreen(state: DemoState, mount: Mount): string {
  const used = spent(state) / state.budget;
  const rows = goalRows(state)
    .map((row) => {
      const over = row.share > 1;
      const chip = over
        ? `<span class="rounded-full bg-alert-soft px-2 py-0.5 text-[11px] font-semibold text-alert">${percent(row.share)}</span>`
        : `<span class="rounded-full bg-income-soft px-2 py-0.5 text-[11px] font-semibold text-income">${percent(row.share)}</span>`;
      const foot = over
        ? `<span class="font-semibold text-alert">Te pasaste por ${money(row.spent - row.goal)}</span>`
        : `<span class="font-semibold text-income">Disponible ${money(row.goal - row.spent)}</span>`;
      return `<div class="border-t border-ink/10 pt-2.5 first:border-0 first:pt-0">
        <div class="flex items-center gap-2.5">${tile(row.category.icon)}
          <div class="min-w-0 flex-1"><p class="text-[14px] font-semibold leading-tight lg:text-[12px]">${row.category.name}</p><p class="text-[12px] text-muted lg:text-[11px]">Meta ${row.category.goalPct}% del presupuesto</p></div>${chip}</div>
        ${bar(row.share)}
        <div class="mt-1 flex justify-between text-[12px] lg:text-[11px]"><span class="text-muted">${money(row.spent)} de ${money(row.goal)}</span>${foot}</div>
      </div>`;
    })
    .join('');
  const body = card(`<p class="text-[15px] font-bold lg:text-[13px]">Progreso de gastos</p>
      <div class="mt-2 flex justify-between text-[13px] lg:text-[11px]"><span class="text-muted">Gastado vs presupuesto</span><span class="font-bold">${percent(used)}</span></div>
      ${bar(used)}`) + card(`<div class="flex flex-col gap-2.5">${rows}</div>`);
  return plainShell(mount, 'Tus metas', body, null, `${PERIOD.name} · presupuesto ${money(state.budget)}`);
}

export function nuevaScreen(state: DemoState, mount: Mount): string {
  return `
  <div class="relative h-full">
    ${inicioScreen(state, mount)}
    <div class="absolute inset-0 z-30 flex flex-col justify-end bg-[rgb(9_9_11/0.45)]">${sheetPanel('comida', false)}</div>
  </div>`;
}

export function pagosScreen(mount: Mount): string {
  const due = card(`<div class="flex items-start gap-2.5">${tile('credit-card')}
      <div class="min-w-0 flex-1"><p class="text-[12px] text-muted lg:text-[11px]">Próximo vencimiento</p><p class="text-[15px] font-bold lg:text-[13px]">Tarjeta Azul <span class="whitespace-nowrap">•••• 4821</span></p></div>
      <span class="rounded-full bg-due-soft px-2 py-0.5 text-[11px] font-semibold text-due">En 2 días</span></div>
      <div class="mt-3 flex items-end justify-between"><div><p class="text-[12px] text-muted lg:text-[11px]">Pago límite</p><p class="text-[14px] font-semibold lg:text-[12px]">23 dic</p></div>
      <p class="text-[26px] font-extrabold tracking-[-0.02em] lg:text-[20px]">$2,400</p></div>`);
  const row = (name: IconName, title: string, meta: string, chip: string) =>
    `<div class="flex items-center gap-2.5 border-t border-ink/10 pt-2.5 first:border-0 first:pt-0">${tile(name)}
      <div class="min-w-0 flex-1"><p class="truncate text-[14px] font-semibold leading-tight lg:text-[12px]">${title}</p><p class="truncate text-[12px] text-muted lg:text-[11px]">${meta}</p></div>${chip}</div>`;
  const active = `<span class="rounded-full bg-income-soft px-2 py-0.5 text-[11px] font-semibold text-income">Activo</span>`;
  const list = card(`<p class="mb-2.5 text-[15px] font-bold lg:text-[13px]">Suscripciones y meses</p><div class="flex flex-col gap-2.5">
      ${row('rotate-ccw', 'Servicio de música', '$129 · cada mes, día 20', active)}
      ${row('rotate-ccw', 'Almacenamiento en la nube', '$49 · cada mes, día 27', active)}
      ${row('calendar-clock', 'Lavadora a 12 MSI', '$800 al mes · 3 de 12 pagados', `<span class="text-[12px] font-semibold text-muted lg:text-[11px]">25%</span>`)}
    </div>`);
  const reminder = card(`<div class="flex items-center gap-2.5">${tile('bell-ring')}<p class="text-[13px] leading-snug lg:text-[11px]"><b>Te avisamos</b> antes de cada fecha límite. Marca el pago cuando lo hagas en tu banco.</p></div>`);
  return plainShell(mount, 'Pagos bajo control', due + list + reminder, 'pagos', 'Tarjetas, suscripciones y MSI');
}

export function resumenScreen(state: DemoState, mount: Mount): string {
  const parts = slices(state);
  const colors = ['var(--color-chart-1)', 'var(--color-chart-2)', 'var(--color-chart-3)', 'var(--color-chart-4)', 'var(--color-chart-5)'];
  let start = 0;
  const arcs = parts
    .map((slice, index) => {
      const length = slice.share * CIRCUMFERENCE;
      const gap = parts.length > 1 ? 1.6 : 0;
      const arc = `<circle cx="50" cy="50" r="45" fill="none" stroke="${colors[index % colors.length]}" stroke-width="14"
        stroke-dasharray="${Math.max(0, length - gap).toFixed(2)} ${CIRCUMFERENCE.toFixed(2)}" stroke-dashoffset="${(-start).toFixed(2)}"/>`;
      start += length;
      return arc;
    })
    .join('');
  const legend = parts
    .map(
      (slice, index) => `<div class="flex items-center gap-2 text-[13px] lg:text-[11px]"><span class="size-2.5 rounded-full" style="background:${colors[index % colors.length]}"></span>
        <span class="flex-1">${slice.category.name}</span><span class="font-semibold">${money(slice.amount)}</span><span class="w-9 text-right text-muted">${percent(slice.share)}</span></div>`,
    )
    .join('');
  const top = parts[0];
  const body = card(`<p class="text-[15px] font-bold lg:text-[13px]">Gasto por categoría</p>
      <div class="relative mx-auto mt-3 size-[150px] lg:size-[124px]"><svg viewBox="0 0 100 100" class="size-full -rotate-90">${arcs}</svg>
        <div class="absolute inset-0 grid place-content-center text-center"><p class="text-[22px] font-extrabold tracking-[-0.02em] lg:text-[17px]">${money(spent(state))}</p><p class="text-[12px] text-muted lg:text-[11px]">gastado</p></div></div>
      <div class="mt-3 flex flex-col gap-1.5">${legend}</div>
      ${top ? `<p class="mt-3 border-t border-ink/10 pt-2.5 text-center text-[13px] font-semibold lg:text-[11px]">${top.category.name} concentra ${percent(top.share)} del gasto</p>` : ''}`);
  return plainShell(mount, '¿A dónde se fue?', body, null, `${PERIOD.name} · ${PERIOD.range}`);
}

export function movimientosScreen(state: DemoState, mount: Mount): string {
  const rows = state.movements
    .map((m) => {
      const cat = category(m.categoryId);
      const sign = m.kind === 'ingreso' ? m.amount : -m.amount;
      const tone = m.kind === 'ingreso' ? 'text-income' : 'text-ink';
      return `<li class="flex items-center gap-2.5 border-t border-ink/10 py-2.5 first:border-0">${tile(cat.icon)}
        <div class="min-w-0 flex-1"><p class="truncate text-[14px] font-semibold leading-tight lg:text-[12px]">${escapeHtml(m.description)}</p><p class="text-[12px] text-muted lg:text-[11px]">${cat.name} · ${m.day}</p></div>
        <span class="text-[14px] font-bold lg:text-[12px] ${tone}">${shown(state, money(sign, { sign: true }))}</span></li>`;
    })
    .join('');
  const summary = card(`<div class="grid grid-cols-2 gap-3">
      <div><p class="text-[12px] text-muted lg:text-[11px]">Ingresos</p><p class="text-[18px] font-bold text-income lg:text-[15px]">${shown(state, money(received(state)))}</p></div>
      <div><p class="text-[12px] text-muted lg:text-[11px]">Gastos</p><p class="text-[18px] font-bold lg:text-[15px]">${shown(state, money(spent(state)))}</p></div></div>`);
  const list = card(`<p class="text-[15px] font-bold lg:text-[13px]">Movimientos del periodo</p><ul class="mt-1">${rows}</ul>`, 'overflow-y-auto min-h-0');
  return plainShell(mount, 'Movimientos', summary + list, 'movimientos', `${PERIOD.name} · ${PERIOD.range}`);
}

function sheetPanel(selected: string, interactive: boolean): string {
  const cat = category(selected);
  const tag = interactive ? 'button' : 'span';
  const chips = QUICK_IDS.map((id) => {
    const c = category(id);
    const on = id === selected;
    const attrs = interactive ? ` type="button" data-sheet-category="${id}" aria-pressed="${on}"` : '';
    return `<${tag}${attrs}
      class="press flex min-h-11 items-center gap-1.5 rounded-[12px] px-3 text-[14px] font-semibold lg:min-h-9 lg:text-[12px] ${on ? 'bg-ink text-white' : 'bg-surface text-ink'} ${interactive && !on ? 'hover:bg-tile' : ''}">${icon(c.icon, 'size-4')}${c.name}</${tag}>`;
  }).join('');
  const example = cat.example ?? 100;
  const amount = interactive
    ? `<label class="block text-[12px] font-semibold text-muted" for="sheet-amount-${selected}">Monto</label>
        <div class="mt-1 flex h-14 items-center rounded-[12px] border-2 border-action px-3 ring-2 ring-action/20 focus-within:ring-4">
          <span class="text-[24px] font-bold text-muted" aria-hidden="true">$</span>
          <input id="sheet-amount-${selected}" name="amount" inputmode="decimal" autocomplete="off" value="${example}"
            class="h-full min-w-0 flex-1 bg-transparent pl-1 text-[24px] font-bold tracking-[-0.02em] tabular-nums outline-none"/>
        </div>`
    : `<p class="text-[12px] font-semibold text-muted lg:text-[11px]">Monto</p>
        <div class="mt-1 flex h-14 items-center rounded-[12px] border-2 border-action px-3 ring-2 ring-action/20 lg:h-11">
          <span class="text-[24px] font-bold tracking-[-0.02em] lg:text-[19px]"><span class="text-muted">$</span>${example}</span><span class="ml-0.5 h-6 w-[2px] animate-pulse bg-action lg:h-5"></span>
        </div>`;
  const save = interactive
    ? `<button type="submit" class="press mt-3 h-12 w-full rounded-[12px] bg-action text-[16px] font-bold text-white hover:bg-action-pressed">Guardar gasto</button>`
    : `<span class="mt-3 flex h-12 items-center justify-center rounded-[12px] bg-action text-[15px] font-bold text-white lg:h-10 lg:text-[13px]">Guardar gasto</span>`;
  const close = interactive
    ? `<button type="button" data-action="close-sheet" class="press grid size-11 place-items-center rounded-full text-muted hover:bg-surface" aria-label="Cerrar">${icon('x', 'size-5')}</button>`
    : `<span class="grid size-9 place-items-center rounded-full text-muted">${icon('x', 'size-5')}</span>`;
  const form = `<div class="mt-2 flex flex-wrap gap-1.5">${chips}</div>
      <div class="mt-3">${amount}</div>
      ${save}`;
  return `
    <div class="${interactive ? 'sheet-in ' : ''}relative rounded-t-[22px] bg-white px-4 pt-2.5 pb-5 text-ink"${interactive ? ' role="dialog" aria-label="Nuevo gasto" tabindex="-1" data-sheet-panel' : ''}>
      <div class="mx-auto h-1.5 w-10 rounded-full bg-tile"></div>
      <div class="mt-2 flex items-center justify-between">
        <p class="text-[17px] font-bold lg:text-[15px]">Nuevo gasto</p>
        ${close}
      </div>
      ${interactive ? `<form data-sheet-form>${form}</form>` : form}
      ${interactive ? '<p class="mt-2 text-[12px] text-muted">Demo: no se guarda nada.</p>' : ''}
    </div>`;
}

export function sheet(selected: string): string {
  return `
  <div class="absolute inset-0 z-40 flex flex-col justify-end" data-sheet>
    <button type="button" data-action="close-sheet" class="absolute inset-0 bg-[rgb(9_9_11/0.45)]" aria-label="Cerrar" tabindex="-1"></button>
    ${sheetPanel(selected, true)}
  </div>`;
}

export function toast(text: string): string {
  return `<div class="toast-in flex items-center gap-2 rounded-[12px] bg-white px-3 py-2.5 text-[13px] font-semibold text-ink shadow-[0_10px_24px_-10px_rgb(0_0_0/0.4)]">
    <span class="grid size-5 place-items-center rounded-full bg-income text-white">${icon('check', 'size-3', 3)}</span>${text}</div>`;
}

export function compartidosScreen(couple: CoupleState, mount: Mount): string {
  return plainShell(mount, 'Compartidos', compartidosBody(couple), 'compartidos', 'Gastos en grupo, sin hacer cuentas');
}

export const ALL_CATEGORIES = CATEGORIES;
