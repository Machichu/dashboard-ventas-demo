// Cálculos de indicadores sobre las filas filtradas

export const suma = (arr, k) => arr.reduce((s, x) => s + x[k], 0);

export function media(nums) {
  return nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;
}

export function mediana(nums) {
  if (!nums.length) return 0;
  const s = [...nums].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export function desvioEstandar(nums) {
  if (nums.length < 2) return 0;
  const mu = media(nums);
  return Math.sqrt(nums.reduce((s, x) => s + (x - mu) ** 2, 0) / (nums.length - 1));
}

export function agrupar(filas, clave, campo = 'monto') {
  const m = new Map();
  for (const f of filas) m.set(f[clave], (m.get(f[clave]) || 0) + f[campo]);
  return [...m.entries()].map(([nombre, valor]) => ({ nombre, valor }));
}

// Totales por mes: { mes: '2026-01', monto, unidades }
export function porMes(filas) {
  const m = new Map();
  for (const f of filas) {
    const k = f.fecha.slice(0, 7);
    const acc = m.get(k) || { mes: k, monto: 0, unidades: 0 };
    acc.monto += f.monto;
    acc.unidades += f.unidades;
    m.set(k, acc);
  }
  return [...m.values()].sort((a, b) => a.mes.localeCompare(b.mes));
}

// Ventas totales por día (para media, mediana y desvío diarios)
export function totalesDiarios(filas) {
  const m = new Map();
  for (const f of filas) m.set(f.fecha, (m.get(f.fecha) || 0) + f.monto);
  return [...m.values()];
}

export const pesos = (n) =>
  new Intl.NumberFormat('es-UY', { style: 'currency', currency: 'UYU', maximumFractionDigits: 0 }).format(n);

export const numero = (n) => new Intl.NumberFormat('es-UY', { maximumFractionDigits: 0 }).format(n);
