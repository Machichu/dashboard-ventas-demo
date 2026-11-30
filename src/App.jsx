import { useMemo, useState } from 'react';
import styled, { createGlobalStyle } from 'styled-components';
import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from 'recharts';
import { generarVentas, CATEGORIAS, SUCURSALES } from './data.js';
import {
  suma, media, mediana, desvioEstandar, agrupar, porMes, totalesDiarios, pesos, numero,
} from './stats.js';

const VENTAS = generarVentas();
const COLORES = ['#2563eb', '#16a34a', '#f59e0b', '#db2777', '#7c3aed'];
const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const etiquetaMes = (k) => `${MESES[Number(k.slice(5, 7)) - 1]} ${k.slice(2, 4)}`;
const compacto = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}k` : n);

export default function App() {
  const [categorias, setCategorias] = useState(CATEGORIAS);
  const [sucursales, setSucursales] = useState(SUCURSALES);
  const [desde, setDesde] = useState('2025-11-01');
  const [hasta, setHasta] = useState('2026-10-31');

  const alternar = (lista, setLista, valor) =>
    setLista(lista.includes(valor) ? lista.filter((v) => v !== valor) : [...lista, valor]);

  const filtradas = useMemo(
    () =>
      VENTAS.filter(
        (f) =>
          categorias.includes(f.categoria) &&
          sucursales.includes(f.sucursal) &&
          f.fecha >= desde &&
          f.fecha <= hasta
      ),
    [categorias, sucursales, desde, hasta]
  );

  const kpis = useMemo(() => {
    const diarios = totalesDiarios(filtradas);
    return {
      total: suma(filtradas, 'monto'),
      unidades: suma(filtradas, 'unidades'),
      promedio: media(diarios),
      mediana: mediana(diarios),
      desvio: desvioEstandar(diarios),
    };
  }, [filtradas]);

  const mensual = useMemo(() => porMes(filtradas).map((m) => ({ ...m, etiqueta: etiquetaMes(m.mes) })), [filtradas]);
  const porSucursal = useMemo(() => agrupar(filtradas, 'sucursal').sort((a, b) => b.valor - a.valor), [filtradas]);
  const porCategoria = useMemo(() => agrupar(filtradas, 'categoria').sort((a, b) => b.valor - a.valor), [filtradas]);

  const reiniciar = () => {
    setCategorias(CATEGORIAS);
    setSucursales(SUCURSALES);
    setDesde('2025-11-01');
    setHasta('2026-10-31');
  };

  return (
    <>
      <Global />
      <Page>
        <Header>
          <div>
            <h1>Dashboard de Ventas</h1>
            <p>Demo con datos ficticios de una cadena de comercios en Maldonado.</p>
          </div>
          <Reset onClick={reiniciar}>Restablecer filtros</Reset>
        </Header>

        <Filtros>
          <Grupo>
            <span>Categoría</span>
            <Chips>
              {CATEGORIAS.map((c) => (
                <Chip key={c} $activo={categorias.includes(c)} onClick={() => alternar(categorias, setCategorias, c)}>
                  {c}
                </Chip>
              ))}
            </Chips>
          </Grupo>
          <Grupo>
            <span>Sucursal</span>
            <Chips>
              {SUCURSALES.map((s) => (
                <Chip key={s} $activo={sucursales.includes(s)} onClick={() => alternar(sucursales, setSucursales, s)}>
                  {s}
                </Chip>
              ))}
            </Chips>
          </Grupo>
          <Grupo>
            <span>Rango de fechas</span>
            <Fechas>
              <input type="date" value={desde} min="2025-01-01" max={hasta} onChange={(e) => setDesde(e.target.value)} />
              <span>a</span>
              <input type="date" value={hasta} min={desde} max="2026-10-31" onChange={(e) => setHasta(e.target.value)} />
            </Fechas>
          </Grupo>
        </Filtros>

        {filtradas.length === 0 ? (
          <Vacio>No hay datos para los filtros elegidos.</Vacio>
        ) : (
          <>
            <Kpis>
              <Kpi><span>Ventas totales</span><strong>{pesos(kpis.total)}</strong></Kpi>
              <Kpi><span>Unidades vendidas</span><strong>{numero(kpis.unidades)}</strong></Kpi>
              <Kpi><span>Promedio diario</span><strong>{pesos(kpis.promedio)}</strong></Kpi>
              <Kpi><span>Mediana diaria</span><strong>{pesos(kpis.mediana)}</strong></Kpi>
              <Kpi><span>Desvío estándar diario</span><strong>{pesos(kpis.desvio)}</strong></Kpi>
            </Kpis>

            <Grid>
              <Card $ancho>
                <h2>Evolución mensual de ventas</h2>
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={mensual} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="etiqueta" tick={{ fontSize: 12 }} />
                    <YAxis tickFormatter={compacto} tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(v) => pesos(v)} />
                    <Line type="monotone" dataKey="monto" name="Ventas" stroke="#2563eb" strokeWidth={2.5} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </Card>

              <Card>
                <h2>Ventas por sucursal</h2>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={porSucursal} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="nombre" tick={{ fontSize: 12 }} />
                    <YAxis tickFormatter={compacto} tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(v) => pesos(v)} />
                    <Bar dataKey="valor" name="Ventas" fill="#16a34a" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Card>

              <Card>
                <h2>Participación por categoría</h2>
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie data={porCategoria} dataKey="valor" nameKey="nombre" innerRadius={55} outerRadius={90} paddingAngle={2}>
                      {porCategoria.map((c) => (
                        <Cell key={c.nombre} fill={COLORES[CATEGORIAS.indexOf(c.nombre)]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => pesos(v)} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </Card>
            </Grid>

            <Card>
              <h2>Detalle por categoría</h2>
              <Tabla>
                <thead>
                  <tr><th>Categoría</th><th>Ventas</th><th>% del total</th></tr>
                </thead>
                <tbody>
                  {porCategoria.map((c) => (
                    <tr key={c.nombre}>
                      <td>{c.nombre}</td>
                      <td>{pesos(c.valor)}</td>
                      <td>{((c.valor / kpis.total) * 100).toFixed(1)}%</td>
                    </tr>
                  ))}
                </tbody>
              </Tabla>
            </Card>
          </>
        )}

        <Pie_>
          Proyecto de portfolio de Matías Rodríguez · React, Vite, Recharts y Styled Components ·{' '}
          <a href="https://github.com/Machichu/dashboard-ventas-demo">Código en GitHub</a>
        </Pie_>
      </Page>
    </>
  );
}

const Global = createGlobalStyle`
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; background: #f3f4f6; color: #111827;
    font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; }
