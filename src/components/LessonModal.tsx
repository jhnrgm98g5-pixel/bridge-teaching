import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { lessonLibrary, LessonCategory, Lesson, LessonDeal, LessonSection } from '../lib/lesson-library';

const SECTION_COLORS: Record<string, string> = {
  'Bidding': '#d4a017',
  'Declarer Play': '#3b82f6',
  'Defense': '#ef4444',
  'Common Mistakes': '#f97316',
};

const SECTIONS: LessonSection[] = ['Bidding', 'Declarer Play', 'Defense'];

type LessonModalProps = {
  isOpen: boolean;
  section: LessonSection;
  onClose: () => void;
  onLoadDeal: (prompt: string, lessonState: { categoryId: string; lessonId: string; dealIndex: number }) => void;
};

export default function LessonModal({ isOpen, section, onClose, onLoadDeal }: LessonModalProps) {
  const [activeSection, setActiveSection] = useState<LessonSection>(section);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const readyRef = useRef(false);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveSection(section);
      readyRef.current = false;
      const raf = requestAnimationFrame(() => {
        readyRef.current = true;
      });
      return () => cancelAnimationFrame(raf);
    }
    readyRef.current = false;
    setSelectedCategoryId(null);
    setSearchQuery('');
    return undefined;
  }, [isOpen, section]);

  const handleBackdropClick = useCallback((e: React.MouseEvent) => {
    if (readyRef.current && e.target === e.currentTarget) {
      onClose();
    }
  }, [onClose]);

  const sectionCategories = useMemo(() => {
    return lessonLibrary.filter(c => c.section === activeSection);
  }, [activeSection]);

  const filteredCategories = useMemo(() => {
    if (!searchQuery) return sectionCategories;
    const q = searchQuery.toLowerCase();
    return sectionCategories.filter(cat =>
      cat.title.toLowerCase().includes(q) ||
      cat.subtopic.toLowerCase().includes(q) ||
      cat.lessons.some(l => l.title.toLowerCase().includes(q))
    );
  }, [sectionCategories, searchQuery]);

  const selectedCategory = selectedCategoryId
    ? lessonLibrary.find(c => c.id === selectedCategoryId) || null
    : null;

  const handleLoadDeal = (deal: LessonDeal, lessonId: string, dealIndex: number) => {
    if (!selectedCategoryId) return;
    onLoadDeal(deal.prompt, {
      categoryId: selectedCategoryId,
      lessonId,
      dealIndex
    });
  };

  if (!isOpen) return null;

  const sectionColor = SECTION_COLORS[activeSection] || '#d4a017';

  return createPortal(
    <div
      className="fixed inset-0 flex items-center justify-center p-[18px]"
      style={{ zIndex: 9990, backgroundColor: 'rgba(0,0,0,0.6)' }}
      onMouseDown={handleBackdropClick}
    >
      <div
        className="w-full max-w-[700px] flex flex-col"
        style={{
          maxHeight: '80vh',
          background: 'linear-gradient(to bottom, rgba(10, 35, 20, 0.92), rgba(8, 28, 16, 0.95))',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          border: '1px solid rgba(214, 251, 224, 0.15)',
          borderRadius: '18px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.08)'
        }}
        onMouseDown={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex-none px-[20px] pt-[16px] pb-[14px]" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          {selectedCategory ? (
            <div className="flex items-center gap-[10px]">
              <button
                onClick={() => setSelectedCategoryId(null)}
                className="p-[6px] rounded-[8px] hover:bg-white/10 text-white/70 hover:text-white cursor-pointer transition-colors border-none bg-transparent"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>
              </button>
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-[6px] text-[11px] font-medium text-white/45 mb-[3px]">
                  <span className="cursor-pointer hover:text-white transition-colors" onClick={() => setSelectedCategoryId(null)}>{activeSection}</span>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
                  <span className="truncate">{selectedCategory.subtopic}</span>
                </div>
                <div className="flex items-center gap-[8px]">
                  <div className="w-[9px] h-[9px] rounded-full shrink-0" style={{ backgroundColor: sectionColor }} />
                  <h2 className="m-0 text-[18px] font-bold text-white leading-tight truncate">{selectedCategory.title}</h2>
                </div>
              </div>
              <button onClick={onClose} className="ml-auto shrink-0 border border-white/15 bg-white/8 rounded-[8px] px-[10px] py-[5px] text-[11px] hover:bg-white/15 cursor-pointer text-white/60 hover:text-white transition-colors">Close</button>
            </div>
          ) : (
            <div className="flex flex-col gap-[12px]">
              <div className="flex justify-between items-center">
                <h1 className="m-0 text-[19px] font-bold text-white tracking-tight">Lesson Library</h1>
                <button onClick={onClose} className="border border-white/15 bg-white/8 rounded-[8px] px-[10px] py-[5px] text-[11px] hover:bg-white/15 cursor-pointer text-white/60 hover:text-white transition-colors">Close</button>
              </div>

              <div className="flex items-center gap-[12px]">
                {/* Section Tabs */}
                <div className="flex rounded-[8px] p-[3px]" style={{ backgroundColor: 'rgba(0,0,0,0.3)' }}>
                  {SECTIONS.map(s => (
                    <button
                      key={s}
                      onClick={() => { setActiveSection(s); setSearchQuery(''); setSelectedCategoryId(null); }}
                      className="px-[10px] py-[5px] text-[12px] font-medium rounded-[6px] transition-all cursor-pointer border-none"
                      style={{
                        backgroundColor: activeSection === s ? 'rgba(255,255,255,0.13)' : 'transparent',
                        color: activeSection === s ? '#fff' : 'rgba(255,255,255,0.5)',
                        boxShadow: activeSection === s ? '0 1px 3px rgba(0,0,0,0.2)' : 'none'
                      }}
                    >
                      <span className="flex items-center gap-[5px]">
                        <span className="inline-block w-[7px] h-[7px] rounded-full" style={{
                          backgroundColor: SECTION_COLORS[s],
                          opacity: activeSection === s ? 1 : 0.4
                        }} />
                        {s}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Search */}
                <div className="flex-1 relative">
                  <svg className="absolute left-[9px] top-1/2 -translate-y-1/2 text-white/35" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                  <input
                    ref={searchRef}
                    type="text"
                    placeholder="Search lessons..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full py-[6px] pl-[28px] pr-[10px] text-[12px] text-white rounded-[8px] border border-white/10 focus:outline-none focus:ring-1 focus:ring-white/25 focus:border-white/25 transition-all"
                    style={{ backgroundColor: 'rgba(0,0,0,0.2)' }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto min-h-0 px-[20px] py-[16px] lesson-scroll">
          {selectedCategory ? (
            /* Drilled-in: show lessons and deals */
            <div className="flex flex-col gap-[18px]">
              {selectedCategory.lessons.map((les, lIdx) => (
                <div key={les.id} className="flex flex-col gap-[8px]">
                  <div className="flex items-baseline gap-[8px] flex-wrap">
                    <h3 className="m-0 text-[14px] font-bold text-white">Lesson {lIdx + 1}: {les.title}</h3>
                    <span className="text-[11px] text-white/45">{les.description}</span>
                  </div>
                  <div className="flex flex-col gap-[6px]">
                    {les.deals.map((deal, dIdx) => (
                      <div
                        key={dIdx}
                        className="flex items-center justify-between p-[10px] rounded-[10px] border border-white/8 hover:bg-white/6 transition-colors group"
                        style={{ backgroundColor: 'rgba(255,255,255,0.03)' }}
                      >
                        <div className="flex items-start gap-[10px] min-w-0 flex-1">
                          <div
                            className="w-[22px] h-[22px] rounded-full flex items-center justify-center text-[10px] font-bold text-white/60 shrink-0 mt-[1px]"
                            style={{ backgroundColor: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.05)' }}
                          >
                            {dIdx + 1}
                          </div>
                          <div className="flex flex-col min-w-0">
                            <span className="text-[13px] font-semibold text-white group-hover:text-emerald-300 transition-colors">{deal.title}</span>
                            <span className="text-[11px] text-white/40 leading-[1.3] mt-[2px] truncate">{deal.explanation}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => handleLoadDeal(deal, les.id, dIdx)}
                          className="shrink-0 flex items-center gap-[5px] px-[10px] py-[5px] rounded-[8px] text-white text-[11px] font-bold cursor-pointer transition-colors border-none"
                          style={{ backgroundColor: '#1d7949' }}
                          onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#25945a')}
                          onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#1d7949')}
                        >
                          <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                          Load
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Card grid view */
            <div>
              {filteredCategories.length > 0 ? (
                <div className="grid gap-[10px]" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
                  {filteredCategories.map(cat => {
                    const dealCount = cat.lessons.reduce((acc, l) => acc + l.deals.length, 0);
                    const lessonCount = cat.lessons.length;
                    return (
                      <button
                        key={cat.id}
                        onClick={() => setSelectedCategoryId(cat.id)}
                        className="group flex flex-col items-start p-[12px] rounded-[12px] border border-white/6 hover:border-white/18 transition-all text-left cursor-pointer relative overflow-hidden"
                        style={{ backgroundColor: 'rgba(255,255,255,0.03)' }}
                        onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.07)')}
                        onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.03)')}
                      >
                        <div className="flex justify-between items-start w-full mb-[8px]">
                          <span
                            className="text-[9px] font-bold uppercase tracking-[0.06em] px-[5px] py-[2px] rounded-[4px] text-white/75"
                            style={{ backgroundColor: `${sectionColor}35` }}
                          >
                            {cat.subtopic}
                          </span>
                          <span className="text-[9px] font-medium text-white/35 px-[5px] py-[2px] rounded-[4px]" style={{ backgroundColor: 'rgba(0,0,0,0.2)' }}>
                            {lessonCount} {lessonCount === 1 ? 'lesson' : 'lessons'} &middot; {dealCount} {dealCount === 1 ? 'deal' : 'deals'}
                          </span>
                        </div>
                        <h3 className="m-0 text-[13px] font-bold text-white mb-[4px] leading-tight">{cat.title}</h3>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-[40px] text-center">
                  <div className="w-[40px] h-[40px] rounded-full flex items-center justify-center mb-[10px]" style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                  </div>
                  <p className="text-[13px] font-medium text-white/60 m-0">No lessons found</p>
                  <p className="text-[11px] text-white/35 mt-[4px] m-0">Try adjusting your search</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <style>{`
        .lesson-scroll::-webkit-scrollbar { width: 5px; }
        .lesson-scroll::-webkit-scrollbar-track { background: rgba(255,255,255,0.02); border-radius: 8px; }
        .lesson-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 8px; }
        .lesson-scroll::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.15); }
      `}</style>
    </div>,
    document.body
  );
}
