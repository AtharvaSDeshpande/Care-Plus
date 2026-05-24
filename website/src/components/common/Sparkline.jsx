import { useMemo } from 'react';
import { Box, useTheme } from '@mui/material';

export const Sparkline = ({
  data,
  width = 120,
  height = 36,
  color,
  fill = true,
  target,
}) => {
  const theme = useTheme();
  const stroke = color || theme.palette.primary.main;

  const { path, area, lastPoint, bandPath, min, max } = useMemo(() => {
    if (!data || data.length === 0) return {};
    const padding = 3;
    const w = width;
    const h = height;
    const lo = Math.min(...data, ...(target || []));
    const hi = Math.max(...data, ...(target || []));
    const range = hi - lo || 1;

    const x = (i) => padding + (i * (w - padding * 2)) / (data.length - 1 || 1);
    const y = (v) => padding + (1 - (v - lo) / range) * (h - padding * 2);

    const pts = data.map((v, i) => [x(i), y(v)]);
    const pathStr = pts.map(([px, py], i) => `${i === 0 ? 'M' : 'L'}${px.toFixed(2)},${py.toFixed(2)}`).join(' ');
    const areaStr = `${pathStr} L ${pts[pts.length - 1][0].toFixed(2)},${h - padding} L ${pts[0][0].toFixed(2)},${h - padding} Z`;

    let bandStr = null;
    if (target && target.length === 2) {
      const [tLow, tHigh] = target;
      const yLow = y(tLow);
      const yHigh = y(tHigh);
      bandStr = `M ${padding},${yHigh} L ${w - padding},${yHigh} L ${w - padding},${yLow} L ${padding},${yLow} Z`;
    }

    return {
      path: pathStr,
      area: areaStr,
      lastPoint: pts[pts.length - 1],
      bandPath: bandStr,
      min: lo,
      max: hi,
    };
  }, [data, width, height, target]);

  if (!data || data.length === 0) {
    return (
      <Box sx={{ width, height, borderRadius: 1, background: 'rgba(38,50,56,0.04)' }} />
    );
  }

  return (
    <Box
      component="svg"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      sx={{ display: 'block', overflow: 'visible' }}
      role="img"
      aria-label={`Trend from ${min} to ${max}`}
    >
      <defs>
        <linearGradient id={`spark-${stroke}-${data.length}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.32" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      {bandPath && (
        <path
          d={bandPath}
          fill={theme.palette.primary.main}
          fillOpacity={0.06}
          stroke="none"
        />
      )}
      {fill && (
        <path
          d={area}
          fill={`url(#spark-${stroke}-${data.length})`}
          stroke="none"
        />
      )}
      <path
        d={path}
        fill="none"
        stroke={stroke}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {lastPoint && (
        <>
          <circle
            cx={lastPoint[0]}
            cy={lastPoint[1]}
            r={4.5}
            fill="white"
            stroke={stroke}
            strokeWidth={1.8}
          />
        </>
      )}
    </Box>
  );
};
