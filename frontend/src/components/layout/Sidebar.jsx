import React, { useEffect, useLayoutEffect, useRef } from 'react';
import LedgerMark from './LedgerMark';
import './shell-material-tokens.css';
import './sidebar-material.css';
import { clearShellOptic, moveShellOptic, leaveShellOptic } from './shell-optics';
import {
  LayoutDashboard,
  BookOpen,
  Wallet,
  TrendingUp,
  Target,
  X,
  ClipboardCheck,
  User,
  SlidersHorizontal,
  CandlestickChart,
} from 'lucide-react';
import { useUserData } from '../../context/UserDataContext';

// Grouped by what a beginner is trying to do, in the order they usually need it.
export const NAV_SECTIONS = [
  {
    title: 'Start here',
    items: [
      { id: 'home', label: 'Home', icon: LayoutDashboard },
      { id: 'learn', label: 'Learn', icon: BookOpen },
    ],
  },
  {
    title: 'Plan my money',
    items: [
      { id: 'assessment', label: 'Money Check-up', icon: ClipboardCheck },
      { id: 'finances', label: 'My Finances', icon: Wallet },
      { id: 'goals', label: 'My Goals', icon: Target },
      { id: 'twin', label: 'What-if Planner', icon: SlidersHorizontal },
    ],
  },
  {
    title: 'Explore & practise',
    items: [
      { id: 'investments', label: 'Explore Investments', icon: TrendingUp },
      { id: 'paper', label: 'Practice Trading', icon: CandlestickChart, hint: 'Virtual ₹' },
    ],
  },
  {
    title: 'Account',
    items: [{ id: 'profile', label: 'Profile', icon: User }],
  },
];

export const NAV_ITEMS = NAV_SECTIONS.flatMap((section) => section.items);

