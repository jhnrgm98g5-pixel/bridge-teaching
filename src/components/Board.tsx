import { useBridgeBoard } from '../hooks/useBridgeBoard';
import { LessonState } from '../hooks/useBridgeBoard';
import { useCardPlay } from '../hooks/useCardPlay';
import Topbar from './Topbar';
import SeatPanel from './Seat';
import SummaryPanel from './SummaryPanel';
import CustomBoardModal from './CustomBoardModal';
import LessonModal from './LessonModal';
import ContractModal from './ContractModal';
import PlayPanel from './PlayPanel';
import PrintView from './PrintView';
import FavoritesModal, { addFavorite, SavedBoard } from './FavoritesModal';
import PhotoAnalyzeModal from './PhotoAnalyzeModal';
import BidDecoder from './BidDecoder';
import SearchModal from './SearchModal';
import SendToPhoneModal from './SendToPhoneModal';
import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Seat, seats, seatNames, handHcp, handTotalPoints, sortCards } from '../lib/bridge-engine';
import { LessonSection } from '../lib/lesson-library';
import { Contract, Strain } from '../lib/play-engine';
import { analyzeAuction } from '../lib/bid-engine';
import { encodeBoardToURL, decodeBoardFromURL } from '../lib/board-sharing';

const CARD_W = 48;
const CARD_GAP = 6;
const SUIT_ICON_W = 26;
const SUIT_GRID_GAP = 6;
const PANEL_PAD = 20;

const CARD_OVERLAP = 16;

function calcEWMinWidth(
  hands: Record<Seat, (string | null)[]>,
  firstBidder: Seat,
  vulnerability: string,
  hidden: Record<Seat, boolean>,
  pointsMode: string,
): number {
  const suitOrder = ['S', 'H', 'C', 'D'];
  let maxCardsInRow = 0;
  for (const seat of ['E', 'W'] as Seat[]) {
    const filled = (hands[seat] || []).filter(Boolean) as string[];
    if (filled.length === 0) continue;
    const sorted = sortCards(filled);
    for (const suit of suitOrder) {
      const count = sorted.filter(c => c && c.endsWith(suit)).length;
      if (count > maxCardsInRow) maxCardsInRow = count;
    }
  }
  const cardsWidth = maxCardsInRow > 0
    ? SUIT_ICON_W + SUIT_GRID_GAP + CARD_W + ((maxCardsInRow - 1) * (CARD_W - CARD_OVERLAP)) + PANEL_PAD
    : 0;

  const CLEAR_BTN = 55;
  const BID_BTN = 52;
  const HIDE_BTN = 50;
  const BTN_GAPS = 12;
  const buttonsW = CLEAR_BTN + BID_BTN + HIDE_BTN + BTN_GAPS;
  const CHAR_W = 6;

  let maxHeaderWidth = 0;
  for (const seat of ['E', 'W'] as Seat[]) {
    const seatTitleW = 68;

    const isDealer = firstBidder === seat;
    const dealerW = isDealer ? 66 : 0;

    const isVuln = vulnerability === 'All' ||
      (vulnerability === 'EW' && (seat === 'E' || seat === 'W'));
    const vulW = isVuln ? 44 : 0;

    const filled = (hands[seat] || []).filter(Boolean);
    const hcp = handHcp(filled);
    const total = handTotalPoints(filled);
    const longPts = total - hcp;
    const showPoints = filled.length > 0 && !hidden[seat] && pointsMode !== 'none';
    let pointsW = 0;
    if (showPoints) {
      const longStr = `${total} pt (${hcp} HCP + ${longPts} Long)`;
      const fitStr = `${total} pt (${hcp} HCP + ${longPts} Short) ♠ fit`;
      const longest = fitStr.length > longStr.length ? fitStr : longStr;
      pointsW = longest.length * CHAR_W;
    }

    const headerGaps = 8 + (showPoints ? 8 : 0) + (dealerW > 0 ? 6 : 0) + (vulW > 0 ? 6 : 0);
    const headerW = seatTitleW + dealerW + vulW + pointsW + buttonsW + headerGaps + PANEL_PAD;
    if (headerW > maxHeaderWidth) maxHeaderWidth = headerW;
  }

  return Math.max(cardsWidth, maxHeaderWidth);
}

