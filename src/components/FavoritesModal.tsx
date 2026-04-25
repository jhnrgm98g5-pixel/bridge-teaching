import { useState, useEffect, useCallback } from 'react';
import { Seat, seatNames, handHcp, handTotalPoints } from '../lib/bridge-engine';
import { Vulnerability, BiddingSystem } from '../lib/bidding-systems';

export type SavedBoard = {
  id: string;
  name: string;
  savedAt: number;
  hands: Record<Seat, string[]>;
  bids: Record<Seat, string[]>;
  firstBidder: Seat;
  vulnerability: Vulnerability;
  biddingSystem: BiddingSystem;
};

const STORAGE_KEY = 'bridge-bidding-favorites';

function loadFavorites(): SavedBoard[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch { return []; }
}

function saveFavorites(boards: SavedBoard[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(boards));
}

export function addFavorite(board: Omit<SavedBoard, 'id' | 'savedAt'>): SavedBoard {
  const favorites = loadFavorites();
  const entry: SavedBoard = {
    ...board,
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    savedAt: Date.now()
  };
  favorites.unshift(entry);
  saveFavorites(favorites);
  return entry;
}

export function removeFavorite(id: string) {
  const favorites = loadFavorites().filter(f => f.id !== id);
  saveFavorites(favorites);
}

export function renameFavorite(id: string, newName: string) {
  const favorites = loadFavorites();
  const entry = favorites.find(f => f.id === id);
  if (entry) entry.name = newName;
  saveFavorites(favorites);
}

function suitSymbol(card: string): string {
  const s = card.slice(-1);
  if (s === 'S') return '♠';
  if (s === 'H') return '♥';
  if (s === 'D') return '♦';
  if (s === 'C') return '♣';
  return s;
}

function handSummary(cards: string[]): string {
  const filled = cards.filter(Boolean);
  if (filled.length === 0) return 'empty';
  const hcp = handHcp(filled);
  const counts: Record<string, number> = { S: 0, H: 0, D: 0, C: 0 };
  for (const c of filled) {
    const s = c.slice(-1);
    if (counts[s] !== undefined) counts[s]++;
  }
  return `${hcp} HCP · ${counts.S}-${counts.H}-${counts.D}-${counts.C}`;
}

const overlay = 'fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm';
const modal = 'bg-[#1a2a1f] border border-white/20 rounded-[16px] shadow-2xl w-full max-w-[640px] max-h-[80vh] flex flex-col';
const pillBtn = 'px-[10px] py-[4px] rounded-full text-[11px] font-medium transition-all duration-200 cursor-pointer border border-white/[0.12] bg-white/[0.06] text-white hover:bg-white/[0.12]';

export default function FavoritesModal({
  isOpen, onClose, onLoad
}: {
  isOpen: boolean;
  onClose: () => void;
  onLoad: (board: SavedBoard) => void;
}) {
  const [favorites, setFavorites] = useState<SavedBoard[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  useEffect(() => {
    if (isOpen) setFavorites(loadFavorites());
  }, [isOpen]);

  const handleDelete = useCallback((id: string) => {
    removeFavorite(id);
    setFavorites(loadFavorites());
  }, []);

  const handleRename = useCallback((id: string) => {
    if (editName.trim()) {
      renameFavorite(id, editName.trim());
      setFavorites(loadFavorites());
    }
    setEditingId(null);
  }, [editName]);

  if (!isOpen) return null;

  return (
    <div className={overlay} onClick={onClose}>
      <div className={modal} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-[20px] py-[14px] border-b border-white/10">
          <h2 className="text-[18px] font-bold text-white">Saved Boards</h2>
          <button onClick={onClose} className="text-white/40 hover:text-white text-[20px] cursor-pointer">✕</button>
        </div>

        <div className="flex-1 overflow-y-auto p-[16px]">
          {favorites.length === 0 ? (
            <div className="text-center text-white/40 py-[40px]">
              <div className="text-[16px] mb-[8px]">No saved boards yet</div>
              <div className="text-[12px]">Use the ★ Save button in the toolbar to save a board</div>
            </div>
          ) : (
            <div className="flex flex-col gap-[8px]">
              {favorites.map(fav => (
                <div key={fav.id} className="border border-white/10 rounded-[12px] bg-white/[0.03] p-[12px] hover:bg-white/[0.06] transition-colors">
                  <div className="flex items-center justify-between mb-[6px]">
                    {editingId === fav.id ? (
                      <div className="flex items-center gap-[6px] flex-1">
                        <input
                          autoFocus
                          value={editName}
                          onChange={e => setEditName(e.target.value)}
                          onKeyDown={e => { if (e.key === 'Enter') handleRename(fav.id); if (e.key === 'Escape') setEditingId(null); }}
                          className="bg-white/10 border border-white/20 rounded-[6px] px-[8px] py-[3px] text-[13px] text-white flex-1 outline-none"
                        />
                        <button className={pillBtn} onClick={() => handleRename(fav.id)}>Save</button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-[8px]">
                        <span className="text-[14px] font-semibold text-white">{fav.name}</span>
                        <span className="text-[10px] text-white/30">{new Date(fav.savedAt).toLocaleDateString()}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-[4px] ml-[8px]">
                      <button className={pillBtn} onClick={() => onLoad(fav)}>Load</button>
                      <button className={pillBtn} onClick={() => { setEditingId(fav.id); setEditName(fav.name); }}>Rename</button>
                      <button className={`${pillBtn} hover:!bg-red-500/20 hover:!border-red-500/30`} onClick={() => handleDelete(fav.id)}>Delete</button>
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-[6px] text-[10px] text-white/50">
                    {(['N', 'E', 'S', 'W'] as Seat[]).map(s => (
                      <div key={s}>
                        <span className="font-semibold text-white/70">{seatNames[s]}: </span>
                        {handSummary(fav.hands[s])}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
