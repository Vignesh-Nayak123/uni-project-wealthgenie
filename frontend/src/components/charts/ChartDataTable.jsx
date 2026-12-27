import '../../pages/route-material.css';
import React, { useState } from 'react';

// A keyboard- and touch-accessible equivalent of pointer inspection. Pagination
// bounds DOM size even when the selected interval contains years of prices.
export default function ChartDataTable({ rows, columns, caption, label = 'View chart data' }) {
  const [open, setOpen] = useState(false);
  const [offset, setOffset] = useState(0);
  if (!rows?.length) return null;
  const pageSize = 10;
  const lastOffset = Math.floor((rows.length - 1) / pageSize);
  const page = Math.min(offset, lastOffset);
  const end = rows.length - page * pageSize;
  const start = Math.max(0, end - pageSize);
  return (
    <details className="mt-3 min-w-0 border-t border-slate-200 text-sm" onToggle={e => setOpen(e.currentTarget.open)}>
      <summary className="cursor-pointer py-3 font-semibold text-genie-800">{label}</summary>
      {open && <>
        <p className="mb-2 text-xs text-slate-700">{caption}</p>
        <div className="max-w-full overflow-x-auto" tabIndex={0} role="region" aria-label={caption}>
          <table className="w-full border-collapse text-right text-xs tabular-nums">
            <caption className="sr-only">{caption}</caption>
            <thead><tr>{columns.map((col,i)=><th key={col.label} scope="col" className={`whitespace-nowrap border-b border-slate-300 px-2 py-2 font-semibold ${i===0?'text-left':''}`}>{col.label}</th>)}</tr></thead>
            <tbody>{rows.slice(start,end).map((row,i)=><tr key={row.date ?? row.time ?? start+i} className="wg-data-row border-b border-slate-100">{columns.map((col,j)=>j===0
              ? <th key={col.label} scope="row" className="whitespace-nowrap px-2 py-2 text-left font-normal">{col.value(row)}</th>
              : <td key={col.label} className="whitespace-nowrap px-2 py-2">{col.value(row)}</td>)}</tr>)}</tbody>
          </table>
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <span aria-live="polite" className="text-xs tabular-nums text-slate-600">Rows {start+1} to {end} of {rows.length}</span>
          {rows.length > pageSize && <div className="flex gap-3">
            <button type="button" disabled={page >= lastOffset} onClick={() => setOffset(page+1)} className="min-h-10 text-sm font-semibold text-action disabled:text-slate-500">Older rows</button>
            <button type="button" disabled={page === 0} onClick={() => setOffset(page-1)} className="min-h-10 text-xs font-semibold text-genie-800 disabled:text-slate-500">Newer rows</button>
          </div>}
        </div>
      </>}
    </details>
  );
}
