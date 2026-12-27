import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Search,
  BookOpen,
  X,
  User,
  Target,
  LogOut,
  ClipboardCheck,
  Clock,
  ChevronDown,
} from 'lucide-react';
import { NAV_ITEMS } from './Sidebar';
import './shell-material-tokens.css';
import './topnav-material.css';
import { clearShellOptic, moveShellOptic, leaveShellOptic } from './shell-optics';
import { useAuth } from '../../context/AuthContext';
import { useCurriculum } from '../../hooks/useLearningOverview';

function initials(name, email) {
  const source = (name || email || 'WG').trim();
  return source
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

const MAX_RESULTS = 8;

export default function TopNav({ activeTab, mobileOpen, onToggleMobileSidebar, onNavigate, onOpenLesson }) {
  const { user, profile, signOut } = useAuth();
  const { concepts, lessons } = useCurriculum();

  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const profileRef = useRef(null);
  const searchRef = useRef(null);

  const displayName =
    profile?.displayName || user?.email?.split('@')[0] || 'WealthGenie user';
  const email = profile?.email || user?.email || '';
  const avatarUrl = profile?.avatarUrl || '';

  // Close dropdowns on outside click
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSearchResults(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    const accountButton = profileRef.current?.querySelector('.wg-account-control');
    return () => clearShellOptic(accountButton);
  }, []);

  // Searches the real lesson roadmap (titles, topics and what each lesson
  // teaches), so every result opens an actual lesson.
  const query = searchQuery.trim().toLowerCase();
  const filteredLessons = query
    ? concepts
        .filter((concept) => {
          const summary = lessons[concept.id]?.summary || '';
          return [concept.title, concept.category, summary].some((text) =>
            String(text).toLowerCase().includes(query)
          );
        })
        .slice(0, MAX_RESULTS)
    : [];

  const handleSelectSearchResult = (conceptId) => {
    setShowSearchResults(false);
    setSearchQuery('');
    if (onOpenLesson) onOpenLesson(conceptId);
    else onNavigate('learn');
  };

  const goTo = (tabId) => {
    setShowProfileMenu(false);
    onNavigate(tabId);
  };

  return (
    <header className="wg-chrome wg-precision-topbar sticky top-0 z-20 border-b border-rule xl:top-3 xl:mx-6 xl:mt-3 xl:rounded-xl xl:border xl:border-surface-control/40">
      <div className="flex items-center justify-between gap-3 min-h-16 px-3 sm:px-6 xl:px-5">
        {/* Left: Mobile Menu Toggle */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleMobileSidebar}
            className="md:hidden text-slate-600 hover:text-navy-900 min-h-11 min-w-11 grid place-items-center rounded-control hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-genie-500"
            aria-expanded={mobileOpen}
            aria-controls={mobileOpen ? "mobile-navigation" : undefined}
            aria-label="Open navigation sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="wg-top-location hidden lg:inline-flex gap-2 text-xs text-slate-600">
            <span className="wg-location-parent">Workbook</span> <span className="wg-location-separator" aria-hidden="true">/</span><strong className="wg-location-current font-semibold text-navy-900">{NAV_ITEMS.find(item => item.id === activeTab)?.label}</strong>
          </span>
        </div>

        {/* Center: Search Field */}
        <div className="min-w-0 flex-1 max-w-md relative" ref={searchRef}>
          <div className="wg-search-well relative">
            <div className="wg-search-icon absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSearchResults(true);
              }}
              onFocus={() => setShowSearchResults(true)}
              placeholder="Search lessons"
              onKeyDown={(event) => { if (event.key === 'Escape') setShowSearchResults(false); }}
              className="wg-top-search w-full pl-9 pr-8 py-2 text-sm border rounded-control text-navy-900 placeholder-slate-600 focus:outline-none focus:bg-surface focus:border-genie-500 focus:ring-2 focus:ring-genie-100 transition-colors"
              aria-label="Search lessons"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="wg-search-clear absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-navy-800"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Search Results Dropdown */}
          {showSearchResults && searchQuery.trim() && (
            <div className="wg-search-menu wgp-acrylic wgp-specular wgp-enter absolute left-0 right-0 mt-2 bg-surface rounded-xl shadow-elevated border border-slate-200/90 py-2 z-30 overflow-hidden">
              <div className="px-3 py-1.5 text-xs font-semibold text-slate-400 tracking-normal">
                Lessons ({filteredLessons.length})
              </div>
              {filteredLessons.length > 0 ? (
                <div className="max-h-64 overflow-y-auto">
                  {filteredLessons.map((lesson) => (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => handleSelectSearchResult(lesson.id)}
                      className="w-full text-left px-3.5 py-2 hover:bg-slate-50 flex items-start gap-2.5 transition-colors group"
                    >
                      <BookOpen className="w-4 h-4 text-genie-600 mt-0.5 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-navy-900 group-hover:text-genie-700 truncate">
                          {lesson.title}
                        </div>
                        <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                          <span>{lesson.category}</span>
                          {lessons[lesson.id]?.estimatedMinutes && (
                            <>
                              <span aria-hidden="true">•</span>
                              <span className="inline-flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {lessons[lesson.id].estimatedMinutes} min
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="px-4 py-3 text-xs text-slate-500 text-center">
                  No lessons match &ldquo;{searchQuery}&rdquo;. Try a simpler word, like &ldquo;savings&rdquo; or &ldquo;loan&rdquo;.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="relative" ref={profileRef} onKeyDown={(event) => {
            if (event.key === 'Escape' && showProfileMenu) {
              setShowProfileMenu(false);
              profileRef.current?.querySelector('button')?.focus();
            }
          }}>
            <button
              type="button"
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="wg-account-control wgp-action flex items-center gap-2.5 p-1 pl-2 rounded-lg hover:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-genie-500"
              aria-expanded={showProfileMenu}
              onPointerEnter={moveShellOptic}
              onPointerMove={moveShellOptic}
              onPointerLeave={leaveShellOptic}
            >
              <span className="wg-account-avatar contents xl:grid xl:shrink-0 xl:place-items-center">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={displayName}
                  className="w-8 h-8 rounded-full object-cover border border-slate-200"
                />
              ) : (
                <span className="w-8 h-8 rounded-full bg-navy-900 text-white flex items-center justify-center text-xs font-bold">
                  {initials(displayName, email)}
                </span>
              )}
              </span>
              <div className="wg-account-caption hidden sm:block text-left">
                <div className="text-xs font-semibold text-navy-900 leading-tight">
                  {displayName}
                </div>
                <div className="text-xs text-slate-500 font-medium">
                  Signed in
                </div>
              </div>
              <ChevronDown aria-hidden="true" focusable="false" className={`wg-account-chevron hidden h-4 w-4 shrink-0 xl:block ${showProfileMenu ? "rotate-180" : ""}`} />
              <span className="sr-only"> Account menu</span>
            </button>

            {showProfileMenu && (
              <div className="wg-account-menu wgp-acrylic wgp-specular wgp-enter absolute right-0 mt-2 w-64 bg-surface rounded-xl shadow-elevated border border-slate-200/90 py-2 z-30">
                <div className="px-4 py-3 border-b border-slate-100">
                  <div className="text-sm font-semibold text-navy-900">{displayName}</div>
                  <div className="text-xs text-slate-500 break-all">{email}</div>
                </div>

                <div className="py-1">
                  <button
                    type="button"
                    onClick={() => goTo('profile')}
                    className="w-full text-left px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                  >
                    <User className="w-4 h-4 text-slate-400" />
                    <span>My Profile</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => goTo('goals')}
                    className="w-full text-left px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                  >
                    <Target className="w-4 h-4 text-slate-400" />
                    <span>My Goals</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => goTo('assessment')}
                    className="w-full text-left px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                  >
                    <ClipboardCheck className="w-4 h-4 text-slate-400" />
                    <span>Money check-up</span>
                  </button>
                </div>

                <div className="pt-1 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setShowProfileMenu(false);
                      signOut();
                    }}
                    className="w-full text-left px-4 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50 flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign out</span>
                  </button>
                </div>

              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
