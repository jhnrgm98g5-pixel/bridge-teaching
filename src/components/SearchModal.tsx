import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { lessonLibrary, LessonSection } from '../lib/lesson-library';
import { conventionsIndex, ConventionEntry } from '../lib/conventions-index';

const SECTION_COLORS: Record<string, string> = {
  'Bidding': '#d4a017',
  'Declarer Play': '#3b82f6',
  'Defense': '#ef4444',
  'Common Mistakes': '#f97316',
};

const FAVORITES_KEY = 'bridge-bidding-favorites';

type SearchResultLesson = {
  type: 'lesson';
  categoryId: string;
  categoryTitle: string;
  section: LessonSection;
  subtopic: string;
  lessonId: string;
  lessonTitle: string;
  dealIndex: number;
  dealTitle: string;
  dealExplanation: string;
  dealPrompt: string;
  matchField: string;
};

type SearchResultConvention = {
  type: 'convention';
  convention: ConventionEntry;
  matchField: string;
};

type SearchResultFavorite = {
  type: 'favorite';
  id: string;
  name: string;
  savedAt: number;
  matchField: string;
};

type SearchResult = SearchResultLesson | SearchResultConvention | SearchResultFavorite;

type SearchModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onLoadDeal: (prompt: string, lessonState: { categoryId: string; lessonId: string; dealIndex: number }) => void;
  onLoadFavorite: (id: string) => void;
};

function highlightMatch(text: string, query: string, maxLen = 120): React.ReactElement {
  if (!query) {
    const truncated = text.length > maxLen ? text.slice(0, maxLen) + '…' : text;
    return <span>{truncated}</span>;
  }
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) {
    const truncated = text.length > maxLen ? text.slice(0, maxLen) + '…' : text;
    return <span>{truncated}</span>;
  }

  let start = Math.max(0, idx - 40);
  let end = Math.min(text.length, idx + query.length + 80);
  let slice = text.slice(start, end);
  let prefix = start > 0 ? '…' : '';
  let suffix = end < text.length ? '…' : '';

  const localIdx = idx - start;
  const before = slice.slice(0, localIdx);
  const match = slice.slice(localIdx, localIdx + query.length);
  const after = slice.slice(localIdx + query.length);

  return (
    <span>
      {prefix}{before}
      <span className="text-emerald-300 font-semibold">{match}</span>
      {after}{suffix}
    </span>
  );
}

function buildLessonIndex(): SearchResultLesson[] {
  const results: SearchResultLesson[] = [];
  for (const cat of lessonLibrary) {
    for (const les of cat.lessons) {
      for (let dIdx = 0; dIdx < les.deals.length; dIdx++) {
        const deal = les.deals[dIdx];
        results.push({
          type: 'lesson',
          categoryId: cat.id,
          categoryTitle: cat.title,
          section: cat.section,
          subtopic: cat.subtopic,
          lessonId: les.id,
          lessonTitle: les.title,
          dealIndex: dIdx,
          dealTitle: deal.title,
          dealExplanation: deal.explanation,
          dealPrompt: deal.prompt,
          matchField: ''
        });
      }
    }
  }
  return results;
}

let _lessonIndex: SearchResultLesson[] | null = null;
function getLessonIndex() {
  if (!_lessonIndex) _lessonIndex = buildLessonIndex();
  return _lessonIndex;
}