function generatePBN(state: ReturnType<typeof useBridgeBoard>['state']): string {
  const pbnRankOrder = ['A', 'K', 'Q', 'J', 'T', '9', '8', '7', '6', '5', '4', '3', '2'];
  
  const seatOrder: Seat[] = ['N', 'E', 'S', 'W'];
  const dealParts: string[] = [];
  
  for (const seat of seatOrder) {
    const cards = (state.hands[seat] || []).filter(Boolean);
    const bySuit: Record<string, string[]> = { S: [], H: [], D: [], C: [] };
    
    for (const card of cards) {
      if (!card) continue;
      const suit = card.slice(-1);
      const rank = card.slice(0, -1);
      if (bySuit[suit]) {
        bySuit[suit].push(rank);
      }
    }
    
    const suitStrings = ['S', 'H', 'D', 'C'].map(s => {
      return bySuit[s].sort((a, b) => pbnRankOrder.indexOf(a) - pbnRankOrder.indexOf(b)).join('');
    });
    
    dealParts.push(suitStrings.join('.'));
  }
  
  const lines: string[] = [
    '% PBN 2.1',
    `[Event "Bridge Bidding"]`,
    `[Site ""]`,
    `[Date "${new Date().toISOString().slice(0, 10).replace(/-/g, '.')}"]`,
    `[Board "1"]`,
    `[Dealer "${state.firstBidder}"]`,
    `[Vulnerable "${state.vulnerability === 'None' ? 'None' : state.vulnerability === 'Both' ? 'All' : state.vulnerability}"]`,
    `[Deal "N:${dealParts.join(' ')}"]`,
  ];
  
  return lines.join('\n') + '\n';
}

