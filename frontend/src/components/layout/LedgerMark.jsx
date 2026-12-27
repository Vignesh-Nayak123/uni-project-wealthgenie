import React from 'react';

// Two folded ledger ribbons meet to form an abstract W. A product mark,
// never a market indicator or depiction of an account balance.
export default function LedgerMark({ className = 'w-8 h-8' }) {
  return <svg viewBox="0 0 40 40" aria-hidden="true" className={className} fill="none">
    <path d="M4.5 7.5H12.5L17.7 26.5L20.5 16.6L26.3 7.5H35.5L28.1 31.8H20.8L18.4 25.2L15.9 31.8H8.4L4.5 7.5Z" fill="currentColor" />
    <path d="M12.5 7.5L17.7 26.5L20.5 16.6L26.3 7.5" stroke="#102B2B" strokeOpacity=".76" strokeWidth="1.3" strokeLinejoin="round" />
    <path d="M24.7 24.4L29.4 9.4" stroke="#E6F4EE" strokeOpacity=".65" strokeWidth=".8" strokeLinecap="round" />
  </svg>;
}
