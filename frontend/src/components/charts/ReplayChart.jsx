import '../../pages/route-material.css';
import React, { useEffect, useMemo, useRef } from 'react';
import ChartDataTable from './ChartDataTable';
import { normalizeCandles } from '../../utils/candles';
import {
  createChart,
  CandlestickSeries,
  HistogramSeries,
  LineSeries,
  CrosshairMode,
} from 'lightweight-charts';

const UP_COLOR = '#8CD9C9';
const DOWN_COLOR = '#FFB4AD';

// The actual canvas can consume the same desktop structural roles as the
// surrounding React surfaces. Legacy mobile colors remain exact fallbacks.
function readChartStructure(container) {
  const style = getComputedStyle(container);
  const color = (name, fallback) => {
    const raw = style.getPropertyValue(name).trim();
    if (!/^\d{1,3}\s+\d{1,3}\s+\d{1,3}$/.test(raw)) return fallback;
    const parts = raw.split(/\s+/).map(Number);
    if (parts.some(value => !Number.isInteger(value) || value < 0 || value > 255)) return fallback;
    return '#' + parts.map(value => value.toString(16).padStart(2, '0')).join('');
  };
  return {
    panel: color('--wg-obsidian-panel', '#11212D'),
    line: color('--wg-obsidian-line', '#2B414E'),
    canvas: color('--wg-obsidian-canvas', '#0B1520'),
  };
}

const FORMATTER = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

// Lightweight Charts treats epoch seconds as UTC. These formatters show
// intraday candles in the viewer's own clock (IST for Indian users) instead.
const pad = (n) => String(n).padStart(2, '0');
function isBusinessDay(time) {
  return typeof time === 'string' || (time && typeof time === 'object' && 'year' in time);
}
function toDate(time) {
  if (typeof time === 'number') return new Date(time * 1000);
  if (typeof time === 'string') return new Date(`${time}T00:00:00`);
  return new Date(time.year, time.month - 1, time.day);
}
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function formatDay(d) {
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}
function formatClock(d, withSeconds) {
  const base = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  return withSeconds ? `${base}:${pad(d.getSeconds())}` : base;
}

/**
 * Convert raw candle rows into Lightweight Charts data.
 * Weak/invalid rows are dropped and the result is sorted ascending, because
 * the library throws on out-of-order or duplicate timestamps (the earlier
 * version passed the array straight through, so one bad row blanked the chart).
 */
export { normalizeCandles };

/**
 * Candlestick / line chart with volume.
 *
 * `viewKey` identifies what is being shown (instrument + interval + mode). The
 * visible range is reset only when it changes, so live updates every second
 * never undo the user's own zooming or scrolling.
 */