export default function Board({ tabId, boardIndex, totalBoards, getBoardHands, getBoardSpecs, registerBoardGetter, unregisterBoardGetter, registerBoardActions, unregisterBoardActions }: {
  tabId: number;
  boardIndex: number;
  totalBoards: number;
  getBoardHands: (displayNum: number) => Record<Seat, string[]> | null;
  getBoardSpecs: (displayNum: number) => Partial<Record<Seat, import('../lib/custom-board').HandSpec>> | null;
  registerBoardGetter: (id: number, getter: () => { hands: Record<Seat, string[]>; requestsBySeat: Partial<Record<Seat, import('../lib/custom-board').HandSpec>> }) => void;
  unregisterBoardGetter: (id: number) => void;
  registerBoardActions: (id: number, actions: import('../pages/home').BoardActions) => void;
  unregisterBoardActions: (id: number) => void;
}) {
  const bridgeBoard = useBridgeBoard();
  const cardPlay = useCardPlay(bridgeBoard.state.hands);
  const ewMinWidth = useMemo(() => calcEWMinWidth(bridgeBoard.state.hands, bridgeBoard.state.firstBidder, bridgeBoard.state.vulnerability, bridgeBoard.state.hidden, bridgeBoard.state.pointsMode), [bridgeBoard.state.hands, bridgeBoard.state.firstBidder, bridgeBoard.state.vulnerability, bridgeBoard.state.hidden, bridgeBoard.state.pointsMode]);
  const [modalOpen, setModalOpen] = useState(false);
  const [lessonsOpen, setLessonsOpen] = useState(false);
  const [lessonsSection, setLessonsSection] = useState<LessonSection>('Bidding');
  const [contractModalOpen, setContractModalOpen] = useState(false);
  const [favoritesOpen, setFavoritesOpen] = useState(false);
  const [showPrint, setShowPrint] = useState(false);
  const [photoModalOpen, setPhotoModalOpen] = useState(false);
  const [bidDecoderOpen, setBidDecoderOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [sendToPhoneOpen, setSendToPhoneOpen] = useState(false);
  const [bestBidResult, setBestBidResult] = useState<Record<Seat, string[]> | null>(null);
  const hasInit = useRef(false);
  const lastAuctionRef = useRef('');
  const stateRef = useRef(bridgeBoard.state);
  stateRef.current = bridgeBoard.state;

  useEffect(() => {
    const getter = () => ({
      hands: stateRef.current.hands,
      requestsBySeat: stateRef.current.requestsBySeat,
    });
    registerBoardGetter(tabId, getter);
    return () => unregisterBoardGetter(tabId);
  }, [tabId, registerBoardGetter, unregisterBoardGetter]);

  const actionsRef = useRef({
    undo: bridgeBoard.undo,
    canUndo: bridgeBoard.canUndo,
    autoBidAll: bridgeBoard.autoBidAll,
    playHand: () => {
      const st = stateRef.current;
      const auctionResult = analyzeAuction(st.bids, st.firstBidder);
      if (auctionResult.complete && auctionResult.contract && !auctionResult.passedOut) {
        const allFilled = (['N', 'E', 'S', 'W'] as Seat[]).every(
          s => st.hands[s].filter(Boolean).length === 13
        );
        if (allFilled) {
          cardPlay.startPlay({
            level: auctionResult.contract.level,
            strain: auctionResult.contract.strain as Strain,
            declarer: auctionResult.contract.declarer
          }, 'interactive', st.vulnerability as any);
          return;
        }
      }
      setContractModalOpen(true);
    },
  });
  actionsRef.current.undo = bridgeBoard.undo;
  actionsRef.current.canUndo = bridgeBoard.canUndo;
  actionsRef.current.autoBidAll = bridgeBoard.autoBidAll;

  useEffect(() => {
    registerBoardActions(tabId, {
      undo: () => actionsRef.current.undo(),
      canUndo: actionsRef.current.canUndo,
      autoBidAll: () => actionsRef.current.autoBidAll(),
      playHand: () => actionsRef.current.playHand(),
      isPlaying: cardPlay.state.mode !== 'idle',
      resetPlay: () => cardPlay.resetPlay(),
    });
    return () => unregisterBoardActions(tabId);
  }, [tabId, registerBoardActions, unregisterBoardActions, cardPlay.state.mode]);

  useEffect(() => {
    if (!hasInit.current) {
      hasInit.current = true;
      const shared = decodeBoardFromURL(window.location.search);
      if (shared) {
        bridgeBoard.loadSharedBoard(shared.hands, shared.firstBidder, shared.vulnerability, shared.biddingSystem);
        window.history.replaceState({}, '', window.location.pathname);
      } else {
        bridgeBoard.randomDeal();
      }
    }
  }, []);

  useEffect(() => {
    if (cardPlay.state.mode !== 'idle') return;
    if (bridgeBoard.state.autoBidUsed) return;

    const bidsKey = JSON.stringify(bridgeBoard.state.bids);
    if (bidsKey === lastAuctionRef.current) return;
    lastAuctionRef.current = bidsKey;

    const result = analyzeAuction(bridgeBoard.state.bids, bridgeBoard.state.firstBidder);
    if (result.complete && result.contract && !result.passedOut) {
      const allFilled = (['N', 'E', 'S', 'W'] as Seat[]).every(
        s => bridgeBoard.state.hands[s].filter(Boolean).length === 13
      );
      if (allFilled) {
        const contract: Contract = {
          level: result.contract.level,
          strain: result.contract.strain as Strain,
          declarer: result.contract.declarer
        };
        cardPlay.startPlay(contract, 'interactive', bridgeBoard.state.vulnerability as any);
      }
    }
  }, [bridgeBoard.state.bids, bridgeBoard.state.firstBidder, bridgeBoard.state.hands, cardPlay.state.mode, bridgeBoard.state.autoBidUsed]);

  const handlePrint = useCallback(() => {
    setShowPrint(true);
    setTimeout(() => {
      window.print();
      setTimeout(() => setShowPrint(false), 500);
    }, 100);
  }, []);

  const handleExportPBN = useCallback(() => {
    const pbn = generatePBN(bridgeBoard.state);
    const blob = new Blob([pbn], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bridge_board.pbn';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [bridgeBoard.state]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  const handleSearchLoadFavorite = useCallback((id: string) => {
    try {
      const raw = localStorage.getItem('bridge-bidding-favorites');
      if (!raw) return;
      const favorites = JSON.parse(raw) as SavedBoard[];
      const found = favorites.find(f => f.id === id);
      if (found) {
        bridgeBoard.loadSharedBoard(found.hands, found.firstBidder, found.vulnerability, found.biddingSystem);
        if (found.bids) bridgeBoard.loadBids(found.bids);
      }
    } catch {}
  }, [bridgeBoard]);

  const handleLoadLessonDeal = useCallback((prompt: string, lessonState: { categoryId: string; lessonId: string; dealIndex: number }) => {
    bridgeBoard.applyCustomBoard(prompt);
    bridgeBoard.setActiveLesson(lessonState);
    setLessonsOpen(false);
  }, [bridgeBoard]);

  const handleSaveBoard = useCallback(() => {
    const allFilled = (['N', 'E', 'S', 'W'] as Seat[]).every(
      s => bridgeBoard.state.hands[s].filter(Boolean).length === 13
    );
    if (!allFilled) {
      alert('Deal all 4 hands before saving.');
      return;
    }
    const name = prompt('Name this board:');
    if (!name || !name.trim()) return;
    addFavorite({
      name: name.trim(),
      hands: bridgeBoard.state.hands,
      bids: bridgeBoard.state.bids,
      firstBidder: bridgeBoard.state.firstBidder,
      vulnerability: bridgeBoard.state.vulnerability,
      biddingSystem: bridgeBoard.state.biddingSystem
    });
    alert(`Board saved as "${name.trim()}"`);
  }, [bridgeBoard.state]);

  const handleLoadFavorite = useCallback((saved: SavedBoard) => {
    bridgeBoard.loadSharedBoard(saved.hands, saved.firstBidder, saved.vulnerability, saved.biddingSystem);
    if (saved.bids) {
      bridgeBoard.loadBids(saved.bids);
    }
    setFavoritesOpen(false);
  }, [bridgeBoard]);

  const handlePhotoLoad = useCallback((hands: Record<Seat, string[]>, dealer: Seat, vulnerability: string, auction: string[]) => {
    const vulMap: Record<string, import('../lib/bidding-systems').Vulnerability> = {
      'None': 'None', 'NS': 'NS', 'EW': 'EW', 'Both': 'Both'
    };
    bridgeBoard.loadSharedBoard(
      hands,
      dealer,
      vulMap[vulnerability] || 'None',
      bridgeBoard.state.biddingSystem
    );
    if (auction.length > 0) {
      const seatOrder: Seat[] = ['N', 'E', 'S', 'W'];
      const dealerIdx = seatOrder.indexOf(dealer);
      const bids: Record<Seat, string[]> = { N: [], E: [], S: [], W: [] };
      for (let i = 0; i < auction.length; i++) {
        const seat = seatOrder[(dealerIdx + i) % 4];
        bids[seat].push(auction[i]);
      }
      bridgeBoard.loadBids(bids);
    }
  }, [bridgeBoard]);

  const handleShareBoard = useCallback(() => {
    const allFilled = (['N', 'E', 'S', 'W'] as Seat[]).every(
      s => bridgeBoard.state.hands[s].filter(Boolean).length === 13
    );
    if (!allFilled) {
      alert('Deal all 4 hands before sharing.');
      return;
    }
    const qs = encodeBoardToURL(
      bridgeBoard.state.hands,
      bridgeBoard.state.firstBidder,
      bridgeBoard.state.vulnerability,
      bridgeBoard.state.biddingSystem
    );
    const url = window.location.origin + window.location.pathname + qs;
    navigator.clipboard.writeText(url).then(() => {
      alert('Share link copied to clipboard!');
    }).catch(() => {
      prompt('Copy this link:', url);
    });
  }, [bridgeBoard.state]);


  if (showPrint) {
    return <PrintView state={bridgeBoard.state} onClose={() => setShowPrint(false)} />;
  }

  if (cardPlay.state.mode !== 'idle' && cardPlay.state.contract) {
    return (
      <PlayPanel
        contract={cardPlay.state.contract}
        currentStep={cardPlay.state.currentStep}
        totalSteps={cardPlay.totalSteps}
        currentTrickIndex={cardPlay.currentTrickIndex}
        currentTrickCards={cardPlay.currentTrickCards}
        visibleTricks={cardPlay.visibleTricks}
        currentExplanation={cardPlay.currentExplanation}
        nsTricks={cardPlay.nsTricks}
        ewTricks={cardPlay.ewTricks}
        playedCardSet={cardPlay.playedCardSet}
        mode={cardPlay.state.mode}
        playStyle={cardPlay.state.playStyle}
        onStepForward={cardPlay.stepForward}
        onStepBack={cardPlay.stepBack}
        onReset={cardPlay.resetPlay}
        onJumpToTrick={cardPlay.jumpToTrick}
        hands={bridgeBoard.state.hands}
        onPlayCard={cardPlay.playCard}
        onUndo={cardPlay.undo}
        canUndo={cardPlay.canUndo}
        getCurrentSeat={cardPlay.getCurrentSeat}
        isUserTurn={cardPlay.isUserTurn}
        getHint={cardPlay.getHint}
        setPlayerRole={cardPlay.setPlayerRole}
        playerRole={cardPlay.state.playerRole}
        ddsResult={cardPlay.state.ddsResult}
        scoreBreakdown={cardPlay.state.scoreBreakdown}
        mistakes={cardPlay.state.mistakes}
        strategyNotes={cardPlay.state.strategyNotes}
        animatingCard={cardPlay.animatingCard}
        waitingForTrickClear={cardPlay.waitingForTrickClear}
        onDismissTrick={cardPlay.dismissTrick}
        playAnalysisLog={cardPlay.playAnalysisLog}
        bids={bridgeBoard.state.bids}
        firstBidder={bridgeBoard.state.firstBidder}
      />
    );
  }

  return (
    <div className="app p-[10px] overflow-x-auto text-[var(--text-main)]" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif' }}>
      <Topbar
        board={bridgeBoard}
        onOpenModal={() => setModalOpen(true)}
        onOpenLessons={(section: LessonSection) => { setLessonsSection(section); setLessonsOpen(true); }}
        onPrint={handlePrint}
        onExportPBN={handleExportPBN}
        onSaveBoard={handleSaveBoard}
        onOpenFavorites={() => setFavoritesOpen(true)}
        onShareBoard={handleShareBoard}
        onOpenPhotoAnalyze={() => setPhotoModalOpen(true)}
        onOpenBidDecoder={() => setBidDecoderOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenSendToPhone={() => setSendToPhoneOpen(true)}
      />
      
      <CustomBoardModal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)}
        boardIndex={boardIndex}
        totalBoards={totalBoards}
        getBoardSpecs={getBoardSpecs}
        getBoardHands={getBoardHands}
        onApplyText={(prompt) => {
          bridgeBoard.applyCustomBoard(prompt, getBoardHands);
          setModalOpen(false);
        }}
        onApplySpecs={(specs, options) => {
          bridgeBoard.applyCustomBoardFromSpecs(specs, options);
          setModalOpen(false);
        }}
        onApplyHands={(hands) => {
          bridgeBoard.applyExactHands(hands);
          setModalOpen(false);
        }}
      />

      <LessonModal
        isOpen={lessonsOpen}
        section={lessonsSection}
        onClose={() => setLessonsOpen(false)}
        onLoadDeal={handleLoadLessonDeal}
      />

      <ContractModal
        isOpen={contractModalOpen}
        onClose={() => setContractModalOpen(false)}
        onStart={(contract, playStyle) => {
          setContractModalOpen(false);
          cardPlay.startPlay(contract, playStyle || 'interactive', bridgeBoard.state.vulnerability as any);
        }}
      />

      <FavoritesModal
        isOpen={favoritesOpen}
        onClose={() => setFavoritesOpen(false)}
        onLoad={handleLoadFavorite}
      />

      <PhotoAnalyzeModal
        isOpen={photoModalOpen}
        onClose={() => setPhotoModalOpen(false)}
        onLoad={handlePhotoLoad}
      />

      {bidDecoderOpen && (
        <BidDecoder onClose={() => setBidDecoderOpen(false)} />
      )}

      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onLoadDeal={(prompt, lessonState) => {
          bridgeBoard.applyCustomBoard(prompt);
          bridgeBoard.setActiveLesson(lessonState);
          setSearchOpen(false);
        }}
        onLoadFavorite={(id) => {
          handleSearchLoadFavorite(id);
          setSearchOpen(false);
        }}
      />

      <SendToPhoneModal isOpen={sendToPhoneOpen} onClose={() => setSendToPhoneOpen(false)} />

      {bridgeBoard.state.activeLesson && (
        <div className="lesson-banner flex items-center justify-center gap-[12px] mb-[8px] py-[6px] px-[12px] rounded-[12px] border border-[#1d7949]/60 bg-[#1d7949]/20 text-[13px] print:hidden">
          <span className="text-[var(--muted-text)]">Lesson Mode</span>
          <button
            onClick={() => bridgeBoard.setActiveLesson(null)}
            className="border border-white/20 bg-white/10 text-white rounded-[10px] px-[9px] py-[4px] text-[11px] cursor-pointer hover:bg-white/20"
          >
            Exit Lesson
          </button>
        </div>
      )}

      <div className="board grid gap-y-[var(--gap-row)] gap-x-[8px] items-start mx-auto overflow-x-auto mt-[10px]" style={{ gridTemplateAreas: '"north north north" "west summary east" "south south south"', gridTemplateColumns: `${ewMinWidth}px 400px ${ewMinWidth}px`, maxWidth: `${ewMinWidth * 2 + 400 + 16}px`, transition: 'grid-template-columns 0.2s ease, max-width 0.2s ease' }}>
        <div style={{ gridArea: 'north' }} className="justify-self-center max-w-[980px] w-full">
          <SeatPanel seat="N" board={bridgeBoard} />
        </div>
        
        <div style={{ gridArea: 'west' }} className="w-full">
          <SeatPanel seat="W" board={bridgeBoard} />
        </div>
        
        <div style={{ gridArea: 'summary' }} className="w-full justify-self-center">
          <SummaryPanel board={bridgeBoard} bestBidResult={bestBidResult} onClearBestBid={() => setBestBidResult(null)} />
        </div>
        
        <div style={{ gridArea: 'east' }} className="w-full">
          <SeatPanel seat="E" board={bridgeBoard} />
        </div>
        
        <div style={{ gridArea: 'south' }} className="justify-self-center max-w-[980px] w-full">
          <SeatPanel seat="S" board={bridgeBoard} />
        </div>
      </div>
    </div>
  );
}