export default function Sidebar({
  activeTab,
  onSelectTab,
  mobileOpen,
  onCloseMobile,
}) {
  const { goals } = useUserData();
  const drawerRef = useRef(null);
  const desktopAsideRef = useRef(null);
  const closeRef = useRef(onCloseMobile);
  closeRef.current = onCloseMobile;

  useEffect(() => {
    if (!mobileOpen || !drawerRef.current) return undefined;
    const opener = document.activeElement;
    const dialog = drawerRef.current;
    const desktop = window.matchMedia('(min-width: 768px)');
    const dismissOnResize = () => { if (desktop.matches) closeRef.current?.(); };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusables = () => [...dialog.querySelectorAll('button:not(:disabled), a[href]')];
    dialog.querySelector('[aria-label="Close menu"]')?.focus();
    const onKey = (event) => {
      if (event.key === 'Escape') { event.preventDefault(); closeRef.current?.(); }
      if (event.key !== 'Tab') return;
      const controls = focusables(), first = controls[0], last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    dialog.addEventListener('keydown', onKey);
    desktop.addEventListener('change', dismissOnResize);
    return () => {
      dialog.removeEventListener('keydown', onKey);
      desktop.removeEventListener('change', dismissOnResize);
      document.body.style.overflow = previousOverflow;
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, [mobileOpen]);

  // The desktop rail has one shared visual spine. It follows the exact
  // rectangle of the existing static current-page marker: no route geometry,
  // focus, aria-current or click handlers are simulated. A static marker remains
  // the fallback for mobile, system colors, and unavailable measurements.
  useLayoutEffect(() => {
    const nav = desktopAsideRef.current?.querySelector('nav[aria-label="Main navigation"]');
    const marker = nav?.querySelector('[data-wgp-fluid-indicator]');
    if (!nav || !marker || typeof window.matchMedia !== 'function') return undefined;
    // Route changes retire any pointer reflection from the previous active row.
    nav.querySelectorAll('button').forEach(clearShellOptic);
    const desktop = window.matchMedia('(min-width: 1280px)');
    const forced = window.matchMedia('(forced-colors: active)');
    let firstPaintFrame;
    const clearReady = () => { delete nav.dataset.wgpFluidReady; };
    const measure = () => {
      if (!desktop.matches || forced.matches) { clearReady(); return; }
      const activeLine = nav.querySelector('[aria-current="page"] .wg-active-spine');
      if (!activeLine) { clearReady(); return; }
      const host = nav.getBoundingClientRect();
      const line = activeLine.getBoundingClientRect();
      if (!host.width || !line.width || !line.height) { clearReady(); return; }
      const first = nav.dataset.wgpFluidReady !== 'true';
      if (first) marker.style.transition = 'none';
      const x = Math.round((line.left - host.left + nav.scrollLeft - nav.clientLeft) * 100) / 100;
      const y = Math.round((line.top - host.top + nav.scrollTop - nav.clientTop) * 100) / 100;
      const transform = `translate3d(${x}px, ${y}px, 0)`;
      const height = `${line.height}px`;
      const width = `${line.width}px`;
      if (marker.style.transform !== transform) marker.style.transform = transform;
      if (marker.style.height !== height) marker.style.height = height;
      if (marker.style.width !== width) marker.style.width = width;
      nav.dataset.wgpFluidReady = 'true';
      if (first) {
        if (firstPaintFrame !== undefined) cancelAnimationFrame(firstPaintFrame);
        firstPaintFrame = requestAnimationFrame(() => {
          marker.style.removeProperty('transition');
          firstPaintFrame = undefined;
        });
      }
    };
    measure();
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    observer?.observe(nav);
    nav.querySelectorAll('button').forEach(button => observer?.observe(button));
    window.addEventListener('resize', measure, { passive: true });
    desktop.addEventListener?.('change', measure);
    forced.addEventListener?.('change', measure);
    return () => {
      observer?.disconnect();
      nav.querySelectorAll('button').forEach(clearShellOptic);
      window.removeEventListener('resize', measure);
      desktop.removeEventListener?.('change', measure);
      forced.removeEventListener?.('change', measure);
      if (firstPaintFrame !== undefined) cancelAnimationFrame(firstPaintFrame);
      marker.style.removeProperty('transition');
    };
  }, [activeTab]);

  const hintFor = (item) =>
    item.id === 'goals' ? (goals.length > 0 ? `${goals.length}` : null) : item.hint;

  const handleNavClick = (tabId) => {
    onSelectTab(tabId);
    if (onCloseMobile) onCloseMobile();
  };

  const NavContent = (
    <div className="wg-sidebar-material wg-precision-rail flex min-h-0 flex-col h-full bg-surface-rail text-ink border-r border-rule xl:border-r-surface-line">
      {/* Brand Header */}
      <div className="wg-rail-brand flex items-center justify-between px-4 py-5 border-b border-rule">
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-3 rounded-lg text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-genie-500 xl:gap-2.5"
        >
          <span className="wg-brand-jewel contents xl:grid xl:h-9 xl:w-9 xl:shrink-0 xl:place-items-center" aria-hidden="true"><LedgerMark className="h-8 w-8 shrink-0 text-action xl:h-7 xl:w-7" /></span>
          <div>
            <span className="block whitespace-nowrap text-lg font-semibold leading-tight tracking-tight text-ink">WealthGenie</span>
            <span className="block text-xs text-slate-300">Personal finance workbook</span>
          </div>
          <span className="sr-only"> Home</span>
        </button>

        {/* Mobile close button */}
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="md:hidden min-h-11 min-w-11 grid place-items-center text-white hover:bg-tint/10"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="min-h-0 flex-1 px-2.5 py-4 space-y-5 overflow-y-auto" aria-label="Main navigation">
        <span data-wgp-fluid-indicator="" aria-hidden="true" className="wgp-fluid-indicator" hidden />
        {NAV_SECTIONS.map((section) => (
          <div key={section.title} className="wg-rail-group">
            <div className="wg-rail-group-title px-3 pb-1.5 text-xs font-semibold text-slate-300 tracking-normal">
              {section.title}
            </div>
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                const hint = hintFor(item);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    onPointerEnter={isActive ? moveShellOptic : undefined}
                    onPointerMove={isActive ? moveShellOptic : undefined}
                    onPointerLeave={leaveShellOptic}
                    className={`wg-nav-item relative w-full min-h-11 flex items-center justify-between gap-2 px-2.5 py-2 rounded-control text-left text-sm transition-colors group focus:outline-none focus-visible:ring-2 focus-visible:ring-genie-500 ${
                      isActive
                        ? 'bg-surface-raised text-action font-semibold'
                        : 'font-medium text-slate-200 hover:text-ink hover:bg-surface-raised'
                    }`}
                  >
                    {isActive && (
                      <span
                        className="wg-active-spine absolute left-0 inset-y-2 w-0.5 rounded-sm bg-action"
                        aria-hidden="true"
                      />
                    )}
                    <span className={`flex min-w-0 gap-2.5 ${item.id === 'paper' ? 'items-start' : 'items-center'}`}>
                      <Icon
                        className={`wg-rail-icon w-4 h-4 shrink-0 transition-colors ${item.id === 'paper' ? 'mt-1' : ''} ${
                          isActive ? 'text-action' : 'text-slate-300 group-hover:text-white'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="min-w-0">
                        <span className="block leading-snug">{item.label}</span>
                        {item.id === 'paper' && hint && (
                          <span className="mt-0.5 block whitespace-nowrap text-xs font-medium leading-snug text-muted">{hint}</span>
                        )}
                      </span>
                    </span>
                    {item.id !== 'paper' && hint && (
                      <span className="shrink-0 whitespace-nowrap text-xs font-medium tabular-nums text-slate-300">
                        {hint}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Trust note */}
      <div className="wg-rail-trust px-4 py-4 border-t border-rule">
        <div className="max-w-[31ch]">
          <p className="text-xs leading-relaxed text-slate-300">
            Your numbers are private to your account. WealthGenie never moves real money.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside ref={desktopAsideRef} className="hidden md:flex md:w-56 md:flex-col md:fixed md:inset-y-0 z-30 xl:inset-y-3 xl:left-3">
        {NavContent}
      </aside>

      {/* Mobile Drawer (Slide-over) */}
      {mobileOpen && (
        <div ref={drawerRef} id="mobile-navigation" className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-overlay/70 transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          {/* Sidebar Drawer */}
          <div className="relative flex flex-col w-[min(20rem,90vw)] h-full bg-surface-rail shadow-elevated">
            {NavContent}
          </div>
        </div>
      )}
    </>
  );
}
