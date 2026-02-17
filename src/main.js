import '@material/web/all.js';
import {styles as typescaleStyles} from '@material/web/typography/md-typescale-styles.js';

document.adoptedStyleSheets.push(typescaleStyles.styleSheet);

const $ = (s) => document.querySelector(s);

const menuMore = $('#menuMore');
const btnMore = $('#btnMore');

btnMore.addEventListener('click', () => {
  menuMore.open = !menuMore.open;
});

const dlgNew = $('#dlgNew');
const btnNew = $('#btnNew');
btnNew.addEventListener('click', async () => {
  await dlgNew.show();
});

const dlgSummary = $('#dlgSummary');
$('#btnCloseSum').addEventListener('click', () => dlgSummary.close());

/** Mock de órdenes (UI first, API later) */
let orders = [
  { ot: 'OT-2034', plates: 'TCG544B', car: 'Nissan Versa', type: 'Ingreso', step: 'Pintura', parts: 60 },
  { ot: 'OT-1980', plates: 'SRP120A', car: 'VW Jetta', type: 'Presupuesto', step: 'Valuación', parts: 15 },
  { ot: 'OT-2101', plates: 'JDK7721', car: 'Kia Rio', type: 'Entrega', step: 'QC Final', parts: 100 },
  { ot: 'OT-2077', plates: 'PNA4432', car: 'Toyota Corolla', type: 'Ingreso', step: 'Lámina', parts: 35 },
];

let activeFilter = 'Todas';
let query = '';

const listOrders = $('#listOrders');

function render() {
  const q = query.trim().toLowerCase();

  const filtered = orders.filter(o => {
    const byFilter = activeFilter === 'Todas' ? true : o.type === activeFilter;
    const byQuery = !q
      ? true
      : `${o.ot} ${o.plates} ${o.car}`.toLowerCase().includes(q);
    return byFilter && byQuery;
  });

  listOrders.innerHTML = '';

  filtered.forEach((o, idx) => {
    const item = document.createElement('md-list-item');
    item.type = 'button';

    item.innerHTML = `
      <md-icon slot="start">directions_car</md-icon>
      <div slot="headline">${o.car} • ${o.plates}</div>
      <div slot="supporting-text">${o.ot} • ${o.type} • Proceso: ${o.step} • Refacciones ${o.parts}%</div>
      <md-icon slot="end">chevron_right</md-icon>
    `;

    item.addEventListener('click', async () => {
      $('#sumTitle').textContent = `${o.car} • ${o.plates}`;
      $('#sumBody').innerHTML = `
        <div class="md-typescale-body-medium">
          <b>${o.ot}</b><br/>
          Tipo: ${o.type}<br/>
          Proceso actual: ${o.step}<br/>
          Refacciones: ${o.parts}%<br/><br/>
          <span class="muted">Este resumen luego se vuelve “copy/paste” para WhatsApp 👀</span>
        </div>
      `;
      await dlgSummary.show();
    });

    listOrders.appendChild(item);

    if (idx !== filtered.length - 1) {
      const div = document.createElement('md-divider');
      div.setAttribute('role', 'separator');
      div.setAttribute('tabindex', '-1');
      listOrders.appendChild(div);
    }
  });
}

render();

/** Filtros (chip set) */
$('#cgFilters').querySelectorAll('md-filter-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    // selección única
    $('#cgFilters').querySelectorAll('md-filter-chip').forEach(c => c.selected = false);
    chip.selected = true;
    activeFilter = chip.getAttribute('label') ?? 'Todas';
    render();
  });
});

/** Search */
$('#tfSearch').addEventListener('input', (e) => {
  query = e.target.value ?? '';
  render();
});

/** Tabs => paneles */
const tabs = $('#tabs');
tabs.addEventListener('change', () => {
  const activeTab = tabs.querySelector('md-primary-tab[active]');
  const id = activeTab?.getAttribute('aria-controls');

  document.querySelectorAll('.panel').forEach(p => p.hidden = true);
  if (id) document.getElementById(id).hidden = false;
});

/** Dialog returnValue (crear mock) */
dlgNew.addEventListener('close', () => {
  if (dlgNew.returnValue !== 'ok') return;

  const plates = $('#fPlaca').value?.trim();
  if (!plates) return;

  const car = ($('#fModelo').value?.trim() || 'Vehículo');
  const type = $('#fTipo').value || 'Presupuesto';

  const nextOt = `OT-${Math.floor(2000 + Math.random() * 999)}`;
  orders = [{ ot: nextOt, plates, car, type, step: 'Recepción', parts: 0 }, ...orders];

  // limpiezas rápidas
  $('#fPlaca').value = '';
  $('#fModelo').value = '';
  $('#fTipo').value = 'Presupuesto';

  render();
});
