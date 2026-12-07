// Reservas de ejemplo para que el panel de la demo no abra vacío (solo modo demo, una vez por navegador).
const NOMBRES = [['Martina G.', 2, '20:00', ''], ['Lucas y amigos', 6, '21:00', 'Queremos la Torre Madrid ($75.000).'], ['Sofía R.', 3, '21:30', 'Cumpleaños, ¿se puede traer torta?'],
  ['Joaquín P.', 4, '22:00', 'Queremos la Torre de Pintxos ($70.000).'], ['Valentina', 2, '22:30', ''], ['Grupo oficina', 8, '20:30', 'After de fin de año'], ['Tomás B.', 2, '21:00', 'Mesa afuera si se puede']];
const fecha = (d) => { const f = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Argentina/Buenos_Aires' })); f.setDate(f.getDate() + d); return `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`; };
export async function sembrar(store, config) {
  try {
    if (config.modo === 'produccion' || localStorage.getItem('lm-semilla2')) return;
    localStorage.setItem('lm-semilla2', '1');
    if ((await store.getReservas()).length) return;
    for (const [i, [nombre, personas, hora, comentario]] of NOMBRES.entries()) {
      const r = await store.createReserva({ fecha: fecha(i < 4 ? 0 : 1), hora, personas, nombre, telefono: '11 5' + String(1000000 + i * 137531).slice(0, 7), email: '', comentario });
      if (i % 2 === 0) await store.updateReserva(r.id, { estado: 'confirmada' });
    }
  } catch (e) { console.warn('[demo] semilla', e.message); }
}
