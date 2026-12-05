import React, { useMemo } from 'react';
import { Transaction } from '../types';
import { formatRp, toDateInputValue } from '../utils/format';

interface SalesChartProps {
  transactions: Transaction[];
  height?: number;
}

const DAY_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export const SalesChart: React.FC<SalesChartProps> = ({
  transactions,
  height = 170,
}) => {
  const series = useMemo(() => {
    const now = new Date();
    const days: Array<{ key: string; label: string; total: number }> = [];

    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      days.push({
        key: toDateInputValue(d),
        label: DAY_NAMES[d.getDay()],
        total: 0,
      });
    }

    const byDay = new Map(days.map((d) => [d.key, d]));
    transactions.forEach((tx) => {
      const key = toDateInputValue(new Date(tx.createdAt));
      const target = byDay.get(key);
      if (target) {
        target.total += tx.total;
      }
    });

    return days;
  }, [transactions]);

  const maxVal = Math.max(100000, ...series.map((s) => s.total));
  const width = 560;
  const padLeft = 48;
  const padRight = 18;
  const padTop = 16;
  const padBottom = 28;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const points = series.map((item, idx) => {
    const x = padLeft + (idx / (series.length - 1)) * plotW;
    const y = padTop + plotH - (item.total / maxVal) * plotH;
    return { ...item, x, y };
  });

  // Smooth cubic bezier path
  const linePath = points.reduce((acc, pt, idx) => {
    if (idx === 0) return `M ${pt.x} ${pt.y}`;
    const prev = points[idx - 1];
    const cx = (prev.x + pt.x) / 2;
    return `${acc} C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
  }, '');

  const areaPath = `${linePath} L ${points[points.length - 1].x} ${padTop + plotH} L ${points[0].x} ${padTop + plotH} Z`;

  const yTicks = [0, 0.5, 1].map((ratio) => ({
    y: padTop + plotH - ratio * plotH,
    label:
      ratio === 0
        ? '0'
        : maxVal >= 1000000
          ? `${((maxVal * ratio) / 1000000).toFixed(1)}jt`
          : `${Math.round((maxVal * ratio) / 1000)}k`,
  }));

  return (
    <div className="w-full overflow-hidden">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto select-none"
        role="img"
        aria-label="Grafik penjualan 7 hari terakhir"
      >
        <defs>
          <linearGradient id="warungChartFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D61F26" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#D61F26" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Horizontal grid lines */}
        {yTicks.map((tick) => (
          <g key={tick.label}>
            <line
              x1={padLeft}
              y1={tick.y}
              x2={width - padRight}
              y2={tick.y}
              stroke="#EAECF0"
              strokeDasharray="3 3"
            />
            <text
              x={padLeft - 8}
              y={tick.y + 4}
              textAnchor="end"
              fontSize="11"
              fontWeight="600"
              fill="#98A2B3"
            >
              {tick.label}
            </text>
          </g>
        ))}

        {/* Area & Curve */}
        <path d={areaPath} fill="url(#warungChartFill)" />
        <path
          d={linePath}
          fill="none"
          stroke="#D61F26"
          strokeWidth="2.75"
          strokeLinecap="round"
        />

        {/* Data dots & X labels */}
        {points.map((pt) => (
          <g key={pt.key}>
            <circle
              cx={pt.x}
              cy={pt.y}
              r="4.2"
              fill="#FFFFFF"
              stroke="#D61F26"
              strokeWidth="2.5"
            >
              <title>
                {pt.label}: {formatRp(pt.total)}
              </title>
            </circle>
            <text
              x={pt.x}
              y={height - 6}
              textAnchor="middle"
              fontSize="11"
              fontWeight="600"
              fill="#667085"
            >
              {pt.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};