export default function ReplayChart({
  candles,
  chartType = 'candle',
  heightClass = 'h-72 sm:h-[420px]',
  viewKey = 'default',
  showSeconds = false,
  initialBars = 90,
}) {
  const rows = useMemo(() => normalizeCandles(candles), [candles]);
  const containerRef = useRef(null);
  const legendRef = useRef(null);
  const chartRef = useRef(null);
  const seriesRef = useRef(null);
  const appliedViewKeyRef = useRef(null);
  const revealStateRef = useRef({ key: null, type: null, shown: false, pending: false });
  const showSecondsRef = useRef(showSeconds);
  showSecondsRef.current = showSeconds;

  // Create once; autoSize keeps the chart filling its parent through any
  // sidebar/grid/layout change without manual resize listeners.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const structure = readChartStructure(container);
    const desktopMaterial = window.matchMedia('(min-width: 1280px)');
    const chart = createChart(container, {
      autoSize: true,
      layout: {
        background: { color: structure.panel },
        textColor: '#B3C8D1',
        fontSize: 13,
        fontFamily:
          "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
        attributionLogo: false,
      },
      grid: {
        vertLines: { visible: false, color: structure.line },
        horzLines: { color: structure.line },
      },
      rightPriceScale: { borderColor: structure.line, scaleMargins: { top: 0.08, bottom: 0.22 } },
      timeScale: {
        borderColor: structure.line,
        timeVisible: false,
        rightOffset: 4,
        barSpacing: 8,
        minBarSpacing: 2,
        tickMarkFormatter: (time, tickMarkType) => {
          const d = toDate(time);
          if (isBusinessDay(time)) {
            return tickMarkType === 0 ? String(d.getFullYear()) : `${d.getDate()} ${MONTHS[d.getMonth()]}`;
          }
          // 0 year, 1 month, 2 day, 3 time, 4 time with seconds
          if (tickMarkType <= 2) return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
          return formatClock(d, tickMarkType === 4);
        },
      },
      crosshair: {
        mode: desktopMaterial.matches ? CrosshairMode.Magnet : CrosshairMode.Normal,
        vertLine: { color: '#8CA2C1', width: 1, style: 3, labelBackgroundColor: structure.canvas },
        horzLine: { color: '#8CA2C1', width: 1, style: 3, labelBackgroundColor: structure.canvas },
      },
      localization: {
        priceFormatter: (price) => `₹${FORMATTER.format(Number(price) || 0)}`,
        timeFormatter: (time) => {
          const d = toDate(time);
          if (isBusinessDay(time)) return formatDay(d);
          return `${formatDay(d)}, ${formatClock(d, showSecondsRef.current)}`;
        },
      },
    });

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: UP_COLOR,
      downColor: DOWN_COLOR,
      borderUpColor: UP_COLOR,
      borderDownColor: DOWN_COLOR,
      borderVisible: true,
      wickUpColor: UP_COLOR,
      wickDownColor: DOWN_COLOR,
      priceFormat: { type: 'price', precision: 2, minMove: 0.05 },
    });
    const lineSeries = chart.addSeries(LineSeries, {
      color: '#A1CBE8',
      lineWidth: 2,
      priceFormat: { type: 'price', precision: 2, minMove: 0.05 },
      visible: false,
    });
    const volumeSeries = chart.addSeries(HistogramSeries, {
      priceFormat: { type: 'volume' },
      priceScaleId: 'volume',
      lastValueVisible: false,
      priceLineVisible: false,
    });
    chart.priceScale('volume').applyOptions({
      scaleMargins: { top: 0.82, bottom: 0 },
    });

    // Lightweight OHLC legend driven imperatively so hovering stays cheap.
    const crosshairHandler = (param) => {
      const el = legendRef.current;
      if (!el) return;
      const bar = param?.seriesData?.get(candleSeries);
      if (!bar || bar.open === undefined) {
        el.textContent = 'Hover the chart to see open, high, low and close';
        el.classList.remove('text-emerald-600', 'text-rose-600');
        return;
      }
      const isUp = bar.close >= bar.open;
      el.textContent = [
        `Open ₹${FORMATTER.format(bar.open)}`,
        `High ₹${FORMATTER.format(bar.high)}`,
        `Low ₹${FORMATTER.format(bar.low)}`,
        `Close ₹${FORMATTER.format(bar.close)}`,
      ].join('   ');
      el.classList.toggle('text-emerald-600', isUp);
      el.classList.toggle('text-rose-600', !isUp);
    };
    chart.subscribeCrosshairMove(crosshairHandler);

    chartRef.current = chart;
    seriesRef.current = { candleSeries, lineSeries, volumeSeries };

    // Resizing across the desktop breakpoint updates paint roles only.
    // Do not recreate the chart, reset its range, or modify any candle values.
    const updateMaterial = () => {
      const paint = readChartStructure(container);
      chart.applyOptions({
        layout: { background: { color: paint.panel } },
        grid: { vertLines: { visible: false, color: paint.line }, horzLines: { color: paint.line } },
        rightPriceScale: { borderColor: paint.line },
        timeScale: { borderColor: paint.line },
        crosshair: { mode: desktopMaterial.matches ? CrosshairMode.Magnet : CrosshairMode.Normal, vertLine: { labelBackgroundColor: paint.canvas }, horzLine: { labelBackgroundColor: paint.canvas } },
      });
    };
    desktopMaterial.addEventListener?.('change', updateMaterial);

    return () => {
      desktopMaterial.removeEventListener?.('change', updateMaterial);
      chart.unsubscribeCrosshairMove(crosshairHandler);
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
      appliedViewKeyRef.current = null;
    };
  }, []);

  // Push data on every update without recreating the chart.
  useEffect(() => {
    const refs = seriesRef.current;
    const chart = chartRef.current;
    if (!refs || !chart) return;

    const isIntraday = rows.some((row) => typeof row.time === 'number');
    chart.timeScale().applyOptions({ timeVisible: isIntraday, secondsVisible: isIntraday && showSeconds });

    refs.volumeSeries.setData(
      rows
        .filter((r) => r.volume !== null)
        .map((r) => ({
          time: r.time,
          value: r.volume,
          color: r.close >= r.open ? 'rgba(140,217,201,0.48)' : 'rgba(255,180,173,0.48)',
        }))
    );

    const isLine = chartType === 'line';
    refs.candleSeries.applyOptions({ visible: !isLine });
    refs.lineSeries.applyOptions({ visible: isLine });
    refs.candleSeries.setData(rows.map(({ time, open, high, low, close }) => ({ time, open, high, low, close })));
    refs.lineSeries.setData(rows.map((r) => ({ time: r.time, value: r.close })));

    if (rows.length === 0) {
      if (legendRef.current) legendRef.current.textContent = 'No candle data available yet';
      appliedViewKeyRef.current = null;
      return;
    }

    // Only frame the view when the instrument/interval changes.
    if (appliedViewKeyRef.current !== viewKey) {
      appliedViewKeyRef.current = viewKey;
      // Always frame at least ~40 slots so one or two candles do not balloon
      // to fill the whole chart.
      const bars = Math.max(Math.min(rows.length, initialBars), 40);
      chart.timeScale().setVisibleLogicalRange({
        from: rows.length - bars - 0.5,
        to: rows.length - 1 + 4,
      });
    }
  }, [rows, chartType, viewKey, showSeconds, initialBars]);

  // A finite opacity-only reveal follows a real instrument/interval/mode or
  // candle/line change. Streaming candle updates never animate. No price,
  // candle, axis value, or viewport is interpolated/replaced by this effect.
  const hasRows = rows.length > 0;
  useEffect(() => {
    const visual = containerRef.current;
    const state = revealStateRef.current;
    if (!visual) return undefined;
    if (!Object.is(state.key, viewKey) || state.type !== chartType) {
      state.key = viewKey;
      state.type = chartType;
      state.pending = state.shown;
    }
    if (!hasRows) return undefined;
    if (!state.shown) { state.shown = true; state.pending = false; return undefined; }
    if (!state.pending) return undefined;
    state.pending = false;
    const desktop = window.matchMedia('(min-width: 1280px)');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const forced = window.matchMedia('(forced-colors: active)');
    const allowed = () => desktop.matches && !motion.matches && !forced.matches;
    if (!allowed()) return undefined;
    // Re-arm the same CSS primitive on each real view change (not a frame loop).
    // Changing a preference mid-reveal must not restart the animation later.
    visual.classList.remove('wgp-chart-reveal');
    let frame1, frame2;
    const preferences = [desktop, motion, forced];
    const cleanup = () => {
      if (frame1 !== undefined) cancelAnimationFrame(frame1);
      if (frame2 !== undefined) cancelAnimationFrame(frame2);
      visual.removeEventListener('animationend', finish);
      visual.removeEventListener('animationcancel', finish);
      preferences.forEach(media => media.removeEventListener?.('change', preferenceChanged));
      visual.classList.remove('wgp-chart-reveal');
    };
    const finish = (event) => {
      if (event.animationName === 'wgp-chart-reveal') cleanup();
    };
    const preferenceChanged = () => { if (!allowed()) cleanup(); };
    visual.addEventListener('animationend', finish);
    visual.addEventListener('animationcancel', finish);
    preferences.forEach(media => media.addEventListener?.('change', preferenceChanged));
    frame1 = requestAnimationFrame(() => {
      frame2 = requestAnimationFrame(() => {
        if (allowed()) visual.classList.add('wgp-chart-reveal');
        else cleanup();
      });
    });
    return cleanup;
  }, [viewKey, chartType, hasRows]);

  return (
    <div className="min-w-0 space-y-1.5">
      <p className="text-xs text-slate-700">Price in rupees; time on the horizontal axis; volume below when available.</p>
      <div
        ref={legendRef}
        className="wg-chart-legend min-h-[16px] px-1 text-xs font-semibold tabular-nums text-slate-500"
      >
        Hover the chart to see open, high, low and close
      </div>
      <div className={`wg-route-chart relative w-full overflow-hidden rounded-control border border-rule ${heightClass}`}>
        {/* The non-focusable canvas layout is visual-only; the legend and equivalent data table remain accessible siblings. */}
        <div ref={containerRef} className="absolute inset-0" aria-hidden="true" />
        {(!candles || candles.length === 0) && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-surface/70 text-xs text-slate-400">
            No candles revealed yet.
          </div>
        )}
      </div>
      <ChartDataTable key={viewKey} rows={rows} caption="Prices and trading volume for the displayed instrument and interval. Intraday times are local." columns={[
        { label: 'Time', value: row => typeof row.time === 'number' ? `${formatDay(toDate(row.time))} ${formatClock(toDate(row.time), showSeconds)}` : row.time },
        ...['open', 'high', 'low', 'close'].map(key => ({ label: `${key[0].toUpperCase()}${key.slice(1)} (₹)`, value: row => FORMATTER.format(row[key]) })),
        { label: 'Volume', value: row => row.volume === null ? 'Not available' : row.volume.toLocaleString('en-IN') }
      ]} />
    </div>
  );
}
