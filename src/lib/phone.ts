/**
 * The app's home screen and «Nueva transacción» form, rebuilt from the app's own
 * components at 412 × 892 and scaled by phone.css. Change them only to follow the app.
 */
import { icon, type IconName } from './icons';
import { amountText, remaining, shortcuts, type DemoState, type Period } from './demo';

const RING_LENGTH = 2 * Math.PI * 45;
const HIDDEN_AMOUNT = '••••••';

const TABS: [IconName, string][] = [
  ['layout-dashboard', 'Inicio'],
  ['receipt', 'Movimientos'],
  ['credit-card', 'Pagos'],
  ['users-round', 'Compartidos'],
];

export function balanceMarkup(value: number | null): string {
  if (value === null) return `<span class="app-peso">$</span>${HIDDEN_AMOUNT}`;
  const [whole, cents] = amountText(Math.abs(value)).split('.');
  return `${value < 0 ? '-' : ''}<span class="app-peso">$</span>${whole}${cents ? `<span class="app-cents">.${cents}</span>` : ''}`;
}

function ring(state: DemoState): string {
  const left = remaining(state);
  const over = left < 0;
  const share = state.hidden ? 0 : over ? 1 : left / state.budget;
  const caption = over
    ? `Te pasaste <b>${Math.ceil((-left * 100) / state.budget)}%</b>`
    : `<b>${left > 0 ? Math.max(Math.floor((left * 100) / state.budget), 1) : 0}%</b> disponible`;
  const long = amountText(Math.abs(left)).length >= 7;
  return `<div class="app-ring" data-over="${over && !state.hidden}">
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="45" class="app-ring-track"/>
      ${share > 0 ? `<circle cx="50" cy="50" r="45" class="app-ring-arc" data-ring-arc stroke-dasharray="${RING_LENGTH.toFixed(2)}" style="stroke-dashoffset:${(RING_LENGTH * (1 - share)).toFixed(2)}"/>` : ''}
    </svg>
    <div>
      <p class="app-balance" data-balance data-long="${long}">${balanceMarkup(state.hidden ? null : left)}</p>
      ${state.hidden ? '' : `<p class="app-share">${caption}</p>`}
    </div>
  </div>`;
}

export function homeScreen(state: DemoState, period: Period): string {
  const eyeLabel = state.hidden ? 'Mostrar cantidades' : 'Ocultar cantidades';
  const quick = shortcuts(state)
    .map(
      (category) => `<button type="button" class="app-quick" data-quick="${category.id}" aria-label="Anotar gasto de ${category.name}">
        <span class="app-disc" aria-hidden="true">${category.icon}</span><span class="app-quick-name">${category.name}</span></button>`,
    )
    .join('');
  const tabs = TABS.map(
    ([name, label], index) => `<span data-active="${index === 0}">${icon(name, '', index === 0 ? 2.4 : 2)}${label}</span>`,
  ).join('');
  return `<div class="app-home">
    <div class="app-header" aria-hidden="true">
      <img src="/icons/favicon.svg" alt="" width="36" height="36"/><span class="app-name">Cada Peso</span>
      <span class="app-glass app-help">${icon('circle-help')}</span><span class="app-glass app-account">Ana ${icon('chevron-down')}</span>
    </div>
    <p class="app-hello">Hola, Ana</p>
    <div class="app-period" aria-hidden="true">
      <span class="app-field app-period-name"><span><span>${period.name}</span><small>${period.start} - ${period.end}</small></span>${icon('chevron-down')}</span>
      <span class="app-field app-square">${icon('plus')}</span><span class="app-field app-square">${icon('settings-2')}</span>
      <span class="app-field app-range">Mes ${icon('chevron-down')}</span><span class="app-field app-range">Año ${icon('chevron-down')}</span><span class="app-field app-square">${icon('calendar')}</span>
    </div>
    <div class="app-balance-title">Balance
      <button type="button" data-action="toggle-hidden" aria-label="${eyeLabel}">${icon(state.hidden ? 'eye-off' : 'eye')}</button>
    </div>
    ${ring(state)}
    <p class="app-budget">restante del presupuesto · de $${state.hidden ? HIDDEN_AMOUNT : amountText(state.budget)}</p>
    <div class="app-actions">
      <button type="button" class="app-new" data-action="open-sheet">${icon('plus', '', 2.5)}Nueva transacción</button>
      <span class="app-field app-import" aria-hidden="true">${icon('upload')}Importar</span>
    </div>
    <p class="app-quick-title">Anotar gasto rápido</p>
    <div class="app-quick-row">${quick}</div>
    <div class="app-tabs" aria-hidden="true">${tabs}</div>
  </div>
  <div class="app-toast-region" role="status" data-toast></div>`;
}

export function sheet(state: DemoState, period: Period, categoryId: string | null): string {
  const options = state.categories
    .map((category) => `<option value="${category.id}"${category.id === categoryId ? ' selected' : ''}>${category.icon} ${category.name}</option>`)
    .join('');
  return `<div class="app-sheet" data-sheet>
    <button type="button" class="app-overlay" data-action="close-sheet" aria-label="Cerrar" tabindex="-1"></button>
    <form class="app-panel" role="dialog" aria-label="Nueva transacción" tabindex="-1" data-sheet-form novalidate>
      <div class="app-panel-body">
        <span class="app-grab" aria-hidden="true"></span>
        <button type="button" class="app-close" data-action="close-sheet" aria-label="Cerrar">${icon('x')}</button>
        <p class="app-panel-title">Nueva transacción</p>
        <div class="app-segment" aria-hidden="true"><span data-active="true">Gasto</span><span>Ingreso</span></div>
        <label for="app-amount">Monto</label>
        <input id="app-amount" name="amount" class="app-input app-amount" inputmode="decimal" autocomplete="off" placeholder="0" aria-describedby="app-amount-error"/>
        <p class="app-error" id="app-amount-error" data-error="amount"></p>
        <label for="app-description">Descripción (opcional)</label>
        <input id="app-description" class="app-input app-tall" autocomplete="off" maxlength="80" placeholder="Ej. Compra del supermercado"/>
        <label for="app-category">Categoría</label>
        <span class="app-select"><select id="app-category" name="category" class="app-input app-tall" aria-describedby="app-category-error">
          <option value="" disabled${categoryId ? '' : ' selected'}>Elige una categoría de gasto</option>${options}</select>${icon('chevron-down')}</span>
        <p class="app-error" id="app-category-error" data-error="category"></p>
        <div aria-hidden="true">
          <span class="app-label">Fecha</span>
          <span class="app-input app-date">${period.today}${icon('calendar-days')}</span>
          <p class="app-hint">Periodo: ${period.start} al ${period.end}.</p>
          <p class="app-details"><span>Detalles <span>(opcional)</span></span>${icon('chevron-down')}</p>
        </div>
      </div>
      <div class="app-panel-footer">
        <button type="button" class="app-cancel" data-action="close-sheet">Cancelar</button>
        <button type="submit" class="app-save">Guardar gasto</button>
      </div>
    </form>
  </div>`;
}

export function toast(text: string): string {
  return `<p class="app-toast">${icon('check', '', 3)}${text}</p>`;
}
