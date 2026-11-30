# Dashboard de Ventas · Demo

Dashboard web para analizar ventas de una cadena de comercios ficticia en Maldonado, Uruguay.

**🔗 Demo en vivo:** https://machichu.github.io/dashboard-ventas-demo/

Es una versión demo, con datos inventados, del tipo de dashboard que desarrollo en mi trabajo como Full Stack Developer. No contiene código ni datos de ninguna empresa.

## Funcionalidades

- **Filtros combinables** por categoría, sucursal y rango de fechas.
- **Indicadores (KPIs):** ventas totales, unidades vendidas, promedio, mediana y desvío estándar de las ventas diarias.
- **Gráficos interactivos:** evolución mensual (líneas), ventas por sucursal (barras) y participación por categoría (dona).
- **Tabla de detalle** con el porcentaje de cada categoría sobre el total.
- **Diseño responsive**, usable en celular.
- **Datos generados de forma determinística** (semilla fija), con estacionalidad de verano y fines de semana.

## Tecnologías

React 18 · Vite · Recharts · Styled Components · GitHub Actions + GitHub Pages

## Estructura

```
src/
├── App.jsx     # Interfaz: filtros, KPIs, gráficos y tabla
├── data.js     # Generador de datos ficticios
└── stats.js    # Cálculos estadísticos y agrupaciones
```

## Cómo correrlo localmente

```bash
npm install
npm run dev
```

Cada push a `main` compila el proyecto y lo publica en GitHub Pages automáticamente.

---

Hecho por [Matías Rodríguez](https://www.linkedin.com/in/matias-rodriguez-088z4/) · Tecnólogo en Informática (UTEC)
