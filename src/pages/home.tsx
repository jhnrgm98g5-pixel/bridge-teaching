import Board from "../components/Board";
import { useState, useCallback, useRef } from "react";
import { Seat } from "../lib/bridge-engine";
import { HandSpec } from "../lib/custom-board";

const MAX_TABS = 12;

const tabBase = 'px-[16px] py-[6px] text-[13px] font-semibold tracking-[0.01em] cursor-pointer transition-all duration-150 border-b-[2px] select-none';
const tabActive = `${tabBase} text-white border-[#5ac8fa] bg-white/[0.08]`;
const tabInactive = `${tabBase} text-white/50 border-transparent hover:text-white/80 hover:bg-white/[0.04]`;
const addBtn = 'px-[10px] py-[6px] text-[15px] font-bold text-white/40 cursor-pointer hover:text-white/70 transition-colors duration-150 select-none';
const closeBtn = 'ml-[6px] text-[11px] text-white/30 hover:text-red-400 transition-colors duration-100 leading-none';

const pillBtn = 'px-[14px] py-[6px] rounded-full text-[12px] font-medium tracking-[0.02em] transition-all duration-200 cursor-pointer';
const pillAccent = `${pillBtn} bg-[#0a84ff]/20 text-white border border-[#5ac8fa]/30 hover:bg-[#0a84ff]/30`;

export type BoardStateGetter = () => {
  hands: Record<Seat, string[]>;
  requestsBySeat: Partial<Record<Seat, HandSpec>>;
};

export type BoardActions = {
  undo: () => void;
  canUndo: boolean;
  autoBidAll: () => void;
  playHand: () => void;
  isPlaying: boolean;
  resetPlay: () => void;
};

export default function Home() {
  const [tabs, setTabs] = useState<number[]>([1]);
  const [activeTab, setActiveTab] = useState(1);
  const [nextId, setNextId] = useState(2);
  const boardGetters = useRef<Map<number, BoardStateGetter>>(new Map());
  const boardActions = useRef<Map<number, BoardActions>>(new Map());
  const [playingTabs, setPlayingTabs] = useState<Set<number>>(new Set());

  const registerBoardGetter = useCallback((id: number, getter: BoardStateGetter) => {
    boardGetters.current.set(id, getter);
  }, []);

  const unregisterBoardGetter = useCallback((id: number) => {
    boardGetters.current.delete(id);
  }, []);

  const registerBoardActions = useCallback((id: number, actions: BoardActions) => {
    boardActions.current.set(id, actions);
    setPlayingTabs(prev => {
      const next = new Set(prev);
      if (actions.isPlaying) next.add(id); else next.delete(id);
      return next;
    });
  }, []);

  const unregisterBoardActions = useCallback((id: number) => {
    boardActions.current.delete(id);
    setPlayingTabs(prev => { const next = new Set(prev); next.delete(id); return next; });
  }, []);

  const getActiveActions = useCallback(() => boardActions.current.get(activeTab), [activeTab]);

  const getBoardHands = useCallback((displayNum: number): Record<Seat, string[]> | null => {
    const idx = displayNum - 1;
    if (idx < 0 || idx >= tabs.length) return null;
    const tabId = tabs[idx];
    const getter = boardGetters.current.get(tabId);
    if (!getter) return null;
    return getter().hands;
  }, [tabs]);

  const getBoardSpecs = useCallback((displayNum: number): Partial<Record<Seat, HandSpec>> | null => {
    const idx = displayNum - 1;
    if (idx < 0 || idx >= tabs.length) return null;
    const tabId = tabs[idx];
    const getter = boardGetters.current.get(tabId);
    if (!getter) return null;
    return getter().requestsBySeat;
  }, [tabs]);

  const addTab = useCallback(() => {
    if (tabs.length >= MAX_TABS) return;
    const id = nextId;
    setNextId(id + 1);
    setTabs(prev => [...prev, id]);
    setActiveTab(id);
  }, [tabs.length, nextId]);

  const closeTab = useCallback((id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (tabs.length <= 1) return;
    setTabs(prev => {
      const next = prev.filter(t => t !== id);
      if (activeTab === id) {
        const idx = prev.indexOf(id);
        const newActive = next[Math.min(idx, next.length - 1)];
        setActiveTab(newActive);
      }
      return next;
    });
  }, [tabs, activeTab]);

  return (
    <div className="min-h-screen" style={{ background: 'radial-gradient(ellipse at 30% 20%, #1d7949 0%, #15653b 35%, #0f4d2d 70%, #0a3a22 100%)' }}>
      <div className="flex items-center border-b border-white/[0.10] print:hidden" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif' }}>
        {tabs.map((id, i) => (
          <button
            key={id}
            className={activeTab === id ? tabActive : tabInactive}
            onClick={() => setActiveTab(id)}
          >
            Board {i + 1}
            {tabs.length > 1 && (
              <span
                className={closeBtn}
                onClick={(e) => closeTab(id, e)}
                title="Close tab"
              >✕</span>
            )}
          </button>
        ))}
        {tabs.length < MAX_TABS && (
          <button className={addBtn} onClick={addTab} title="New board">＋</button>
        )}
        <div className="ml-auto flex items-center gap-[8px] pr-[10px]">
          <button
            className={pillAccent}
            onClick={() => getActiveActions()?.undo()}
            title="Undo"
          >↺</button>
          {!playingTabs.has(activeTab) && (
            <button className={pillAccent} onClick={() => getActiveActions()?.autoBidAll()}>Auto Bid</button>
          )}
          <button className={pillAccent} onClick={() => {
            const actions = getActiveActions();
            if (actions?.isPlaying) { actions.resetPlay(); } else { actions?.playHand(); }
          }}>{playingTabs.has(activeTab) ? 'Bid Hand' : 'Play Hand'}</button>
        </div>
      </div>

      {tabs.map((id, i) => (
        <div key={id} style={{ display: activeTab === id ? 'block' : 'none' }}>
          <Board
            tabId={id}
            boardIndex={i + 1}
            totalBoards={tabs.length}
            getBoardHands={getBoardHands}
            getBoardSpecs={getBoardSpecs}
            registerBoardGetter={registerBoardGetter}
            unregisterBoardGetter={unregisterBoardGetter}
            registerBoardActions={registerBoardActions}
            unregisterBoardActions={unregisterBoardActions}
          />
        </div>
      ))}
    </div>
  );
}
