import { useState, useRef, useCallback } from 'react';
import { Seat, seatNames, sortCards } from '../lib/bridge-engine';
import { reconstructHands } from '../lib/hand-reconstruction';

interface PhotoAnalyzeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoad: (hands: Record<Seat, string[]>, dealer: Seat, vulnerability: string, auction: string[]) => void;
}

interface AnalysisResult {
  auction: string[];
  myHand: string[];
  mySeat: Seat;
  dealer: Seat;
  vulnerability: string;
}

const suitSymbol: Record<string, string> = { S: '♠', H: '♥', D: '♦', C: '♣' };
const suitColor: Record<string, string> = { S: '#333', H: '#ff4444', D: '#ff4444', C: '#333' };

function formatCard(card: string): { rank: string; suit: string; color: string } {
  const rank = card.slice(0, -1);
  const suit = card.slice(-1);
  return { rank, suit: suitSymbol[suit] || suit, color: suitColor[suit] || '#333' };
}

export default function PhotoAnalyzeModal({ isOpen, onClose, onLoad }: PhotoAnalyzeModalProps) {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [reconstructed, setReconstructed] = useState<Record<Seat, string[]> | null>(null);
  const [mySeat, setMySeat] = useState<Seat>('S');
  const [manualMode, setManualMode] = useState(false);
  const [manualAuction, setManualAuction] = useState('');
  const [manualHand, setManualHand] = useState('');
  const [manualDealer, setManualDealer] = useState<Seat>('N');
  const fileRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file.');
      return;
    }
    setError(null);
    setResult(null);
    setReconstructed(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setImagePreview(dataUrl);
      setImageBase64(dataUrl);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  if (!isOpen) return null;

  const analyzePhoto = async () => {
    if (!imageBase64) return;
    setAnalyzing(true);
    setError(null);

    try {
      const baseUrl = import.meta.env.BASE_URL || '/';
      const apiUrl = `${window.location.origin}${baseUrl}api/analyze-photo`.replace(/\/+/g, '/').replace(':/', '://');

      const resp = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: imageBase64 }),
      });

      if (!resp.ok) {
        const errData = await resp.json().catch(() => ({}));
        throw new Error(errData.error || `Server error: ${resp.status}`);
      }

      const data: AnalysisResult = await resp.json();
      data.mySeat = data.mySeat || mySeat;
      setResult(data);
      setMySeat(data.mySeat);

      if (data.myHand.length === 13) {
        const hands = reconstructHands(data.auction, data.dealer, data.mySeat, data.myHand);
        setReconstructed(hands);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze photo');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleManualSubmit = () => {
    setError(null);
    const auctionParts = manualAuction.trim().split(/[\s,;]+/).filter(Boolean);
    const handParts = manualHand.trim().toUpperCase().split(/[\s,;]+/).filter(Boolean);

    if (handParts.length !== 13) {
      setError(`Hand must have exactly 13 cards. You entered ${handParts.length}.`);
      return;
    }

    const validCards = new Set(
      ['A','K','Q','J','T','9','8','7','6','5','4','3','2'].flatMap(r =>
        ['S','H','D','C'].map(s => r + s)
      )
    );
    for (const card of handParts) {
      if (!validCards.has(card)) {
        setError(`Invalid card: "${card}". Use format like AS, KH, TD, 2C.`);
        return;
      }
    }

    const data: AnalysisResult = {
      auction: auctionParts,
      myHand: handParts,
      mySeat,
      dealer: manualDealer,
      vulnerability: 'None',
    };

    setResult(data);
    const hands = reconstructHands(data.auction, data.dealer, data.mySeat, data.myHand);
    setReconstructed(hands);
  };

  const handleReReconstruct = () => {
    if (!result || result.myHand.length !== 13) return;
    const hands = reconstructHands(result.auction, result.dealer, mySeat, result.myHand, 1000);
    setReconstructed(hands);
  };

  const handleLoadToBoard = () => {
    if (!reconstructed || !result) return;
    onLoad(reconstructed, result.dealer, result.vulnerability, result.auction);
    handleReset();
    onClose();
  };

  const handleReset = () => {
    setImagePreview(null);
    setImageBase64(null);
    setResult(null);
    setReconstructed(null);
    setError(null);
    setManualAuction('');
    setManualHand('');
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-[#1a2a1f] border border-white/15 rounded-[16px] shadow-2xl max-w-[640px] w-full max-h-[90vh] overflow-y-auto p-6"
        onClick={(e) => e.stopPropagation()}
        style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", system-ui, sans-serif' }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">Analyze Auction Photo</h2>
          <button onClick={onClose} className="text-white/50 hover:text-white text-xl cursor-pointer">✕</button>
        </div>

        <div className="flex gap-2 mb-4">
          <button
            className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-all ${!manualMode ? 'bg-[#0a84ff]/30 text-white border border-[#5ac8fa]/30' : 'bg-white/5 text-white/60 border border-white/10'}`}
            onClick={() => setManualMode(false)}
          >
            Upload Photo
          </button>
          <button
            className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-all ${manualMode ? 'bg-[#0a84ff]/30 text-white border border-[#5ac8fa]/30' : 'bg-white/5 text-white/60 border border-white/10'}`}
            onClick={() => setManualMode(true)}
          >
            Type Manually
          </button>
        </div>

        {!manualMode ? (
          <>
            {!imagePreview && (
              <div>
                <div className="flex gap-3 mb-3">
                  <button
                    className="flex-1 flex flex-col items-center gap-2 py-5 px-4 rounded-xl border-2 border-dashed border-[#5ac8fa]/40 bg-[#0a84ff]/10 hover:bg-[#0a84ff]/20 cursor-pointer transition-colors"
                    onClick={() => cameraRef.current?.click()}
                  >
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#5ac8fa" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
                    <span className="text-[#5ac8fa] text-sm font-medium">Take Photo</span>
                    <span className="text-white/30 text-[10px]">Opens camera</span>
                  </button>
                  <button
                    className="flex-1 flex flex-col items-center gap-2 py-5 px-4 rounded-xl border-2 border-dashed border-white/20 hover:border-white/40 hover:bg-white/5 cursor-pointer transition-colors"
                    onClick={() => fileRef.current?.click()}
                  >
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                    <span className="text-white/70 text-sm font-medium">Upload Photo</span>
                    <span className="text-white/30 text-[10px]">From gallery or files</span>
                  </button>
                </div>
                <div
                  className={`border-2 border-dashed rounded-xl p-4 text-center transition-colors ${dragOver ? 'border-[#5ac8fa] bg-[#0a84ff]/10' : 'border-white/10'}`}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleDrop}
                >
                  <p className="text-white/30 text-xs">Or drag & drop an image here</p>
                </div>
                <input
                  ref={cameraRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFile(file);
                  }}
                />
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFile(file);
                  }}
                />
              </div>
            )}

            {imagePreview && (
              <div className="mb-4">
                <img src={imagePreview} alt="Uploaded" className="max-h-[200px] rounded-lg mx-auto border border-white/10" />
                <div className="flex gap-2 justify-center mt-3">
                  <button
                    className="px-4 py-2 rounded-full text-xs font-medium bg-[#0a84ff]/30 text-white border border-[#5ac8fa]/30 hover:bg-[#0a84ff]/40 cursor-pointer disabled:opacity-40"
                    onClick={analyzePhoto}
                    disabled={analyzing}
                  >
                    {analyzing ? 'Analyzing...' : 'Analyze Photo'}
                  </button>
                  <button
                    className="px-4 py-2 rounded-full text-xs font-medium bg-white/5 text-white/60 border border-white/10 hover:bg-white/10 cursor-pointer"
                    onClick={handleReset}
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="space-y-3 mb-4">
            <div>
              <label className="text-xs text-white/50 uppercase tracking-wider block mb-1">Auction (space-separated)</label>
              <input
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#5ac8fa]/40"
                placeholder="e.g. 1♥ Pass 2♣ Pass 2♥ Pass 4♥ Pass Pass Pass"
                value={manualAuction}
                onChange={(e) => setManualAuction(e.target.value)}
              />
              <p className="text-white/30 text-[10px] mt-1">Use ♣ ♦ ♥ ♠ or C D H S for suits. e.g. 1H = 1♥</p>
            </div>
            <div>
              <label className="text-xs text-white/50 uppercase tracking-wider block mb-1">Your 13 Cards (space-separated)</label>
              <input
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#5ac8fa]/40"
                placeholder="e.g. AS KS QS JH TH 9H 8D 7D 6C 5C 4C 3C 2C"
                value={manualHand}
                onChange={(e) => setManualHand(e.target.value)}
              />
            </div>
            <div className="flex gap-4">
              <div>
                <label className="text-xs text-white/50 uppercase tracking-wider block mb-1">My Seat</label>
                <select
                  className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none"
                  value={mySeat}
                  onChange={(e) => setMySeat(e.target.value as Seat)}
                >
                  {(['N', 'E', 'S', 'W'] as Seat[]).map(s => (
                    <option key={s} value={s}>{seatNames[s]}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-white/50 uppercase tracking-wider block mb-1">Dealer</label>
                <select
                  className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none"
                  value={manualDealer}
                  onChange={(e) => setManualDealer(e.target.value as Seat)}
                >
                  {(['N', 'E', 'S', 'W'] as Seat[]).map(s => (
                    <option key={s} value={s}>{seatNames[s]}</option>
                  ))}
                </select>
              </div>
            </div>
            <button
              className="px-4 py-2 rounded-full text-xs font-medium bg-[#0a84ff]/30 text-white border border-[#5ac8fa]/30 hover:bg-[#0a84ff]/40 cursor-pointer"
              onClick={handleManualSubmit}
            >
              Reconstruct Hands
            </button>
          </div>
        )}

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 mb-4">
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        {result && (
          <div className="space-y-4">
            {result.auction.length > 0 && (
              <div>
                <h3 className="text-xs text-white/50 uppercase tracking-wider mb-2">Extracted Auction</h3>
                <div className="flex flex-wrap gap-1.5">
                  {result.auction.map((bid, i) => (
                    <span key={i} className="px-2 py-1 bg-white/5 border border-white/10 rounded text-xs text-white/80">
                      {bid}
                    </span>
                  ))}
                </div>
                <p className="text-white/30 text-[10px] mt-1">Dealer: {seatNames[result.dealer]} | My Seat: {seatNames[result.mySeat]}</p>
              </div>
            )}

            {result.myHand.length > 0 && (
              <div>
                <h3 className="text-xs text-white/50 uppercase tracking-wider mb-2">My Hand ({seatNames[result.mySeat]})</h3>
                <div className="flex flex-wrap gap-1">
                  {sortCards(result.myHand).map((card, i) => {
                    const { rank, suit, color } = formatCard(card);
                    return (
                      <span key={i} className="px-2 py-1 bg-white/10 border border-white/15 rounded text-xs font-mono">
                        <span className="text-white">{rank}</span>
                        <span style={{ color }}>{suit}</span>
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            {reconstructed && (
              <div>
                <h3 className="text-xs text-white/50 uppercase tracking-wider mb-2">Reconstructed Hands (Best Fit)</h3>
                <div className="grid grid-cols-2 gap-3">
                  {(['N', 'E', 'S', 'W'] as Seat[]).map(seat => (
                    <div key={seat} className={`p-3 rounded-lg border ${seat === result.mySeat ? 'bg-[#0a84ff]/10 border-[#5ac8fa]/30' : 'bg-white/5 border-white/10'}`}>
                      <div className="text-xs font-semibold text-white/70 mb-1.5">
                        {seatNames[seat]} {seat === result.mySeat ? '(You)' : ''}
                      </div>
                      {['S', 'H', 'D', 'C'].map(s => {
                        const cards = reconstructed[seat].filter(c => c.endsWith(s));
                        if (cards.length === 0) return (
                          <div key={s} className="text-[10px] text-white/30 flex items-center gap-1">
                            <span style={{ color: suitColor[s] }}>{suitSymbol[s]}</span> —
                          </div>
                        );
                        return (
                          <div key={s} className="text-[10px] flex items-center gap-1">
                            <span style={{ color: suitColor[s] }}>{suitSymbol[s]}</span>
                            <span className="text-white/80 font-mono">
                              {cards.map(c => c.slice(0, -1)).join(' ')}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 mt-3">
                  <button
                    className="flex-1 px-4 py-2 rounded-full text-xs font-medium bg-[#0a84ff]/30 text-white border border-[#5ac8fa]/30 hover:bg-[#0a84ff]/40 cursor-pointer"
                    onClick={handleLoadToBoard}
                  >
                    Load to Board
                  </button>
                  <button
                    className="px-4 py-2 rounded-full text-xs font-medium bg-white/5 text-white/60 border border-white/10 hover:bg-white/10 cursor-pointer"
                    onClick={handleReReconstruct}
                  >
                    Re-shuffle
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