`;
const Page = styled.main`max-width: 1200px; margin: 0 auto; padding: 24px 16px 40px;`;
const Header = styled.header`
  display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; flex-wrap: wrap; margin-bottom: 16px;
  h1 { margin: 0; font-size: 1.75rem; }
  p { margin: 4px 0 0; color: #6b7280; }
`;
const Reset = styled.button`
  border: 1px solid #d1d5db; background: #fff; border-radius: 8px; padding: 8px 14px; cursor: pointer; font: inherit;
  &:hover { background: #f9fafb; }
`;
const Filtros = styled.section`
  background: #fff; border-radius: 12px; padding: 16px; display: grid; gap: 14px; margin-bottom: 16px;
  box-shadow: 0 1px 2px rgba(0,0,0,.06);
`;
const Grupo = styled.div`
  display: flex; flex-wrap: wrap; align-items: center; gap: 10px;
  > span { font-weight: 600; min-width: 130px; font-size: .9rem; }
`;
const Chips = styled.div`display: flex; flex-wrap: wrap; gap: 8px;`;
const Chip = styled.button`
  border-radius: 999px; padding: 6px 12px; cursor: pointer; font: inherit; font-size: .875rem;
  border: 1px solid ${(p) => (p.$activo ? '#2563eb' : '#d1d5db')};
  background: ${(p) => (p.$activo ? '#2563eb' : '#fff')};
  color: ${(p) => (p.$activo ? '#fff' : '#374151')};
`;
const Fechas = styled.div`
  display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
  input { border: 1px solid #d1d5db; border-radius: 8px; padding: 6px 8px; font: inherit; }
`;
const Kpis = styled.section`
  display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; margin-bottom: 16px;
`;
const Kpi = styled.div`
  background: #fff; border-radius: 12px; padding: 14px 16px; box-shadow: 0 1px 2px rgba(0,0,0,.06);
  span { display: block; color: #6b7280; font-size: .85rem; }
  strong { display: block; font-size: 1.35rem; margin-top: 4px; }
`;
const Grid = styled.section`
  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; margin-bottom: 16px;
  @media (max-width: 800px) { grid-template-columns: 1fr; }
`;
const Card = styled.div`
  background: #fff; border-radius: 12px; padding: 16px; box-shadow: 0 1px 2px rgba(0,0,0,.06);
  grid-column: ${(p) => (p.$ancho ? '1 / -1' : 'auto')};
  h2 { margin: 0 0 12px; font-size: 1rem; }
`;
const Tabla = styled.table`
  width: 100%; border-collapse: collapse; font-size: .9rem;
  th, td { text-align: left; padding: 8px; border-bottom: 1px solid #e5e7eb; }
  th:not(:first-child), td:not(:first-child) { text-align: right; }
  th { color: #6b7280; font-weight: 600; }
`;
const Vacio = styled.p`background: #fff; border-radius: 12px; padding: 32px; text-align: center; color: #6b7280;`;
const Pie_ = styled.footer`
  margin-top: 24px; text-align: center; color: #6b7280; font-size: .85rem;
  a { color: #2563eb; }
`;