export default function SearchModal({ isOpen, onClose, onLoadDeal, onLoadFavorite }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [expandedConvention, setExpandedConvention] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const readyRef = useRef(false);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIdx(0);
      setExpandedConvention(null);
      readyRef.current = false;
      const raf = requestAnimationFrame(() => {
        readyRef.current = true;
        inputRef.current?.focus();
      });
      return () => cancelAnimationFrame(raf);
    }
    readyRef.current = false;
    return undefined;
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  const favorites = useMemo(() => {
    if (!isOpen) return [];
    try {
      const raw = localStorage.getItem(FAVORITES_KEY);
      if (!raw) return [];
      return JSON.parse(raw) as { id: string; name: string; savedAt: number }[];
    } catch { return []; }
  }, [isOpen]);

  const results = useMemo((): SearchResult[] => {
    if (!query || query.length < 2) return [];
    const q = query.toLowerCase();
    const out: SearchResult[] = [];

    for (const conv of conventionsIndex) {
      if (
        conv.name.toLowerCase().includes(q) ||
        conv.category.toLowerCase().includes(q) ||
        conv.description.toLowerCase().includes(q) ||
        conv.relatedBids.some(b => b.toLowerCase().includes(q))
      ) {
        const matchField = conv.name.toLowerCase().includes(q) ? 'name' :
          conv.description.toLowerCase().includes(q) ? 'description' : 'category';
        out.push({ type: 'convention', convention: conv, matchField });
      }
    }

    const lessonIdx = getLessonIndex();
    let lessonCount = 0;
    const MAX_LESSONS = 30;
    for (const entry of lessonIdx) {
      if (lessonCount >= MAX_LESSONS) break;
      let matchField = '';
      if (entry.dealTitle.toLowerCase().includes(q)) {
        matchField = 'dealTitle';
      } else if (entry.lessonTitle.toLowerCase().includes(q)) {
        matchField = 'lessonTitle';
      } else if (entry.categoryTitle.toLowerCase().includes(q)) {
        matchField = 'categoryTitle';
      } else if (entry.dealExplanation.toLowerCase().includes(q)) {
        matchField = 'dealExplanation';
      } else if (entry.subtopic.toLowerCase().includes(q)) {
        matchField = 'subtopic';
      }
      if (matchField) {
        out.push({ ...entry, matchField });
        lessonCount++;
      }
    }

    for (const fav of favorites) {
      if (fav.name.toLowerCase().includes(q)) {
        out.push({ type: 'favorite', id: fav.id, name: fav.name, savedAt: fav.savedAt, matchField: 'name' });
      }
    }

    return out;
  }, [query, favorites]);

  const grouped = useMemo(() => {
    const conventions = results.filter((r): r is SearchResultConvention => r.type === 'convention');
    const lessons = results.filter((r): r is SearchResultLesson => r.type === 'lesson');
    const favs = results.filter((r): r is SearchResultFavorite => r.type === 'favorite');
    return { conventions, lessons, favorites: favs };
  }, [results]);

  const flatResults = useMemo(() => {
    return [...grouped.conventions, ...grouped.lessons, ...grouped.favorites];
  }, [grouped]);

  useEffect(() => {
    setSelectedIdx(0);
    setExpandedConvention(null);
  }, [query]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIdx(i => Math.min(i + 1, flatResults.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx(i => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const item = flatResults[selectedIdx];
      if (item) handleResultClick(item);
    }
  }, [flatResults, selectedIdx]);

  useEffect(() => {
    const el = resultsRef.current?.querySelector(`[data-idx="${selectedIdx}"]`);
    if (el) el.scrollIntoView({ block: 'nearest' });
  }, [selectedIdx]);

  const handleResultClick = (result: SearchResult) => {
    if (result.type === 'lesson') {
      onLoadDeal(result.dealPrompt, {
        categoryId: result.categoryId,
        lessonId: result.lessonId,
        dealIndex: result.dealIndex
      });
      onClose();
    } else if (result.type === 'convention') {
      setExpandedConvention(prev => prev === result.convention.id ? null : result.convention.id);
    } else if (result.type === 'favorite') {
      onLoadFavorite(result.id);
      onClose();
    }
  };

  const handleBackdropClick = useCallback((e: React.MouseEvent) => {
    if (readyRef.current && e.target === e.currentTarget) onClose();
  }, [onClose]);

  if (!isOpen) return null;

  let globalIdx = 0;

  return createPortal(
    <div
      className="fixed inset-0 flex items-start justify-center pt-[10vh]"
      style={{ zIndex: 9995, backgroundColor: 'rgba(0,0,0,0.65)' }}
      onMouseDown={handleBackdropClick}
    >
      <div
        className="w-full max-w-[600px] flex flex-col"
        style={{
          maxHeight: '65vh',
          background: 'linear-gradient(to bottom, rgba(10, 35, 20, 0.95), rgba(8, 28, 16, 0.97))',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: '1px solid rgba(214, 251, 224, 0.18)',
          borderRadius: '16px',
          boxShadow: '0 25px 60px -12px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
        }}
        onMouseDown={e => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex-none px-[16px] pt-[14px] pb-[12px]" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <div className="flex items-center gap-[10px]">
            <svg className="text-white/40 shrink-0" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            <input
              ref={inputRef}
              type="text"
              placeholder="Search lessons, conventions, favorites…"
              value={query}
              onChange={e => setQuery(e.target.value)}
              className="flex-1 bg-transparent text-[15px] text-white border-none outline-none placeholder:text-white/30"
              autoComplete="off"
              spellCheck={false}
            />
            <button
              onClick={onClose}
              className="text-[11px] text-white/40 border border-white/15 bg-white/5 rounded-[6px] px-[8px] py-[3px] hover:bg-white/10 cursor-pointer transition-colors"
            >
              ESC
            </button>
          </div>
        </div>

        <div ref={resultsRef} className="flex-1 overflow-y-auto min-h-0 search-scroll">
          {query.length < 2 ? (
            <div className="px-[16px] py-[28px] text-center">
              <p className="text-[13px] text-white/40 m-0">Type at least 2 characters to search</p>
              <div className="flex items-center justify-center gap-[16px] mt-[16px]">
                <span className="text-[11px] text-white/25 flex items-center gap-[4px]">
                  <span className="inline-block px-[5px] py-[1px] rounded-[4px] bg-white/8 text-white/40 text-[10px] font-mono">↑↓</span>
                  navigate
                </span>
                <span className="text-[11px] text-white/25 flex items-center gap-[4px]">
                  <span className="inline-block px-[5px] py-[1px] rounded-[4px] bg-white/8 text-white/40 text-[10px] font-mono">↵</span>
                  select
                </span>
                <span className="text-[11px] text-white/25 flex items-center gap-[4px]">
                  <span className="inline-block px-[5px] py-[1px] rounded-[4px] bg-white/8 text-white/40 text-[10px] font-mono">esc</span>
                  close
                </span>
              </div>
            </div>
          ) : flatResults.length === 0 ? (
            <div className="px-[16px] py-[28px] text-center">
              <div className="w-[36px] h-[36px] rounded-full flex items-center justify-center mx-auto mb-[8px]" style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
              </div>
              <p className="text-[13px] text-white/50 m-0">No results for "{query}"</p>
              <p className="text-[11px] text-white/30 mt-[4px] m-0">Try different keywords like "stayman", "transfer", "finesse"</p>
            </div>
          ) : (
            <div className="py-[6px]">
              {grouped.conventions.length > 0 && (
                <div>
                  <div className="px-[16px] py-[6px] text-[10px] font-bold uppercase tracking-[0.08em] text-white/30">
                    Conventions ({grouped.conventions.length})
                  </div>
                  {grouped.conventions.map(r => {
                    const idx = globalIdx++;
                    const isExpanded = expandedConvention === r.convention.id;
                    return (
                      <div key={r.convention.id} data-idx={idx}>
                        <button
                          onClick={() => handleResultClick(r)}
                          className={`w-full text-left px-[16px] py-[8px] flex items-start gap-[10px] cursor-pointer transition-colors border-none ${
                            idx === selectedIdx ? 'bg-white/10' : 'bg-transparent hover:bg-white/5'
                          }`}
                        >
                          <span className="shrink-0 mt-[2px] w-[22px] h-[22px] rounded-[6px] flex items-center justify-center text-[11px]" style={{ backgroundColor: 'rgba(168,85,247,0.2)', color: '#a855f7' }}>
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-[6px]">
                              <span className="text-[13px] font-semibold text-white">{highlightMatch(r.convention.name, query)}</span>
                              <span className="text-[10px] text-white/30 px-[5px] py-[1px] rounded-[4px]" style={{ backgroundColor: 'rgba(168,85,247,0.12)' }}>{r.convention.category}</span>
                              <svg className={`ml-auto text-white/30 transition-transform ${isExpanded ? 'rotate-180' : ''}`} width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                            </div>
                            <p className="text-[11px] text-white/40 mt-[2px] m-0 leading-[1.4]">{highlightMatch(r.convention.description, query, 100)}</p>
                          </div>
                        </button>
                        {isExpanded && (
                          <div className="px-[48px] pb-[10px]">
                            <div className="p-[10px] rounded-[8px] text-[12px] text-white/60 leading-[1.5]" style={{ backgroundColor: 'rgba(168,85,247,0.08)', border: '1px solid rgba(168,85,247,0.15)' }}>
                              {r.convention.description}
                              {r.convention.relatedBids.length > 0 && (
                                <div className="mt-[8px] flex items-center gap-[4px] flex-wrap">
                                  <span className="text-[10px] text-white/30 mr-[2px]">Related bids:</span>
                                  {r.convention.relatedBids.map(b => (
                                    <span key={b} className="text-[10px] px-[5px] py-[1px] rounded-[4px] text-white/60" style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}>{b}</span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {grouped.lessons.length > 0 && (
                <div>
                  <div className="px-[16px] py-[6px] text-[10px] font-bold uppercase tracking-[0.08em] text-white/30 mt-[4px]">
                    Lessons & Deals ({grouped.lessons.length}{grouped.lessons.length >= 30 ? '+' : ''})
                  </div>
                  {grouped.lessons.map(r => {
                    const idx = globalIdx++;
                    const sColor = SECTION_COLORS[r.section] || '#d4a017';
                    return (
                      <button
                        key={`${r.categoryId}-${r.lessonId}-${r.dealIndex}`}
                        data-idx={idx}
                        onClick={() => handleResultClick(r)}
                        className={`w-full text-left px-[16px] py-[8px] flex items-start gap-[10px] cursor-pointer transition-colors border-none ${
                          idx === selectedIdx ? 'bg-white/10' : 'bg-transparent hover:bg-white/5'
                        }`}
                      >
                        <span className="shrink-0 mt-[2px] w-[22px] h-[22px] rounded-[6px] flex items-center justify-center" style={{ backgroundColor: `${sColor}30`, color: sColor }}>
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-[6px]">
                            <span className="text-[13px] font-semibold text-white truncate">{highlightMatch(r.dealTitle, query)}</span>
                          </div>
                          <div className="flex items-center gap-[4px] mt-[2px]">
                            <span className="w-[6px] h-[6px] rounded-full shrink-0" style={{ backgroundColor: sColor }} />
                            <span className="text-[10px] text-white/35 truncate">{r.subtopic} › {r.categoryTitle} › {r.lessonTitle}</span>
                          </div>
                          {r.matchField === 'dealExplanation' && (
                            <p className="text-[11px] text-white/35 mt-[2px] m-0 leading-[1.3]">{highlightMatch(r.dealExplanation, query, 100)}</p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {grouped.favorites.length > 0 && (
                <div>
                  <div className="px-[16px] py-[6px] text-[10px] font-bold uppercase tracking-[0.08em] text-white/30 mt-[4px]">
                    Saved Boards ({grouped.favorites.length})
                  </div>
                  {grouped.favorites.map(r => {
                    const idx = globalIdx++;
                    return (
                      <button
                        key={r.id}
                        data-idx={idx}
                        onClick={() => handleResultClick(r)}
                        className={`w-full text-left px-[16px] py-[8px] flex items-center gap-[10px] cursor-pointer transition-colors border-none ${
                          idx === selectedIdx ? 'bg-white/10' : 'bg-transparent hover:bg-white/5'
                        }`}
                      >
                        <span className="shrink-0 w-[22px] h-[22px] rounded-[6px] flex items-center justify-center text-[11px]" style={{ backgroundColor: 'rgba(251,191,36,0.15)', color: '#fbbf24' }}>
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                        </span>
                        <div className="flex-1 min-w-0">
                          <span className="text-[13px] font-semibold text-white">{highlightMatch(r.name, query)}</span>
                          <span className="text-[10px] text-white/30 ml-[6px]">{new Date(r.savedAt).toLocaleDateString()}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <style>{`
        .search-scroll::-webkit-scrollbar { width: 5px; }
        .search-scroll::-webkit-scrollbar-track { background: rgba(255,255,255,0.02); border-radius: 8px; }
        .search-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 8px; }
        .search-scroll::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.15); }
      `}</style>
    </div>,
    document.body
  );
}
