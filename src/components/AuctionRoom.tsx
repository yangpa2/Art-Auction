import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Landmark, ArrowRight, Award, History, Sparkles, HelpCircle, Clock, Wifi, Lock, ShieldAlert, CheckCircle } from 'lucide-react';
import { Artwork, Player, BidHistory, GameSettings, AIPersonality } from '../types';
import ArtworkDetailModal from './ArtworkDetailModal';
import { doc, updateDoc, onSnapshot, runTransaction } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';

interface AuctionRoomProps {
  settings: GameSettings;
  artworks: Artwork[];
  initialPlayers: Player[];
  onGameFinished: (finalPlayers: Player[]) => void;
}

export default function AuctionRoom({ settings, artworks, initialPlayers, onGameFinished }: AuctionRoomProps) {
  const isOnline = settings.gameMode === 'REALTIME_FIREBASE';

  // --- Core Game State ---
  const [players, setPlayers] = useState<Player[]>(initialPlayers);
  const [round, setRound] = useState<number>(1);
  const [currentArtworkIndex, setCurrentArtworkIndex] = useState<number>(0); // 0 to 3 for the 4 artworks of the round
  
  // Status of the current auction:
  // - 'ROUND_START': showing +5 tokens & interest, and the 4 artworks drawn
  // - 'INTRO': intro of the current artwork
  // - 'BIDDING': collecting secret bids
  // - 'REVEAL_BIDS': revealing the secret bids
  // - 'TIE_BREAK_COLLECTING': collecting secret tie-break bids
  // - 'TIE_BREAK_REVEAL': revealing tie-break bids
  // - 'SOLD': artwork won by a player
  // - 'UNSOLD': artwork discarded
  // - 'ROUND_END': transitional state before next round
  const [auctionStatus, setAuctionStatus] = useState<
    'ROUND_START' | 'INTRO' | 'BIDDING' | 'REVEAL_BIDS' | 'TIE_BREAK_COLLECTING' | 'TIE_BREAK_REVEAL' | 'SOLD' | 'UNSOLD' | 'ROUND_END'
  >('ROUND_START');

  // Track the 4 artworks for the current round
  const [roundArtworks, setRoundArtworks] = useState<Artwork[]>([]);
  
  // Secret bids map: playerId -> bid amount
  const [submittedBids, setSubmittedBids] = useState<Record<string, number>>({});
  
  // Tie-break state
  const [tiedPlayerIds, setTiedPlayerIds] = useState<string[]>([]);
  const [previousHighestBid, setPreviousHighestBid] = useState<number>(0);
  const [passedPlayerIds, setPassedPlayerIds] = useState<string[]>([]);

  // General auction parameters
  const [currentBid, setCurrentBid] = useState<number>(0); // Displays highest bid on reveal
  const [highestBidderId, setHighestBidderId] = useState<string | null>(null);
  const [highestBidderName, setHighestBidderName] = useState<string | null>(null);
  const [bidHistory, setBidHistory] = useState<BidHistory[]>([]);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [timerEnd, setTimerEnd] = useState<number | null>(null);
  const [auctioneerDialog, setAuctioneerDialog] = useState<string>('오늘의 첫 번째 경매가 시작됩니다! 규칙에 따라 라운드 지원금과 이자가 지급되었습니다.');

  // UI state
  const [showDetailModal, setShowDetailModal] = useState<boolean>(false);
  const [chosenBidValue, setChosenBidValue] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [showPrivacyScreen, setShowPrivacyScreen] = useState<boolean>(false);

  // Pass & Play Specific Turn Index (secretly input bids one by one)
  const [offlineTurnPlayerId, setOfflineTurnPlayerId] = useState<string>('');

  // Audio / voice dialog
  const isOnlineHost = isOnline && settings.isHost;

  // Draw 4 artworks and calculate interest at the start of a round (Offline only)
  useEffect(() => {
    if (isOnline) return;

    // 1. Draw 4 artworks
    const startIndex = (round - 1) * 4;
    const drawn = artworks.slice(startIndex, startIndex + 4);
    setRoundArtworks(drawn);

    // 2. Pay +5 tokens + Interest
    const updated = players.map(p => {
      if (p.isBankrupt) return p;

      let interest = 0;
      if (p.tokens >= 50) interest = 5;
      else if (p.tokens >= 40) interest = 4;
      else if (p.tokens >= 30) interest = 3;
      else if (p.tokens >= 20) interest = 2;
      else if (p.tokens >= 10) interest = 1;

      const newTokens = p.tokens + 5 + interest;
      return {
        ...p,
        tokens: newTokens,
        isBankrupt: newTokens <= 0
      };
    });

    setPlayers(updated);
    setAuctionStatus('ROUND_START');
    setCurrentArtworkIndex(0);
    setSubmittedBids({});
    setTiedPlayerIds([]);
    setPreviousHighestBid(0);

    const activeHumans = updated.filter(p => !p.isAI && !p.isBankrupt);
    if (activeHumans.length > 0) {
      setOfflineTurnPlayerId(activeHumans[0].id);
    }

    setAuctioneerDialog(`제 ${round}라운드 시작합니다! 모든 플레이어에게 5개의 기본 토큰과 보유량에 따른 이자가 지급되었습니다. 이번 라운드에 출품될 4장의 걸작을 확인하세요!`);
  }, [round, isOnline]);

  // Firebase Room Observer (Online only)
  useEffect(() => {
    if (!isOnline || !settings.roomId) return;

    const roomRef = doc(db, 'rooms', settings.roomId);
    const unsubscribe = onSnapshot(roomRef, (snapshot) => {
      if (!snapshot.exists()) return;

      const data = snapshot.data();
      setPlayers(data.players || []);
      setRound(data.currentRound || 1);
      setCurrentArtworkIndex(data.currentArtworkIndex || 0);
      setRoundArtworks(data.roundArtworks || []);
      setSubmittedBids(data.submittedBids || {});
      setTiedPlayerIds(data.tiedPlayerIds || []);
      setPreviousHighestBid(data.previousHighestBid || 0);
      setAuctionStatus(data.status || 'ROUND_START');
      setCurrentBid(data.currentBid || 0);
      setHighestBidderId(data.highestBidderId || null);
      setHighestBidderName(data.highestBidderName || null);
      setPassedPlayerIds(data.passedPlayerIds || []);
      setBidHistory(data.bidHistory || []);
      setTimerEnd(data.timerEnd || null);
      setAuctioneerDialog(data.auctioneerDialog || '');

      // Check if game is completely finished
      if (data.status === 'FINISHED') {
        unsubscribe();
        onGameFinished(data.players || []);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `rooms/${settings.roomId}`);
    });

    return () => unsubscribe();
  }, [isOnline, settings.roomId]);

  // Online Bidding Real-Time Timer Resolution (Host only)
  useEffect(() => {
    if (!isOnline || !timerEnd || !settings.isHost) {
      setCountdown(null);
      return;
    }

    const interval = setInterval(() => {
      const now = Date.now();
      const left = Math.max(0, Math.ceil((timerEnd - now) / 1000));
      setCountdown(left);

      // If time runs out, force auto resolution of pending bids
      if (left <= 0) {
        clearInterval(interval);
        resolveOnlineBids();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isOnline, timerEnd, settings.isHost]);

  // Current active artwork being auctioned
  const currentArtwork = roundArtworks[currentArtworkIndex] || artworks[0];

  // Helper: Get active participants who are NOT bankrupt
  const getActiveBidders = () => {
    return players.filter(p => !p.isBankrupt && p.tokens > 0);
  };

  // Helper: Start the auction of the current artwork
  const handleStartBidding = async () => {
    if (isOnline) {
      if (!settings.isHost || !settings.roomId) return;
      const roomRef = doc(db, 'rooms', settings.roomId);
      const duration = 15; // Initial 15 seconds to bid
      
      try {
        await updateDoc(roomRef, {
          status: 'BIDDING',
          currentBid: 0,
          highestBidderId: null,
          highestBidderName: null,
          bidHistory: [],
          passedPlayerIds: [],
          timerEnd: Date.now() + duration * 1000,
          auctioneerDialog: `[${currentArtwork.title}]의 실시간 공개경쟁 경매가 시작되었습니다! 감정가는 ${currentArtwork.estimatedValue} 토큰입니다. 원하는 만큼 호가를 불러 입찰해 보세요. (제한시간 15초)`
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `rooms/${settings.roomId}`);
      }
    } else {
      setPassedPlayerIds([]);
      setBidHistory([]);
      setCurrentBid(0);
      setHighestBidderId(null);
      setHighestBidderName(null);
      setAuctionStatus('BIDDING');

      if (settings.isVSMode) {
        setCountdown(12); // Initial 12 seconds
        setAuctioneerDialog(`[${currentArtwork.title}]의 실시간 공개경쟁 경매가 개시되었습니다! 감정가는 ${currentArtwork.estimatedValue} 토큰입니다. "+1 토큰 추가 입찰" 버튼을 눌러 인공지능 친구들과 실시간으로 경쟁해 보세요! (제한시간 12초)`);
        
        const human = players.find(p => !p.isAI && !p.isBankrupt);
        if (human) {
          setOfflineTurnPlayerId(human.id);
        }
      } else {
        // Pass and play mode: turn-based open bidding round!
        const active = getActiveBidders();
        if (active.length > 0) {
          setOfflineTurnPlayerId(active[0].id);
          setAuctioneerDialog(`[${currentArtwork.title}]의 공개경쟁 경매가 시작되었습니다! [${active[0].name}]님부터 차례대로 "추가 입찰(+1)"을 하거나 "기권(패스)"을 선택하세요.`);
        }
      }
    }
  };

  // --- Offline Bidding Real-Time Timer (VS_AI mode) ---
  useEffect(() => {
    if (isOnline || !settings.isVSMode || auctionStatus !== 'BIDDING') {
      return;
    }

    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev === null) return 12;
        if (prev <= 1) {
          clearInterval(timer);
          resolveOfflineOpenBids();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [auctionStatus, currentBid, highestBidderId, players, isOnline, settings.isVSMode]);

  // --- AI Bidding Engine (VS_AI mode) ---
  useEffect(() => {
    if (isOnline || !settings.isVSMode || auctionStatus !== 'BIDDING') return;

    const aiInterval = setInterval(() => {
      if (countdown !== null && countdown <= 0) return;

      // Filter eligible AIs who can bid currentBid + 1, are not bankrupt, and are NOT already the highest bidder
      const activeAIs = players.filter(p => p.isAI && !p.isBankrupt && p.tokens > currentBid && p.id !== highestBidderId);
      if (activeAIs.length === 0) return;

      // Pick a random AI to think
      const ai = activeAIs[Math.floor(Math.random() * activeAIs.length)];
      
      const estValue = currentArtwork.estimatedValue;
      let maxWillingness = estValue;
      switch (ai.aiPersonality) {
        case 'AGGRESSIVE':
          maxWillingness = estValue * 1.45;
          break;
        case 'CAUTIOUS':
          maxWillingness = estValue * 0.85;
          break;
        case 'ART_LOVER':
          const isFav = ['인상주의', '후기 인상주의', '야수주의', '초현실주의', '추상주의', '팝 아트', '대지 미술', '비디오 아트'].indexOf(currentArtwork.category) % 2 === 0;
          maxWillingness = isFav ? estValue * 1.35 : estValue * 0.9;
          break;
        case 'GREEDY':
          maxWillingness = estValue * 1.15;
          break;
      }
      maxWillingness = Math.min(maxWillingness, ai.tokens);

      const nextBid = currentBid + 1;

      if (nextBid <= maxWillingness) {
        let bidChance = 0.5;
        if (ai.aiPersonality === 'AGGRESSIVE') bidChance = 0.75;
        if (ai.aiPersonality === 'CAUTIOUS') bidChance = 0.35;
        if (ai.aiPersonality === 'ART_LOVER') bidChance = 0.6;
        if (ai.aiPersonality === 'GREEDY') {
          // Sneaky greedy bid when timer is low
          bidChance = (countdown !== null && countdown <= 5) ? 0.85 : 0.25;
        }

        if (Math.random() < bidChance) {
          setCurrentBid(nextBid);
          setHighestBidderId(ai.id);
          setHighestBidderName(ai.name);
          setCountdown(8); // reset countdown to 8 seconds

          const newBidRecord: BidHistory = {
            playerId: ai.id,
            playerName: ai.name,
            amount: nextBid,
            timestamp: Date.now()
          };
          setBidHistory(prev => [newBidRecord, ...prev]);

          let quote = '';
          if (ai.aiPersonality === 'AGGRESSIVE') {
            quote = `🦁 ${ai.name}: "망설이지 않겠어요! 제가 ${nextBid} 토큰을 부릅니다!"`;
          } else if (ai.aiPersonality === 'CAUTIOUS') {
            quote = `🦉 ${ai.name}: "이 가격까진 아직 괜찮습니다. ${nextBid} 토큰."`;
          } else if (ai.aiPersonality === 'ART_LOVER') {
            quote = `🦄 ${ai.name}: "정말 좋아하는 화풍이군요! 놓칠 수 없어 ${nextBid} 토큰!"`;
          } else {
            quote = `🦊 ${ai.name}: "제가 가로채 볼까요? ${nextBid} 토큰."`;
          }
          setAuctioneerDialog(quote);
        }
      }
    }, 2000); // AI bids every 2 seconds

    return () => clearInterval(aiInterval);
  }, [auctionStatus, currentBid, highestBidderId, countdown, players, currentArtwork, isOnline, settings.isVSMode]);

  // Handle VS AI player bid action
  const handleVSPlayerBid = () => {
    const human = players.find(p => !p.isAI && !p.isBankrupt);
    if (!human) return;
    const nextBid = currentBid + 1;
    if (human.tokens < nextBid) {
      alert("토큰이 부족하여 입찰할 수 없습니다!");
      return;
    }
    
    setCurrentBid(nextBid);
    setHighestBidderId(human.id);
    setHighestBidderName(human.name);
    setCountdown(8); // Reset timer to 8 seconds
    
    const newBidRecord: BidHistory = {
      playerId: human.id,
      playerName: human.name,
      amount: nextBid,
      timestamp: Date.now()
    };
    setBidHistory(prev => [newBidRecord, ...prev]);
    setAuctioneerDialog(`🎒 ${human.name} 컬렉터님이 ${nextBid} 토큰으로 호가를 불렀습니다! 더 높은 금액을 부르실 분 계십니까?`);
  };

  // Resolve VS AI bidding when timer runs out
  const resolveOfflineOpenBids = () => {
    if (highestBidderId) {
      const winner = players.find(p => p.id === highestBidderId);
      if (!winner) return;

      const updatedPlayers = players.map(p => {
        if (p.id === highestBidderId) {
          const remTokens = p.tokens - currentBid;
          return {
            ...p,
            tokens: remTokens,
            isBankrupt: remTokens <= 0,
            collectedArtworks: [...p.collectedArtworks, { artwork: currentArtwork, boughtPrice: currentBid }]
          };
        }
        return p;
      });

      setPlayers(updatedPlayers);
      setAuctionStatus('SOLD');
      setAuctioneerDialog(`탕! 탕! 탕! 최종 낙찰! 🎉 명작 [${currentArtwork.title}]은 ${currentBid} 토큰에 ${winner.name}님에게 낙찰되었습니다! 축하합니다!`);
    } else {
      setAuctionStatus('UNSOLD');
      setAuctioneerDialog(`유찰 완료! 아무도 입찰하지 않아, 명화 [${currentArtwork.title}]은 미술관 수장고로 반납되었습니다.`);
    }
  };

  // Pass & Play (Offline Multi-Player) Turn Action
  const handlePassAndPlayBid = (isPass: boolean) => {
    const eligibleBidders = players.filter(p => !p.isBankrupt && p.tokens > 0);
    
    let newPassed = [...passedPlayerIds];
    let newHighestBidderId = highestBidderId;
    let newHighestBidderName = highestBidderName;
    let newBidVal = currentBid;

    if (isPass) {
      newPassed.push(offlineTurnPlayerId);
      setPassedPlayerIds(newPassed);
    } else {
      const nextBidAmt = currentBid + 1;
      const bidder = players.find(p => p.id === offlineTurnPlayerId);
      if (!bidder || bidder.tokens < nextBidAmt) {
        alert("토큰이 부족하여 입찰할 수 없습니다!");
        return;
      }
      newBidVal = nextBidAmt;
      newHighestBidderId = bidder.id;
      newHighestBidderName = bidder.name;

      setCurrentBid(newBidVal);
      setHighestBidderId(newHighestBidderId);
      setHighestBidderName(newHighestBidderName);

      const newBidRecord: BidHistory = {
        playerId: bidder.id,
        playerName: bidder.name,
        amount: newBidVal,
        timestamp: Date.now()
      };
      setBidHistory(prev => [newBidRecord, ...prev]);
    }

    const remainingBidders = eligibleBidders.filter(p => !newPassed.includes(p.id));

    // Case 1: Everyone has passed
    if (remainingBidders.length === 0) {
      if (newHighestBidderId) {
        resolvePassAndPlayWinner(newHighestBidderId, newBidVal);
      } else {
        setAuctionStatus('UNSOLD');
        setAuctioneerDialog(`유찰 완료! 아무도 입찰하지 않아, 명화 [${currentArtwork.title}]은 미술관 수장고로 반납되었습니다.`);
      }
      return;
    }

    // Case 2: Only one bidder left who hasn't passed, and they are already the highest bidder!
    if (remainingBidders.length === 1 && newHighestBidderId === remainingBidders[0].id) {
      resolvePassAndPlayWinner(newHighestBidderId, newBidVal);
      return;
    }

    // Move to next player in pass & play rotation
    const currentIdx = eligibleBidders.findIndex(p => p.id === offlineTurnPlayerId);
    let nextIdx = (currentIdx + 1) % eligibleBidders.length;
    
    let foundNext = false;
    for (let i = 0; i < eligibleBidders.length; i++) {
      const p = eligibleBidders[nextIdx];
      if (!newPassed.includes(p.id)) {
        setOfflineTurnPlayerId(p.id);
        foundNext = true;
        break;
      }
      nextIdx = (nextIdx + 1) % eligibleBidders.length;
    }

    if (!foundNext) {
      if (newHighestBidderId) {
        resolvePassAndPlayWinner(newHighestBidderId, newBidVal);
      } else {
        setAuctionStatus('UNSOLD');
        setAuctioneerDialog(`유찰 완료! 아무도 입찰하지 않아, 명화 [${currentArtwork.title}]은 미술관 수장고로 반납되었습니다.`);
      }
    } else {
      const nextPlayer = players.find(p => p.id === eligibleBidders[nextIdx].id);
      setAuctioneerDialog(`[${nextPlayer?.name}]님의 입찰 차례입니다. 현재 최고가: ${newBidVal} 토큰 (입찰자: ${newHighestBidderName || '없음'})`);
    }
  };

  const resolvePassAndPlayWinner = (winnerId: string, winPrice: number) => {
    const winner = players.find(p => p.id === winnerId);
    if (!winner) return;

    const updatedPlayers = players.map(p => {
      if (p.id === winnerId) {
        const remTokens = p.tokens - winPrice;
        return {
          ...p,
          tokens: remTokens,
          isBankrupt: remTokens <= 0,
          collectedArtworks: [...p.collectedArtworks, { artwork: currentArtwork, boughtPrice: winPrice }]
        };
      }
      return p;
    });

    setPlayers(updatedPlayers);
    setAuctionStatus('SOLD');
    setAuctioneerDialog(`탕! 탕! 탕! 최종 낙찰! 🎉 [${currentArtwork.title}]은 ${winPrice} 토큰에 ${winner.name}님에게 기쁘게 낙찰되었습니다!`);
  };

  // Submit online open bid to Firebase Firestore (Transaction-safe)
  const handleOnlineOpenBid = async (raiseAmount: number) => {
    if (!settings.roomId || !settings.localPlayerId) return;
    setIsProcessing(true);
    const roomRef = doc(db, 'rooms', settings.roomId);
    try {
      await runTransaction(db, async (transaction) => {
        const roomDoc = await transaction.get(roomRef);
        if (!roomDoc.exists()) return;
        const data = roomDoc.data();
        const currentBidVal = data.currentBid || 0;
        const nextBid = currentBidVal + raiseAmount;
        
        const localPlayer = data.players.find((p: any) => p.id === settings.localPlayerId);
        if (!localPlayer) throw new Error("플레이어를 찾을 수 없습니다.");
        if (localPlayer.isBankrupt || localPlayer.tokens < nextBid) {
          throw new Error("토큰이 부족합니다.");
        }

        const newBidRecord = {
          playerId: localPlayer.id,
          playerName: localPlayer.name,
          amount: nextBid,
          timestamp: Date.now()
        };
        const updatedHistory = [newBidRecord, ...(data.bidHistory || [])].slice(0, 10);

        transaction.update(roomRef, {
          currentBid: nextBid,
          highestBidderId: localPlayer.id,
          highestBidderName: localPlayer.name,
          bidHistory: updatedHistory,
          timerEnd: Date.now() + 8000, // extend countdown by 8 seconds from now
          auctioneerDialog: `앗! ${localPlayer.name} 컬렉터가 ${nextBid} 토큰을 불렀습니다! 더 높이 부르실 분 없으십니까?`
        });
      });
    } catch (err: any) {
      console.error(err);
      alert(err.message || '입찰에 실패했습니다.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Resolve online bids when timer ends (Host Only)
  const resolveOnlineBids = async () => {
    if (!settings.roomId || !settings.isHost) return;

    const roomRef = doc(db, 'rooms', settings.roomId);

    try {
      await runTransaction(db, async (transaction) => {
        const roomDoc = await transaction.get(roomRef);
        if (!roomDoc.exists()) return;

        const data = roomDoc.data();
        const winnerId = data.highestBidderId;
        const winnerName = data.highestBidderName;
        const winPrice = data.currentBid || 0;

        if (winnerId) {
          // Deduct from winner
          const updatedPlayers = data.players.map((p: any) => {
            if (p.id === winnerId) {
              const rem = p.tokens - winPrice;
              return {
                ...p,
                tokens: rem,
                isBankrupt: rem <= 0,
                collectedArtworks: [...p.collectedArtworks, { artwork: currentArtwork, boughtPrice: winPrice }]
              };
            }
            return p;
          });

          transaction.update(roomRef, {
            players: updatedPlayers,
            status: 'SOLD',
            timerEnd: null,
            auctioneerDialog: `탕! 탕! 탕! 최종 낙찰 완료! 🎉 [${currentArtwork.title}]은 ${winPrice} 토큰에 ${winnerName}님에게 낙찰 완료되었습니다!`
          });
        } else {
          // Unsold
          transaction.update(roomRef, {
            status: 'UNSOLD',
            timerEnd: null,
            auctioneerDialog: `아무도 입찰하지 않아 명화 [${currentArtwork.title}]은 유찰 처리되어 미술관 수장고로 환수되었습니다.`
          });
        }
      });
    } catch (err) {
      console.error('Bids resolution error:', err);
    }
  };

  // Next artwork inside the same round, or move to round end transition screen
  const handleNextArtwork = async () => {
    const isRoundDone = currentArtworkIndex >= 3;

    if (isOnline) {
      if (!settings.isHost || !settings.roomId) return;
      const roomRef = doc(db, 'rooms', settings.roomId);

      try {
        if (!isRoundDone) {
          // Go to next artwork in the round
          await updateDoc(roomRef, {
            status: 'INTRO',
            currentArtworkIndex: currentArtworkIndex + 1,
            submittedBids: {},
            tiedPlayerIds: [],
            previousHighestBid: 0,
            currentBid: 0,
            highestBidderId: null,
            timerEnd: null,
            auctioneerDialog: `자, 제 ${currentArtworkIndex + 2}번째 명작 경매를 소개합니다! 다음 작품은 ${roundArtworks[currentArtworkIndex + 1]?.artist}의 [${roundArtworks[currentArtworkIndex + 1]?.title}]입니다.`
          });
        } else {
          // Round completely done. Go to round end intermediate screen
          if (round < settings.totalRounds) {
            await updateDoc(roomRef, {
              status: 'ROUND_END',
              auctioneerDialog: `짝짝짝! 제 ${round}라운드가 성공적으로 끝났습니다. 이제 다음 라운드를 시작할 수 있습니다.`
            });
          } else {
            // End the game completely!
            await updateDoc(roomRef, {
              status: 'FINISHED',
              auctioneerDialog: '축하합니다! 대망의 미술품 경매가 모두 끝났습니다! 영광의 최종 낙찰 결과를 정산합니다.'
            });
          }
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `rooms/${settings.roomId}`);
      }
    } else {
      if (!isRoundDone) {
        setCurrentArtworkIndex(prev => prev + 1);
        setSubmittedBids({});
        setTiedPlayerIds([]);
        setPreviousHighestBid(0);
        setAuctionStatus('INTRO');
        setAuctioneerDialog(`자, 제 ${currentArtworkIndex + 2}번째 명작 경매를 소개합니다! 다음 작품은 ${roundArtworks[currentArtworkIndex + 1]?.artist}의 [${roundArtworks[currentArtworkIndex + 1]?.title}]입니다.`);
      } else {
        if (round < settings.totalRounds) {
          setAuctionStatus('ROUND_END');
          setAuctioneerDialog(`제 ${round}라운드가 끝났습니다. 다음 라운드 전에 결과와 토큰 현황을 점검해 보세요!`);
        } else {
          // Game finish offline
          onGameFinished(players);
        }
      }
    }
  };

  // Start the next round (Offline and Online)
  const handleNextRoundStart = async () => {
    if (isOnline) {
      if (!settings.isHost || !settings.roomId) return;
      const roomRef = doc(db, 'rooms', settings.roomId);

      try {
        await runTransaction(db, async (transaction) => {
          const roomDoc = await transaction.get(roomRef);
          if (!roomDoc.exists()) return;

          const data = roomDoc.data();
          const nextRound = (data.currentRound || 1) + 1;
          const startIndex = (nextRound - 1) * 4;
          const nextDrawn = artworks.slice(startIndex, startIndex + 4);

          // Pay +5 tokens + Interest to online players
          const updated = data.players.map((p: any) => {
            if (p.isBankrupt) return p;

            let interest = 0;
            if (p.tokens >= 50) interest = 5;
            else if (p.tokens >= 40) interest = 4;
            else if (p.tokens >= 30) interest = 3;
            else if (p.tokens >= 20) interest = 2;
            else if (p.tokens >= 10) interest = 1;

            const rem = p.tokens + 5 + interest;
            return {
              ...p,
              tokens: rem,
              isBankrupt: rem <= 0
            };
          });

          transaction.update(roomRef, {
            status: 'ROUND_START',
            currentRound: nextRound,
            currentArtworkIndex: 0,
            roundArtworks: nextDrawn,
            players: updated,
            submittedBids: {},
            tiedPlayerIds: [],
            previousHighestBid: 0,
            currentBid: 0,
            highestBidderId: null,
            timerEnd: null,
            auctioneerDialog: `제 ${nextRound}라운드가 선포되었습니다! 5개 기본 토큰 및 이자 보너스가 지급되었습니다. 새로운 걸작 4장을 확인해 보세요!`
          });
        });
      } catch (err) {
        console.error('Next round trigger failure:', err);
      }
    } else {
      setRound(prev => prev + 1);
    }
  };

  // Teacher Loan Booster (Offline and Online)
  const handleTeacherLoanBoost = async (targetPlayerId: string) => {
    if (isOnline) {
      if (!settings.roomId) return;
      const roomRef = doc(db, 'rooms', settings.roomId);
      try {
        await runTransaction(db, async (transaction) => {
          const roomDoc = await transaction.get(roomRef);
          if (!roomDoc.exists()) return;

          const data = roomDoc.data();
          const updated = data.players.map((p: any) => {
            if (p.id === targetPlayerId) {
              return {
                ...p,
                tokens: 5, // Bankrupts get a modest boost in small token economy
                isBankrupt: false,
                isTeacherLoanReceived: true
              };
            }
            return p;
          });

          const name = data.players.find((p: any) => p.id === targetPlayerId)?.name || '학생';

          transaction.update(roomRef, {
            players: updated,
            auctioneerDialog: `👨‍🏫 [선생님 우정 긴급 대출] 파산했던 ${name}님에게 교정 보너스 5개 토큰을 특별 충전해 드렸습니다! 다시 힘차게 입찰해 봐요!`
          });
        });
      } catch (err) {
        console.error(err);
      }
    } else {
      setPlayers(prev => prev.map(p => {
        if (p.id === targetPlayerId) {
          return {
            ...p,
            tokens: 5,
            isBankrupt: false,
            isTeacherLoanReceived: true
          };
        }
        return p;
      }));
      const name = players.find(p => p.id === targetPlayerId)?.name || '학생';
      setAuctioneerDialog(`👨‍🏫 [선생님 우정 긴급 대출] 파산했던 ${name}님에게 교정 보너스 5개 토큰을 특별 지급했습니다! 힘내서 다시 참여해 보세요!`);
    }
  };

  // Turn properties
  const currentActivePlayer = players.find(p => p.id === (isOnline ? settings.localPlayerId : offlineTurnPlayerId));
  const isSpectatingTieBreak = tiedPlayerIds.length > 0 && currentActivePlayer && !tiedPlayerIds.includes(currentActivePlayer.id);

  // Status badges or helpers
  const isMyBidSubmitted = currentActivePlayer && submittedBids[currentActivePlayer.id] !== undefined;

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-6" id="auction-room">
      {/* Top Info Banner */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6 bg-white border-4 border-[#2D3436] text-[#2D3436] rounded-3xl px-5 py-3.5 shadow-[4px_4px_0px_0px_rgba(45,52,54,1)]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#FFD93D] rounded-xl flex items-center justify-center text-xl border-2 border-[#2D3436] shadow-sm shrink-0">
            🏛️
          </div>
          <div>
            <h2 className="text-base font-black flex flex-wrap items-center gap-2">
              <span className="bg-[#FF6B6B] text-white px-2.5 py-0.5 rounded-full font-black text-[11px] border border-[#2D3436] uppercase">
                ROUND {round}/{settings.totalRounds}
              </span>
              {isOnline && (
                <span className="bg-[#4ECDC4] text-white px-2.5 py-0.5 rounded-full font-black text-[10px] border border-[#2D3436] flex items-center gap-1">
                  <Wifi size={10} className="animate-pulse" /> 온라인 방 ({settings.roomId})
                </span>
              )}
              {auctionStatus !== 'ROUND_START' && auctionStatus !== 'ROUND_END' && (
                <>
                  <span className="text-gray-300">|</span>
                  <span className="bg-[#4ECDC4] text-white px-2 py-0.5 rounded-lg text-[10px] font-black border border-[#2D3436]">
                    카드 {currentArtworkIndex + 1}/4
                  </span>
                  <span className="truncate max-w-[200px] text-stone-800 font-bold">{currentArtwork.title}</span>
                </>
              )}
            </h2>
            <p className="text-[11px] font-bold text-gray-500 mt-0.5">
              {auctionStatus !== 'ROUND_START' && auctionStatus !== 'ROUND_END' 
                ? `${currentArtwork.artist} (${currentArtwork.year})` 
                : '라운드 단계'}
            </p>
          </div>
        </div>

        {auctionStatus !== 'ROUND_START' && auctionStatus !== 'ROUND_END' && (
          <button
            onClick={() => setShowDetailModal(true)}
            className="flex items-center gap-1.5 text-xs font-black text-white bg-[#4ECDC4] hover:bg-[#3dbdb5] border-2 border-[#2D3436] px-4 py-2 rounded-xl shadow-[2px_2px_0px_0px_rgba(45,52,54,1)] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer shrink-0"
            id="btn-view-art-detail"
          >
            <HelpCircle size={14} /> 명화 학습/가치 정보
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Spotlight Frame (7/12) */}
        <div className="lg:col-span-7 flex flex-col items-center">
          {/* Main Display Area */}
          <div className="relative w-full aspect-[4/3] max-h-[380px] bg-[#F7F7F7] border-4 border-[#2D3436] rounded-[2.5rem] overflow-hidden shadow-[8px_8px_0px_0px_rgba(45,52,54,1)] flex flex-col items-center justify-center p-6 select-none">
            <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#FFD93D]/10 to-transparent pointer-events-none" />

            {/* State: ROUND_START (Show the 4 drawn artworks) */}
            {(auctionStatus === 'ROUND_START' || auctionStatus === 'ROUND_END') ? (
              <div className="w-full h-full flex flex-col justify-between items-center py-2 text-center">
                <div className="space-y-1">
                  <span className="text-2xl">📢</span>
                  <h3 className="text-base font-black text-[#2D3436]">
                    제 {round}라운드 출품작 안내 (총 4장)
                  </h3>
                  <p className="text-[11px] font-bold text-gray-500">
                    이번 라운드에 순서대로 등장할 걸작 미술 카드들입니다. 예산 계획을 세워보세요!
                  </p>
                </div>

                <div className="grid grid-cols-4 gap-3 w-full max-w-lg mt-3">
                  {roundArtworks.map((art, idx) => (
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      key={art.id}
                      className={`relative aspect-[3/4] p-1.5 bg-white border-2 rounded-xl flex flex-col items-center justify-center shadow-md ${
                        idx === currentArtworkIndex && auctionStatus === 'ROUND_START'
                          ? 'border-4 border-[#FF6B6B] bg-[#FFF5F5] ring-2 ring-[#FF6B6B]/20'
                          : 'border-[#2D3436]'
                      }`}
                    >
                      <div className="absolute top-1 left-1.5 bg-[#2D3436] text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center">
                        {idx + 1}
                      </div>
                      <img
                        src={art.image}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="h-14 w-auto object-contain rounded-sm max-w-full"
                      />
                      <p className="text-[9px] font-black text-[#2D3436] truncate w-full text-center mt-1">
                        {art.title.split(' ')[0]}
                      </p>
                      <p className="text-[8px] font-mono text-[#FF6B6B] font-black">
                        {art.estimatedValue}토큰
                      </p>
                    </motion.div>
                  ))}
                </div>

                <div className="text-[10px] font-bold text-gray-400 mt-2">
                  * 4장의 경매품이 다 팔리거나 유찰되면 라운드가 종료됩니다.
                </div>
              </div>
            ) : (
              /* Show current artwork easel spotlight */
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring' }}
                className="relative p-4 bg-white border-8 border-[#5D4037] rounded-md shadow-2xl max-h-[85%] max-w-[85%] flex flex-col items-center justify-center rotate-1"
              >
                <img
                  src={currentArtwork.image}
                  alt={currentArtwork.title}
                  referrerPolicy="no-referrer"
                  className="max-h-[180px] md:max-h-[200px] w-auto object-contain rounded-sm"
                />
                <div className="mt-2 text-center select-text">
                  <h2 className="text-xs font-black text-[#2D3436] italic leading-tight">{currentArtwork.title}</h2>
                  <p className="text-[10px] text-gray-500 font-bold">{currentArtwork.artist} | {currentArtwork.category}</p>
                </div>
              </motion.div>
            )}

            {/* Countdown timer for Online Bidding */}
            <AnimatePresence>
              {countdown !== null && countdown > 0 && (
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1.2, opacity: 1 }}
                  exit={{ scale: 1.5, opacity: 0 }}
                  className="absolute bottom-6 right-6 w-16 h-16 rounded-full bg-[#FF6B6B] border-4 border-[#2D3436] text-white flex items-center justify-center font-black font-mono text-2xl shadow-xl z-20"
                >
                  {countdown}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Result Stamps overlay */}
            <AnimatePresence>
              {auctionStatus === 'SOLD' && (
                <motion.div
                  initial={{ scale: 2, rotate: -45, opacity: 0 }}
                  animate={{ scale: 1, rotate: -15, opacity: 1 }}
                  transition={{ type: 'spring', damping: 10 }}
                  className="absolute inset-0 m-auto w-56 h-20 border-8 border-[#FF6B6B] rounded-2xl flex items-center justify-center font-black text-3xl text-[#FF6B6B] tracking-widest bg-white/95 backdrop-blur-[1px] shadow-2xl select-none z-20"
                >
                  낙찰 완료 🎉
                </motion.div>
              )}
              {auctionStatus === 'UNSOLD' && (
                <motion.div
                  initial={{ scale: 2, rotate: -45, opacity: 0 }}
                  animate={{ scale: 1, rotate: -15, opacity: 1 }}
                  transition={{ type: 'spring', damping: 10 }}
                  className="absolute inset-0 m-auto w-56 h-20 border-8 border-gray-400 rounded-2xl flex items-center justify-center font-black text-3xl text-gray-500 tracking-widest bg-white/90 backdrop-blur-[1px] shadow-2xl select-none z-20"
                >
                  유 찰 😥
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Interactive Auctioneer Dialogue Box */}
          <div className="w-full bg-white border-4 border-[#2D3436] rounded-[2rem] p-4 mt-5 flex items-start gap-4 shadow-[4px_4px_0px_0px_rgba(45,52,54,1)] relative">
            <div className="text-3xl p-2.5 bg-[#FFE66D] border-4 border-[#2D3436] rounded-2xl flex-shrink-0 select-none shadow-md">
              👨‍⚖️
            </div>
            <div className="flex-1">
              <span className="text-[10px] font-black text-white bg-[#FF6B6B] border-2 border-[#2D3436] px-2.5 py-0.5 rounded-full shadow-[1px_1px_0px_0px_rgba(45,52,54,1)]">
                수석 경매사
              </span>
              <p className="text-gray-800 text-xs md:text-sm font-bold mt-2 leading-relaxed">
                {auctioneerDialog}
              </p>
            </div>
          </div>
        </div>

        {/* Right Info Board & Action Controller (5/12) */}
        <div className="lg:col-span-5 space-y-5">
          {/* Secret Bidding status scoreboard */}
          <div className="bg-white border-4 border-[#2D3436] rounded-[2rem] p-5 shadow-[6px_6px_0px_0px_rgba(45,52,54,1)]">
            <h3 className="text-xs font-black text-[#2D3436] uppercase tracking-widest mb-3 flex items-center justify-between">
              <span className="flex items-center gap-1">🗳️ 실시간 동시 입찰 전광판</span>
              {tiedPlayerIds.length > 0 && (
                <span className="bg-[#FF6B6B] text-white text-[9px] px-2 py-0.5 rounded-full">재경매 진행 중!</span>
              )}
            </h3>

            {/* Show status of who has submitted */}
            <div className="space-y-2 bg-[#FFFBEB] p-3 rounded-2xl border-2 border-[#2D3436]">
              {auctionStatus === 'BIDDING' || auctionStatus === 'TIE_BREAK_COLLECTING' ? (
                <div className="space-y-1.5">
                  <p className="text-[10px] font-black text-gray-500 mb-1">참여자 비밀 제출 현황</p>
                  {players.map(p => {
                    const isTiedMode = tiedPlayerIds.length > 0;
                    const isParticipating = isTiedMode ? tiedPlayerIds.includes(p.id) : (!p.isBankrupt && p.tokens > 0);
                    const isSubmitted = submittedBids[p.id] !== undefined;

                    if (!isParticipating) {
                      return (
                        <div key={p.id} className="flex items-center justify-between text-xs font-bold opacity-40">
                          <span className="text-gray-400">💤 {p.name} (대기)</span>
                          <span className="text-[10px] bg-stone-100 px-1.5 py-0.5 rounded border border-stone-200">관전 중</span>
                        </div>
                      );
                    }

                    return (
                      <div key={p.id} className="flex items-center justify-between text-xs font-bold">
                        <span className="text-[#2D3436] flex items-center gap-1">
                          <span>{p.avatar}</span> {p.name}
                        </span>
                        {isSubmitted ? (
                          <span className="text-emerald-600 bg-emerald-50 border border-emerald-300 px-1.5 py-0.5 rounded text-[10px] flex items-center gap-0.5 animate-pulse">
                            <CheckCircle size={10} /> 제출 완료
                          </span>
                        ) : (
                          <span className="text-amber-600 bg-amber-50 border border-amber-300 px-1.5 py-0.5 rounded text-[10px] flex items-center gap-0.5">
                            <Clock size={10} /> 고민 중...
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                /* Reveal Bids screen */
                <div className="space-y-1.5">
                  <p className="text-[10px] font-black text-gray-500 mb-1">개봉된 플레이어들의 비밀 제시안</p>
                  {players.filter(p => !p.isBankrupt).map(p => {
                    const bVal = submittedBids[p.id];
                    const wasTiedMode = tiedPlayerIds.length > 0;
                    const wasParticipated = wasTiedMode ? tiedPlayerIds.includes(p.id) : true;
                    
                    return (
                      <div key={p.id} className="flex items-center justify-between text-xs font-bold py-0.5 border-b border-dashed border-[#2D3436]/10 last:border-0">
                        <span className="text-stone-700 flex items-center gap-1">
                          <span>{p.avatar}</span> {p.name}
                        </span>
                        {!wasParticipated ? (
                          <span className="text-stone-400 text-[10px] italic">재경매 관전</span>
                        ) : bVal !== undefined ? (
                          <span className="font-mono text-xs font-black text-[#FF6B6B] bg-white border border-[#2D3436] px-2 py-0.5 rounded-lg">
                            {bVal === 0 ? '패스 🏳️' : `${bVal} 토큰`}
                          </span>
                        ) : (
                          <span className="text-gray-400 text-[10px] italic">제출 없음 (0)</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Display previous tie-break reference */}
            {tiedPlayerIds.length > 0 && previousHighestBid > 0 && (
              <div className="mt-3.5 p-2 bg-red-50 border border-red-300 rounded-xl text-center text-[10px] font-black text-[#FF6B6B]">
                🚨 직전 동점 입찰가: {previousHighestBid} 토큰 | 다음 최소 입찰금: {previousHighestBid + 1} 토큰
              </div>
            )}
          </div>

          {/* Interactive Player Bidding Controller Box */}
          <div className="bg-[#4ECDC4] border-4 border-[#2D3436] text-white rounded-[2rem] p-5 md:p-6 shadow-[8px_8px_0px_0px_rgba(45,52,54,1)] relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-3xl pointer-events-none" />

            {/* Stage 1: ROUND_START (Transition screen showing drawings) */}
            {auctionStatus === 'ROUND_START' && (
              <div className="text-center py-4 space-y-4">
                <p className="text-xs text-white font-black">
                  제 {round}라운드의 {currentArtworkIndex + 1}번째 작품 경매를 전개할 준비가 되었나요?
                </p>
                {isOnline ? (
                  settings.isHost ? (
                    <button
                      onClick={handleStartBidding}
                      className="w-full bg-[#FFD93D] hover:bg-[#FFE66D] text-[#2D3436] border-4 border-[#2D3436] font-black py-3 px-4 rounded-2xl shadow-[4px_4px_0px_0px_rgba(45,52,54,1)] active:translate-y-1 active:shadow-none transition-all cursor-pointer text-sm"
                    >
                      첫 번째 작품 경매 시작! 🔨
                    </button>
                  ) : (
                    <div className="text-center py-2 text-white font-black text-xs">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                      선생님(방장)이 첫 번째 걸작 경매를 개시할 때까지 잠시 대기해 주세요...
                    </div>
                  )
                ) : (
                  <button
                    onClick={handleStartBidding}
                    className="w-full bg-[#FFD93D] hover:bg-[#FFE66D] text-[#2D3436] border-4 border-[#2D3436] font-black py-3 px-4 rounded-2xl shadow-[4px_4px_0px_0px_rgba(45,52,54,1)] active:translate-y-1 active:shadow-none transition-all cursor-pointer text-sm"
                    id="btn-trigger-bidding-start"
                  >
                    첫 번째 작품 경매 개시하기 🔨
                  </button>
                )}
              </div>
            )}

            {/* Stage 2: INTRO (Ready to bid) */}
            {auctionStatus === 'INTRO' && (
              <div className="text-center py-4 space-y-4">
                <p className="text-xs text-white font-black">
                  [ {currentArtwork.title} ] 경매를 개시할 준비가 되었습니다.
                </p>
                {isOnline ? (
                  settings.isHost ? (
                    <button
                      onClick={handleStartBidding}
                      className="w-full bg-[#FFD93D] hover:bg-[#FFE66D] text-[#2D3436] border-4 border-[#2D3436] font-black py-3 px-4 rounded-2xl shadow-[4px_4px_0px_0px_rgba(45,52,54,1)] active:translate-y-1 active:shadow-none transition-all cursor-pointer text-sm"
                    >
                      비밀 동시 입찰판 열기! 🔨
                    </button>
                  ) : (
                    <div className="text-center py-2 text-white font-black text-xs">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                      선생님(방장)이 비밀 동시 입찰판을 생성할 때까지 대기해 주세요...
                    </div>
                  )
                ) : (
                  <button
                    onClick={handleStartBidding}
                    className="w-full bg-[#FFD93D] hover:bg-[#FFE66D] text-[#2D3436] border-4 border-[#2D3436] font-black py-3 px-4 rounded-2xl shadow-[4px_4px_0px_0px_rgba(45,52,54,1)] active:translate-y-1 active:shadow-none transition-all cursor-pointer text-sm"
                    id="btn-trigger-bidding-start"
                  >
                    비밀 동시 입찰 시작하기 🔨
                  </button>
                )}
              </div>
            )}

            {/* Stage 3: BIDDING or TIE_BREAK_COLLECTING */}
            {(auctionStatus === 'BIDDING' || auctionStatus === 'TIE_BREAK_COLLECTING') && (
              <div>
                {currentActivePlayer ? (
                  <div className="space-y-4">
                    {/* Token display */}
                    <div className="flex items-center justify-between bg-[#2D3436]/40 px-3 py-2 rounded-xl border-2 border-[#2D3436]">
                      <span className="text-xs text-white font-black flex items-center gap-1">
                        👛 내 보유 토큰 한도
                      </span>
                      <span className="font-black font-mono text-[#FFD93D] text-sm">
                        {currentActivePlayer.tokens}개
                      </span>
                    </div>

                    {isSpectatingTieBreak ? (
                      /* Spectating mode if applicable */
                      <div className="p-4 bg-white/10 rounded-2xl text-center text-xs font-black text-white space-y-2">
                        <Lock size={20} className="mx-auto text-[#FFD93D]" />
                        <p>[관전 모드]</p>
                        <p className="text-[10px] text-white/80 leading-normal">
                          이번 경매 참가 조건에서 제외되어 대기 중입니다. 다른 컬렉터들의 실시간 호가를 지켜보세요!
                        </p>
                      </div>
                    ) : currentActivePlayer.isBankrupt || currentActivePlayer.tokens <= 0 ? (
                      /* Bankrupt boost chance */
                      <div className="p-3 bg-red-950/20 border-2 border-[#2D3436] rounded-2xl text-center space-y-3">
                        <ShieldAlert size={28} className="mx-auto text-white animate-bounce" />
                        <p className="text-xs text-white font-black leading-relaxed">
                          앗! {currentActivePlayer.name}님은 자금이 바닥나서 <strong>파산 상태</strong>입니다.
                        </p>

                        {!currentActivePlayer.isTeacherLoanReceived ? (
                          <button
                            onClick={() => handleTeacherLoanBoost(currentActivePlayer.id)}
                            className="bg-[#FF6B6B] hover:bg-red-500 text-white border-2 border-[#2D3436] font-black text-xs py-2 px-3 rounded-xl shadow-[2px_2px_0px_0px_rgba(45,52,54,1)] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
                          >
                            👨‍🏫 담임선생님 특별 보너스 찬스! (+5 토큰)
                          </button>
                        ) : (
                          <p className="text-[10px] text-white/80 font-bold">이미 선생님 구조 찬스를 받으셨습니다.</p>
                        )}
                      </div>
                    ) : (
                      /* Active Bidding Area */
                      <div className="space-y-4">
                        {/* Live Price Board */}
                        <div className="bg-[#2D3436] p-4 rounded-2xl border-2 border-[#2D3436] text-center space-y-2 relative overflow-hidden">
                          <div className="absolute top-1 right-2 flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                            <span className="text-[8px] font-mono font-black text-red-400">LIVE BOARD</span>
                          </div>
                          
                          <p className="text-[10px] text-gray-400 font-black tracking-widest uppercase">현재 최고 입찰 호가</p>
                          <div className="text-3xl font-black font-mono text-[#FFD93D] animate-bounce">
                            {currentBid} <span className="text-sm">토큰</span>
                          </div>

                          <div className="text-[11px] font-bold text-white/95 flex items-center justify-center gap-1.5 bg-white/5 py-1 rounded-lg">
                            <span>👑 최고가 응찰자:</span>
                            {highestBidderId ? (
                              <span className="text-[#4ECDC4] font-black underline decoration-[#FFE66D] underline-offset-2 shrink-0">
                                {highestBidderName || players.find(p => p.id === highestBidderId)?.name}
                              </span>
                            ) : (
                              <span className="text-gray-400 italic">아직 없음 🏳️</span>
                            )}
                          </div>
                        </div>

                        {/* Bidding Actions by Game Mode */}
                        {settings.gameMode === 'VS_AI' ? (
                          <div className="space-y-2">
                            {highestBidderId === currentActivePlayer.id ? (
                              <div className="bg-emerald-500/20 border border-emerald-500 p-2.5 rounded-xl text-center text-[11px] font-black text-emerald-300">
                                🎉 현재 회원님이 1순위 낙찰 예정자입니다!
                              </div>
                            ) : null}

                            <button
                              onClick={handleVSPlayerBid}
                              disabled={currentActivePlayer.tokens < currentBid + 1}
                              className="w-full bg-[#FFD93D] hover:bg-[#FFE66D] text-[#2D3436] disabled:bg-stone-600 disabled:text-stone-400 disabled:cursor-not-allowed border-4 border-[#2D3436] font-black py-3 rounded-2xl text-xs md:text-sm shadow-[4px_4px_0px_0px_rgba(45,52,54,1)] active:translate-y-1 active:shadow-none transition-all cursor-pointer flex items-center justify-center gap-1.5"
                            >
                              🚀 +1 토큰 추가 입찰하기 (총 {currentBid + 1} 토큰 제시)
                            </button>
                            <p className="text-[9px] text-white/70 text-center">
                              * AI 컬렉터들이 입찰할 때마다 남은 시간이 8초로 갱신됩니다! 신속하게 클릭해 보세요!
                            </p>
                          </div>
                        ) : settings.gameMode === 'PASS_AND_PLAY' ? (
                          <div className="space-y-3.5 bg-white/5 p-3 rounded-2xl border-2 border-dashed border-white/20">
                            <p className="text-center text-xs font-black text-white">
                              🚨 현재 입찰 차례: <span className="text-[#FFD93D]">[{currentActivePlayer.name}]님</span>
                            </p>
                            
                            {passedPlayerIds.includes(currentActivePlayer.id) ? (
                              <div className="p-3 bg-red-500/20 rounded-xl text-center text-[10px] font-black text-red-200">
                                🏳️ 기권 처리된 상태이므로 입찰 차례가 자동으로 건너뛰어집니다.
                              </div>
                            ) : (
                              <div className="grid grid-cols-2 gap-2.5">
                                <button
                                  onClick={() => handlePassAndPlayBid(false)}
                                  disabled={currentActivePlayer.tokens < currentBid + 1}
                                  className="bg-[#FFD93D] hover:bg-[#FFE66D] text-[#2D3436] border-2 border-[#2D3436] font-black rounded-xl py-2.5 text-xs shadow-[2px_2px_0px_0px_rgba(45,52,54,1)] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
                                >
                                  👍 +1 추가 입찰
                                </button>
                                <button
                                  onClick={() => handlePassAndPlayBid(true)}
                                  className="bg-[#FF6B6B] hover:bg-red-500 text-white border-2 border-[#2D3436] font-black rounded-xl py-2.5 text-xs shadow-[2px_2px_0px_0px_rgba(45,52,54,1)] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
                                >
                                  🏳️ 이번 경매 기권
                                </button>
                              </div>
                            )}
                          </div>
                        ) : (
                          /* Online Multi-player live bid action */
                          <div className="space-y-2">
                            {highestBidderId === settings.localPlayerId ? (
                              <div className="bg-emerald-500/20 border border-emerald-500 p-2 rounded-xl text-center text-[11px] font-black text-emerald-300">
                                ✨ 현재 내가 최고 낙찰 후보자 1위입니다!
                              </div>
                            ) : null}

                            <div className="grid grid-cols-3 gap-2">
                              <button
                                onClick={() => handleOnlineOpenBid(1)}
                                disabled={isProcessing || currentActivePlayer.tokens < currentBid + 1}
                                className="bg-[#FFD93D] hover:bg-[#FFE66D] text-[#2D3436] disabled:bg-stone-600 disabled:text-stone-400 font-black rounded-xl py-2.5 text-[11px] border-2 border-[#2D3436] shadow-sm transition-all shrink-0 cursor-pointer"
                              >
                                +1 입찰
                              </button>
                              <button
                                onClick={() => handleOnlineOpenBid(2)}
                                disabled={isProcessing || currentActivePlayer.tokens < currentBid + 2}
                                className="bg-[#FFA62B] hover:bg-[#ffb54d] text-white disabled:bg-stone-600 disabled:text-stone-400 font-black rounded-xl py-2.5 text-[11px] border-2 border-[#2D3436] shadow-sm transition-all shrink-0 cursor-pointer"
                              >
                                +2 입찰
                              </button>
                              <button
                                onClick={() => handleOnlineOpenBid(5)}
                                disabled={isProcessing || currentActivePlayer.tokens < currentBid + 5}
                                className="bg-[#FF6B6B] hover:bg-red-500 text-white disabled:bg-stone-600 disabled:text-stone-400 font-black rounded-xl py-2.5 text-[11px] border-2 border-[#2D3436] shadow-sm transition-all shrink-0 cursor-pointer"
                              >
                                +5 폭풍입찰
                              </button>
                            </div>
                            <p className="text-[8px] text-white/60 text-center">
                              * 응찰이 발생할 때마다 타이머는 8초로 연장됩니다!
                            </p>
                          </div>
                        )}

                        {/* Recent Bidding History feed */}
                        {bidHistory.length > 0 && (
                          <div className="bg-black/20 p-2.5 rounded-xl border border-white/10 space-y-1 max-h-[100px] overflow-y-auto font-mono text-[9px] text-white/90">
                            <p className="font-sans font-black text-gray-300 border-b border-white/10 pb-1 mb-1">실시간 응찰 내역 피드</p>
                            {bidHistory.slice(0, 3).map((hist, index) => (
                              <div key={index} className="flex justify-between items-center opacity-85 py-0.5">
                                <span>💬 {hist.playerName}</span>
                                <span className="font-black text-[#FFD93D]">{hist.amount} 토큰 입찰</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-6 text-white font-black text-xs">
                    경매 데이터 로딩 중...
                  </div>
                )}

                {/* Host resolve control in online bidding */}
                {isOnlineHost && (
                  <div className="mt-4 pt-4 border-t border-white/20">
                    <button
                      onClick={resolveOnlineBids}
                      className="w-full bg-[#FF6B6B] hover:bg-red-500 border-2 border-white py-2 rounded-xl text-xs font-black text-white shadow-md transition-all cursor-pointer"
                    >
                      ⏱️ 입찰 시간 종료 및 수동 낙찰 완료 쾅쾅쾅! 🔨
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Stage 4: SOLD / UNSOLD (Outcome state) */}
            {(auctionStatus === 'SOLD' || auctionStatus === 'UNSOLD') && (
              <div className="text-center py-4 space-y-4">
                <div className="flex items-center justify-center gap-1.5 text-[#FFD93D] font-black text-xs">
                  <Sparkles size={12} /> 이번 작품 경매 종합 결과
                </div>

                {isOnline ? (
                  settings.isHost ? (
                    <button
                      onClick={handleNextArtwork}
                      className="w-full bg-[#FFD93D] hover:bg-[#FFE66D] text-[#2D3436] border-4 border-[#2D3436] font-black py-3 px-6 rounded-2xl shadow-[4px_4px_0px_0px_rgba(45,52,54,1)] active:translate-y-1 active:shadow-none transition-all cursor-pointer text-sm flex items-center justify-center gap-1.5"
                    >
                      {currentArtworkIndex < 3 ? '다음 명작 경매품으로!' : '라운드 전체 결과 종합!'}
                      <ArrowRight size={14} />
                    </button>
                  ) : (
                    <div className="p-3 bg-white/20 border-2 border-[#2D3436] rounded-xl text-center">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                      <p className="text-xs text-white font-black">
                        선생님(방장)이 다음 경매 진행 단계를 선언하기를 기다리는 중...
                      </p>
                    </div>
                  )
                ) : (
                  <button
                    onClick={handleNextArtwork}
                    className="w-full bg-[#FFD93D] hover:bg-[#FFE66D] text-[#2D3436] border-4 border-[#2D3436] font-black py-3 px-6 rounded-2xl shadow-[4px_4px_0px_0px_rgba(45,52,54,1)] active:translate-y-1 active:shadow-none transition-all cursor-pointer text-sm flex items-center justify-center gap-1.5"
                    id="btn-next-round"
                  >
                    {currentArtworkIndex < 3 ? '다음 작품 경매로 넘어가기' : '라운드 종료 및 결과 점검'}
                    <ArrowRight size={14} />
                  </button>
                )}
              </div>
            )}

            {/* Stage 5: ROUND_END (Bridge screen between rounds) */}
            {auctionStatus === 'ROUND_END' && (
              <div className="text-center py-4 space-y-4">
                <p className="text-xs text-white font-black">
                  제 {round}라운드가 모두 완료되었습니다!
                </p>
                {isOnline ? (
                  settings.isHost ? (
                    <button
                      onClick={handleNextRoundStart}
                      className="w-full bg-[#FFD93D] hover:bg-[#FFE66D] text-[#2D3436] border-4 border-[#2D3436] font-black py-3.5 px-6 rounded-2xl shadow-[4px_4px_0px_0px_rgba(45,52,54,1)] active:translate-y-1 active:shadow-none transition-all cursor-pointer text-sm"
                    >
                      다음 제 {round + 1}라운드 시작하기! 🚀
                    </button>
                  ) : (
                    <div className="p-3 bg-white/20 border-2 border-[#2D3436] rounded-xl text-center">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                      <p className="text-xs text-white font-black">
                        선생님이 다음 라운드(+5토큰/이자 지급)를 선포할 때까지 대기하세요...
                      </p>
                    </div>
                  )
                ) : (
                  <button
                    onClick={handleNextRoundStart}
                    className="w-full bg-[#FFD93D] hover:bg-[#FFE66D] text-[#2D3436] border-4 border-[#2D3436] font-black py-3.5 px-6 rounded-2xl shadow-[4px_4px_0px_0px_rgba(45,52,54,1)] active:translate-y-1 active:shadow-none transition-all cursor-pointer text-sm"
                    id="btn-next-round"
                  >
                    다음 제 {round + 1}라운드 시작하기 (토큰/이자 수령) 🚀
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Panel: Participants Collection & Board states */}
      <div className="bg-white border-4 border-[#2D3436] rounded-[2.5rem] p-5 md:p-6 shadow-[8px_8px_0px_0px_rgba(45,52,54,1)] mt-6">
        <h3 className="text-base font-black text-[#2D3436] mb-4 flex items-center gap-2 pb-3 border-b-2 border-gray-100">
          <span className="p-1 bg-[#4ECDC4] rounded-lg text-white border-2 border-[#2D3436]"><Award size={18} /></span> 모둠 경매 동료들의 미술관 현황
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {players.map((p) => {
            const isHighest = p.id === highestBidderId;
            const isTied = tiedPlayerIds.includes(p.id);
            const isCurrentOfflineTurn = !isOnline && !settings.isVSMode && p.id === offlineTurnPlayerId && (auctionStatus === 'BIDDING' || auctionStatus === 'TIE_BREAK_COLLECTING');
            const isSelf = isOnline && p.id === settings.localPlayerId;

            return (
              <div
                key={p.id}
                className={`p-3.5 rounded-2xl border-2 transition-all flex flex-col justify-between ${
                  isCurrentOfflineTurn
                    ? 'border-4 border-[#2D3436] bg-[#FFE66D] shadow-[4px_4px_0px_0px_rgba(45,52,54,1)]'
                    : isHighest
                    ? 'border-4 border-[#2D3436] bg-[#4ECDC4] text-white shadow-[4px_4px_0px_0px_rgba(45,52,54,1)]'
                    : isTied && (auctionStatus === 'TIE_BREAK_COLLECTING' || auctionStatus === 'TIE_BREAK_REVEAL')
                    ? 'border-4 border-[#FF6B6B] bg-red-50/70 shadow-[4px_4px_0px_0px_rgba(255,107,107,0.2)]'
                    : p.isBankrupt
                    ? 'border-2 border-dashed border-stone-200 bg-red-50/40 opacity-60'
                    : 'border-2 border-[#2D3436] bg-[#FFFBEB]/40'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-2xl">{p.avatar}</span>
                      <div className="min-w-0">
                        <p className={`text-xs font-black truncate leading-tight ${isHighest ? 'text-white' : 'text-stone-800'}`}>
                          {p.name} {isSelf && '(나)'}
                        </p>
                        <p className={`text-[9px] font-bold mt-0.5 leading-none ${isHighest ? 'text-white/80' : 'text-stone-400'}`}>
                          {p.isAI ? '인공지능' : '학생'}
                        </p>
                      </div>
                    </div>

                    <span className={`text-[9px] font-black border px-1.5 py-0.5 rounded ${
                      p.isBankrupt
                        ? 'bg-red-100 text-red-600 border-red-300'
                        : isHighest && auctionStatus === 'SOLD'
                        ? 'bg-[#FFD93D] text-[#2D3436] border-[#2D3436]'
                        : isTied
                        ? 'bg-[#FF6B6B] text-white border-[#2D3436]'
                        : 'bg-white text-stone-600 border-stone-300'
                    }`}>
                      {p.isBankrupt ? '파산' : isHighest && auctionStatus === 'SOLD' ? '낙찰 1위' : isTied ? '동점' : '대기'}
                    </span>
                  </div>

                  <div className={`mt-3 flex justify-between items-center text-xs border-t border-[#2D3436]/10 pt-2 font-mono font-bold ${isHighest ? 'text-white' : 'text-[#2D3436]'}`}>
                    <span>자금 토큰</span>
                    <span>{p.tokens}개</span>
                  </div>
                </div>

                {/* Collected collection list */}
                <div className="mt-3 pt-2 border-t border-[#2D3436]/10">
                  <p className={`text-[9px] font-black ${isHighest ? 'text-white/90' : 'text-gray-500'}`}>
                    소장 작품 ({p.collectedArtworks?.length || 0})
                  </p>
                  {p.collectedArtworks && p.collectedArtworks.length > 0 ? (
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {p.collectedArtworks.map((col, idx) => (
                        <div
                          key={idx}
                          title={`${col.artwork.title} (가치: ${col.artwork.estimatedValue} 토큰 | 낙찰가: ${col.boughtPrice} 토큰)`}
                          className="w-6 h-6 rounded overflow-hidden border border-[#2D3436] bg-stone-100 flex items-center justify-center cursor-help shrink-0 shadow-sm"
                        >
                          <img
                            src={col.artwork.image}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className={`text-[9px] font-bold mt-1 italic ${isHighest ? 'text-white/60' : 'text-gray-400'}`}>
                      수집된 명화 없음
                    </p>
                  )}
                </div>

                {/* Host special helper for bankrupt students */}
                {isOnline && settings.isHost && p.isBankrupt && !p.isTeacherLoanReceived && (
                  <button
                    onClick={() => handleTeacherLoanBoost(p.id)}
                    className="mt-2 text-[9px] font-black bg-[#FFD93D] text-[#2D3436] border border-[#2D3436] rounded py-1 px-1.5 hover:bg-amber-400 transition-colors"
                  >
                    선생님 긴급 구조 찬스 🎁
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Artworks Detail Modal */}
      <ArtworkDetailModal
        artwork={currentArtwork}
        isOpen={showDetailModal}
        onClose={() => setShowDetailModal(false)}
      />

      {/* Pass & Play (Offline Multi-Player) Privacy transition overlay */}
      <AnimatePresence>
        {!isOnline && !settings.isVSMode && showPrivacyScreen && currentActivePlayer && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[#2D3436]/95 backdrop-blur-md z-40 flex items-center justify-center p-4"
          >
            <div className="text-center space-y-6 max-w-sm bg-white p-8 rounded-[2.5rem] border-4 border-[#2D3436] shadow-[8px_8px_0px_0px_rgba(45,52,54,1)]">
              <span className="text-6xl select-none">{currentActivePlayer.avatar}</span>
              <div className="space-y-1.5">
                <p className="text-xs text-gray-500 font-black tracking-widest uppercase">비밀 입찰 전개 수칙</p>
                <h3 className="text-2xl font-black text-[#FF6B6B]">
                  [{currentActivePlayer.name}] 님의 차례입니다!
                </h3>
                <p className="text-gray-600 text-xs leading-normal font-bold">
                  다른 동료들에게 자신의 토큰 보유량이나 비밀 제시 예산이 누출되지 않도록 기기를 똑바로 돌려 안은 상태에서 비밀 입찰을 진행해 주세요!
                </p>
              </div>

              <button
                onClick={() => setShowPrivacyScreen(false)}
                className="w-full bg-[#FFD93D] hover:bg-[#FFE66D] text-[#2D3436] border-4 border-[#2D3436] font-black py-3 px-6 rounded-2xl shadow-[4px_4px_0px_0px_rgba(45,52,54,1)] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer text-sm"
                id="btn-start-privacy-turn"
              >
                네, 나 혼자 볼 수 있습니다! 🔒
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
