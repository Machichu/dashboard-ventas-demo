// Datos 100% ficticios, generados de forma determinística (misma semilla = mismos datos).

export const CATEGORIAS = ['Bebidas', 'Almacén', 'Limpieza', 'Lácteos', 'Panadería'];
export const SUCURSALES = ['Maldonado', 'Punta del Este', 'San Carlos', 'Piriápolis'];

const PRECIO_BASE = { Bebidas: 120, Almacén: 95, Limpieza: 140, Lácteos: 80, Panadería: 60 };
const PESO_SUCURSAL = { Maldonado: 1.3, 'Punta del Este': 1.6, 'San Carlos': 0.9, Piriápolis: 0.7 };

// Generador pseudoaleatorio simple (mulberry32)
function rng(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Una fila por día, sucursal y categoría durante 2025-2026
export function generarVentas() {
  const rand = rng(2026);
  const filas = [];
  const inicio = new Date(2025, 0, 1);
  const fin = new Date(2026, 9, 31);
  for (let d = new Date(inicio); d <= fin; d.setDate(d.getDate() + 1)) {
    const mes = d.getMonth();
    // temporada alta en verano (dic-feb) en la costa
    const temporada = mes === 11 || mes <= 1 ? 1.8 : mes === 2 ? 1.2 : 1;
    const finde = d.getDay() === 0 || d.getDay() === 6 ? 1.25 : 1;
    for (const sucursal of SUCURSALES) {
      for (const categoria of CATEGORIAS) {
        const extraCosta = sucursal === 'Punta del Este' ? temporada * 1.15 : temporada;
        const unidades = Math.round((8 + rand() * 22) * PESO_SUCURSAL[sucursal] * extraCosta * finde);
        const precio = PRECIO_BASE[categoria] * (0.9 + rand() * 0.25);
        filas.push({
          fecha: d.toISOString().slice(0, 10),
          sucursal,
          categoria,
          unidades,
          monto: Math.round(unidades * precio),
        });
      }
    }
  }
  return filas;
}
