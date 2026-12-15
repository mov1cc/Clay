import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import type { ChartBar } from '../data/studioData';

interface RevenueChartProps {
  bars: ChartBar[];
  yAxisLabels: [string, string, string, string];
  targetLineRatio: number;
  periodKey: string;
}

export function RevenueChart({
  bars,
  yAxisLabels,
  targetLineRatio,
  periodKey,
}: RevenueChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const startX = 64;
  const totalWidth = 536;
  const slotWidth = totalWidth / Math.max(1, bars.length);
  const barWidth = Math.min(48, slotWidth * 0.55);
  const baselineY = 170;
  const maxBarHeight = 145;
  const targetY = baselineY - Math.min(1, Math.max(0, targetLineRatio)) * 150;

  return (
    <div className="w-full pt-gutter-sm relative">
      <svg
        viewBox="0 0 640 220"
        className="w-full h-56 overflow-visible"
        role="img"
        aria-label="Grafik batang tren omzet penjualan"
      >
        {/* Horizontal Gridlines */}
        <line x1="40" y1="20" x2="620" y2="20" stroke="#2E2D2F" strokeWidth="1" />
        <line x1="40" y1="70" x2="620" y2="70" stroke="#2E2D2F" strokeWidth="1" />
        <line x1="40" y1="120" x2="620" y2="120" stroke="#2E2D2F" strokeWidth="1" />
        <line x1="40" y1="170" x2="620" y2="170" stroke="#2E2D2F" strokeWidth="1" />

        {/* Y-Axis Labels */}
        <text x="32" y="24" textAnchor="end" fill="#A8A6AA" fontFamily="Roboto, sans-serif" style={{ fontVariantNumeric: 'tabular-nums' }} fontSize="11">
          {yAxisLabels[0]}
        </text>
        <text x="32" y="74" textAnchor="end" fill="#A8A6AA" fontFamily="Roboto, sans-serif" style={{ fontVariantNumeric: 'tabular-nums' }} fontSize="11">
          {yAxisLabels[1]}
        </text>
        <text x="32" y="124" textAnchor="end" fill="#A8A6AA" fontFamily="Roboto, sans-serif" style={{ fontVariantNumeric: 'tabular-nums' }} fontSize="11">
          {yAxisLabels[2]}
        </text>
        <text x="32" y="174" textAnchor="end" fill="#A8A6AA" fontFamily="Roboto, sans-serif" style={{ fontVariantNumeric: 'tabular-nums' }} fontSize="11">
          {yAxisLabels[3]}
        </text>

        {/* Target Dashed Line */}
        <motion.line
          key={`target-${periodKey}`}
          x1="40"
          x2="620"
          initial={{ y1: targetY, y2: targetY, opacity: 0.35 }}
          animate={{ y1: targetY, y2: targetY, opacity: 1 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          stroke="#A8A6AA"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />

        {/* Bars */}
        <g>
          {bars.map((item, idx) => {
            const ratio = Math.min(1, item.val / item.max);
            const barHeight = Math.max(8, ratio * maxBarHeight);
            const x = startX + idx * slotWidth + (slotWidth - barWidth) / 2;
            const y = baselineY - barHeight;
            const isLatest = idx === bars.length - 1;
            const isHovered = hoveredIdx === idx;
            const fillColor = isLatest ? '#FFFFFF' : isHovered ? '#C9C6C7' : '#717075';

            return (
              <g
                key={`${periodKey}-${item.label}`}
                className="cursor-pointer outline-none"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onFocus={() => setHoveredIdx(idx)}
                onBlur={() => setHoveredIdx(null)}
                tabIndex={0}
                aria-label={`${item.label}: Rp ${item.val.toFixed(1).replace('.', ',')} juta`}
              >
                {/* Invisible wider hit area for smooth hovering */}
                <rect x={x - 8} y={16} width={barWidth + 16} height={160} fill="transparent" />

                <motion.rect
                  x={x.toFixed(1)}
                  y={y.toFixed(1)}
                  width={barWidth.toFixed(1)}
                  height={barHeight.toFixed(1)}
                  rx="4"
                  fill={fillColor}
                  style={{ transformOrigin: `${(x + barWidth / 2).toFixed(1)}px ${baselineY}px` }}
                  initial={{ scaleY: 0.08, opacity: 0 }}
                  animate={{ scaleY: 1, opacity: 1 }}
                  transition={{
                    duration: 0.42,
                    delay: idx * 0.045,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="transition-colors duration-150"
                />

                <motion.text
                  x={(x + barWidth / 2).toFixed(1)}
                  y="194"
                  textAnchor="middle"
                  fill={isLatest || isHovered ? '#FFFFFF' : '#A8A6AA'}
                  fontFamily="Roboto, sans-serif"
                  fontSize="12"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.25, delay: idx * 0.04 }}
                >
                  {item.label}
                </motion.text>

                <AnimatePresence>
                  {isHovered && (
                    <motion.g
                      pointerEvents="none"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <rect
                        x={Math.min(540, Math.max(44, x + barWidth / 2 - 42))}
                        y={Math.max(4, y - 32)}
                        width="84"
                        height="24"
                        rx="4"
                        fill="#0E0E0E"
                        stroke="#2E2D2F"
                        strokeWidth="1"
                      />
                      <text
                        x={Math.min(582, Math.max(86, x + barWidth / 2))}
                        y={Math.max(20, y - 16)}
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontFamily="Roboto, sans-serif"
                        style={{ fontVariantNumeric: 'tabular-nums' }}
                        fontSize="11"
                        fontWeight="500"
                      >
                        Rp {item.val.toFixed(1).replace('.', ',')} jt
                      </text>
                    </motion.g>
                  )}
                </AnimatePresence>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
