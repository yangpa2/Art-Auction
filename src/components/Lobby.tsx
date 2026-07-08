import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Play, User, Users, Bot, Settings, Info, Trophy, Sparkles, Plus, Trash2, Wifi, Copy, Check, Clock } from 'lucide-react';
import { GameSettings, AIOpponent, Player, Artwork } from '../types';
import { AI_OPPONENTS_DATA, ARTWORKS_DATA } from '../data/artworks';
import { doc, setDoc, getDoc, updateDoc, onSnapshot } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';

interface LobbyProps {
  onStartGame: (
    settings: GameSettings,
    humanNames: string[],
    activeAIs: AIOpponent[],
    onlineArtworks?: Artwork[],
    onlinePlayers?: Player[]
  ) => void;
  onViewEncyclopedia: () => void;
}

const AVATAR_EMOJIS = ['🎒', '🎨', '✏️', '📐', '🧪', '🔭', '🚀', '🔮', '🧸', '🐥', '🐱', '🐼', '🦊', '🦁', '🦉', '🦄'];
const PLAYER_COLORS = [
  'from-amber-500 to-yellow-500',
  'from-blue-500 to-indigo-500',
  'from-emerald-500 to-teal-500',
  'from-pink-500 to-purple-500',
  'from-red-500 to-rose-500',
  'from-cyan-500 to-sky-500'
];

export default function Lobby({ onStartGame, onViewEncyclopedia }: LobbyProps) {
  const [gameMode, setGameMode] = useState<'VS_AI' | 'PASS_AND_PLAY' | 'REALTIME_FIREBASE'>('VS_AI');
  const [startingTokens, setStartingTokens] = useState<number>(10);
  const [totalRounds, setTotalRounds] = useState<number>(8);
  const [roundDuration, setRoundDuration] = useState<number>(90); // Default to generous 90 seconds
  const [isCustomTokens, setIsCustomTokens] = useState<boolean>(false);
  const [customTokensValue, setCustomTokensValue] = useState<number>(15);

  // Single Player (VS AI) state
  const [singlePlayerName, setSinglePlayerName] = useState<string>('어린이 컬렉터');
  const [selectedAIIds, setSelectedAIIds] = useState<string[]>(
    AI_OPPONENTS_DATA.map(ai => ai.id) // Default: compete with all AIs
  );

  // Multi Player (Pass & Play) state
  const [multiPlayerNames, setMultiPlayerNames] = useState<string[]>([
    '김미소', '이준우', '박서하'
  ]);
  const [newPlayerName, setNewPlayerName] = useState<string>('');

  // Firebase Real-time Multiplayer state
  const [onlineMode, setOnlineMode] = useState<'JOIN' | 'CREATE'>('CREATE');
  const [onlineRoomId, setOnlineRoomId] = useState<string>('');
  const [onlinePlayerName, setOnlinePlayerName] = useState<string>('초등 컬렉터');
  const [selectedAvatar, setSelectedAvatar] = useState<string>('🎒');
  
  const [waitingRoom, setWaitingRoom] = useState<any | null>(null);
  const [localPlayerId, setLocalPlayerId] = useState<string>(() => 'player_' + Math.random().toString(36).substr(2, 9));
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  // Helpers
  const generateRoomCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 5; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  };

  const handleToggleAI = (aiId: string) => {
    if (selectedAIIds.includes(aiId)) {
      if (selectedAIIds.length > 1) {
        setSelectedAIIds(selectedAIIds.filter(id => id !== aiId));
      }
    } else {
      setSelectedAIIds([...selectedAIIds, aiId]);
    }
  };

  const handleAddMultiPlayer = () => {
    const trimmed = newPlayerName.trim();
    if (trimmed && multiPlayerNames.length < 6) {
      if (!multiPlayerNames.includes(trimmed)) {
        setMultiPlayerNames([...multiPlayerNames, trimmed]);
        setNewPlayerName('');
      }
    }
  };

  const handleRemoveMultiPlayer = (index: number) => {
    if (multiPlayerNames.length > 2) {
      setMultiPlayerNames(multiPlayerNames.filter((_, i) => i !== index));
    }
  };

  const subscribeToRoom = (code: string) => {
    const roomRef = doc(db, 'rooms', code);
    const unsubscribe = onSnapshot(roomRef, (snapshot) => {
      if (!snapshot.exists()) {
        alert('방이 존재하지 않거나 종료되었습니다.');
        setWaitingRoom(null);
        unsubscribe();
        return;
      }

      const data = snapshot.data();
      setWaitingRoom(data);

      // Transition when room is started
      if (data.status !== 'WAITING') {
        unsubscribe();
        
        const finalTokens = isCustomTokens ? customTokensValue : startingTokens;
        const syncedSettings: GameSettings = {
          startingTokens: data.settings.startingTokens,
          totalRounds: data.settings.totalRounds,
          isVSMode: false,
          gameMode: 'REALTIME_FIREBASE',
          roomId: data.id,
          isHost: data.hostId === localPlayerId,
          localPlayerId: localPlayerId,
          roundDuration: data.settings.roundDuration || 90
        };

        onStartGame(syncedSettings, [], [], data.artworks || [], data.players || []);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `rooms/${code}`);
    });
  };

  const handleCreateOnlineRoom = async () => {
    if (isProcessing) return;
    setIsProcessing(true);
    const finalTokens = isCustomTokens ? customTokensValue : startingTokens;
    const code = generateRoomCode();
    try {
      const roomRef = doc(db, 'rooms', code);
      
      const hostPlayer: Player = {
        id: localPlayerId,
        name: onlinePlayerName.trim() || '방장 선생님',
        tokens: finalTokens,
        isAI: false,
        color: 'from-amber-500 to-yellow-500',
        avatar: selectedAvatar,
        isBankrupt: false,
        collectedArtworks: []
      };

      const initialRoomState = {
        id: code,
        status: 'WAITING',
        hostId: localPlayerId,
        createdAt: new Date().toISOString(),
        settings: {
          startingTokens: finalTokens,
          totalRounds,
          roundDuration,
          isVSMode: false,
          gameMode: 'REALTIME_FIREBASE'
        },
        currentRound: 1,
        players: [hostPlayer],
        artworks: [],
        currentBid: 0,
        highestBidderId: null,
        highestBidderName: null,
        bidHistory: [],
        passedPlayerIds: [],
        timerEnd: null,
        auctioneerDialog: '실시간 온라인 미술 경매에 오신 것을 환영합니다! 곧 경매가 시작됩니다.'
      };

      await setDoc(roomRef, initialRoomState);
      subscribeToRoom(code);
    } catch (err) {
      console.error(err);
      handleFirestoreError(err, OperationType.CREATE, `rooms/${code}`);
      alert('실시간 경매 방 생성에 실패했습니다. 네트워크를 확인해 주세요.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleJoinOnlineRoom = async () => {
    if (isProcessing) return;
    const code = onlineRoomId.trim().toUpperCase();
    if (!code) {
      alert('방 코드를 입력해 주세요!');
      return;
    }
    setIsProcessing(true);
    try {
      const roomRef = doc(db, 'rooms', code);
      let roomSnap;
      try {
        roomSnap = await getDoc(roomRef);
      } catch (getErr) {
        handleFirestoreError(getErr, OperationType.GET, `rooms/${code}`);
        throw getErr;
      }
      
      if (!roomSnap.exists()) {
        alert('존재하지 않는 방 코드입니다. 다시 확인해 주세요!');
        setIsProcessing(false);
        return;
      }

      const roomData = roomSnap.data();
      if (roomData.status !== 'WAITING') {
        alert('이미 진행 중이거나 종료된 경매 방입니다.');
        setIsProcessing(false);
        return;
      }

      const existingPlayers = roomData.players || [];
      const nameExists = existingPlayers.some((p: any) => p.name === onlinePlayerName.trim());
      const finalName = nameExists 
        ? `${onlinePlayerName.trim()}_${existingPlayers.length + 1}` 
        : onlinePlayerName.trim() || '참가 어린이';

      const newPlayer: Player = {
        id: localPlayerId,
        name: finalName,
        tokens: roomData.settings.startingTokens,
        isAI: false,
        color: PLAYER_COLORS[existingPlayers.length % PLAYER_COLORS.length],
        avatar: selectedAvatar,
        isBankrupt: false,
        collectedArtworks: []
      };

      try {
        await updateDoc(roomRef, {
          players: [...existingPlayers, newPlayer]
        });
      } catch (updateErr) {
        handleFirestoreError(updateErr, OperationType.UPDATE, `rooms/${code}`);
        throw updateErr;
      }

      subscribeToRoom(code);
    } catch (err) {
      console.error(err);
      alert('경매 방 참여에 실패했습니다. 코드를 다시 확인해 주세요.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleHostStartGame = async () => {
    if (!waitingRoom || isProcessing) return;
    setIsProcessing(true);
    const roomId = waitingRoom.id;
    try {
      const roomRef = doc(db, 'rooms', roomId);
      
      // Shuffle artworks
      const shuffled = [...ARTWORKS_DATA];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      const pickedArtworks = shuffled.slice(0, waitingRoom.settings.totalRounds);
      
      const firstArt = pickedArtworks[0];
      const startingBid = Math.max(10, Math.floor(firstArt.estimatedValue * 0.3));

      await updateDoc(roomRef, {
        artworks: pickedArtworks,
        status: 'INTRO',
        currentRound: 1,
        currentArtwork: firstArt,
        currentBid: startingBid,
        highestBidderId: null,
        highestBidderName: null,
        bidHistory: [],
        passedPlayerIds: [],
        timerEnd: null,
        auctioneerDialog: `자, 지금부터 실시간 경매를 시작하겠습니다! 첫 번째 명작은 ${firstArt.artist}의 [${firstArt.title}]입니다. 감정가는 ${firstArt.estimatedValue} 토큰, 경매는 ${startingBid} 토큰부터 시작하겠습니다!`
      });
    } catch (err) {
      console.error(err);
      handleFirestoreError(err, OperationType.UPDATE, `rooms/${roomId}`);
      alert('온라인 경매를 시작하지 못했습니다.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCopyCode = () => {
    if (waitingRoom) {
      navigator.clipboard.writeText(waitingRoom.id);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const handleStart = () => {
    const finalTokens = isCustomTokens ? customTokensValue : startingTokens;
    const settings: GameSettings = {
      startingTokens: finalTokens,
      totalRounds,
      isVSMode: gameMode === 'VS_AI',
      gameMode
    };

    if (gameMode === 'VS_AI') {
      const activeAIs = AI_OPPONENTS_DATA.filter(ai => selectedAIIds.includes(ai.id));
      onStartGame(settings, [singlePlayerName.trim() || '어린이 컬렉터'], activeAIs);
    } else {
      onStartGame(settings, multiPlayerNames, []);
    }
  };

  // Render Waiting Room Screen if joined online room
  if (waitingRoom) {
    const isHost = waitingRoom.hostId === localPlayerId;
    return (
      <div className="w-full max-w-4xl mx-auto px-4 py-8" id="online-waiting-room">
        <div className="bg-white p-8 rounded-[2.5rem] border-4 border-[#2D3436] shadow-[8px_8px_0px_0px_rgba(45,52,54,1)] space-y-8 text-center relative overflow-hidden">
          {/* Top banner */}
          <div className="absolute top-0 inset-x-0 h-3 bg-[#FF6B6B]" />
          
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#4ECDC4] border-2 border-[#2D3436] rounded-full text-white text-xs font-black shadow-[2px_2px_0px_0px_rgba(45,52,54,1)]">
            <Wifi size={14} className="animate-pulse" />
            실시간 온라인 경매 대기실
          </div>

          <div className="space-y-2">
            <h2 className="text-3xl font-black text-[#2D3436]">실시간 미술 경매 준비 완료!</h2>
            <p className="text-sm font-bold text-gray-500">
              우리 반 친구들에게 아래의 5자리 방 코드를 공유해 주세요. 모두 모이면 경매가 시작됩니다!
            </p>
          </div>

          {/* Room Code Display */}
          <div className="max-w-md mx-auto bg-[#FFFBEB] border-4 border-[#2D3436] rounded-3xl p-6 shadow-[4px_4px_0px_0px_rgba(45,52,54,1)] flex flex-col items-center justify-center gap-4">
            <span className="text-xs font-black text-gray-500 tracking-wider uppercase">방 참가 코드</span>
            <div className="flex items-center gap-4">
              <span className="text-5xl font-black font-mono tracking-widest text-[#FF6B6B] select-all">
                {waitingRoom.id}
              </span>
              <button
                onClick={handleCopyCode}
                className="p-3.5 bg-white border-2 border-[#2D3436] rounded-2xl shadow-[2px_2px_0px_0px_rgba(45,52,54,1)] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer hover:bg-gray-50"
                title="방 코드 복사"
              >
                {isCopied ? <Check size={18} className="text-emerald-500" /> : <Copy size={18} className="text-[#2D3436]" />}
              </button>
            </div>
          </div>

          {/* Settings brief */}
          <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto bg-gray-50 border-2 border-[#2D3436] p-4 rounded-2xl text-xs font-black text-[#2D3436]">
            <div>
              <p className="text-gray-400 text-[10px] mb-0.5">시작 가상 토큰</p>
              <p className="text-sm font-black font-mono text-[#FF6B6B]">{waitingRoom.settings.startingTokens}개</p>
            </div>
            <div className="border-x-2 border-gray-200">
              <p className="text-gray-400 text-[10px] mb-0.5">경매 라운드</p>
              <p className="text-sm font-black font-mono text-[#4ECDC4]">{waitingRoom.settings.totalRounds}회</p>
            </div>
            <div>
              <p className="text-gray-400 text-[10px] mb-0.5">입찰 제한 시간</p>
              <p className="text-sm font-black font-mono text-[#FFD93D]">{waitingRoom.settings.roundDuration}초</p>
            </div>
          </div>

          {/* Joined Players */}
          <div className="space-y-4 pt-4">
            <div className="flex items-center justify-between border-b-2 border-gray-100 pb-2">
              <span className="font-black text-sm text-[#2D3436] flex items-center gap-1.5">
                👥 참여 중인 학생/컬렉터 ({waitingRoom.players?.length || 0}명)
              </span>
              {isHost && (
                <span className="text-[10px] font-black text-white bg-[#FF6B6B] px-2 py-0.5 rounded-md">방장 관리 화면</span>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {waitingRoom.players?.map((p: Player) => {
                const isLocal = p.id === localPlayerId;
                const isRoomHost = p.id === waitingRoom.hostId;
                return (
                  <div
                    key={p.id}
                    className="p-4 bg-white border-2 border-[#2D3436] rounded-2xl shadow-[3px_3px_0px_0px_rgba(45,52,54,1)] flex flex-col items-center gap-2 relative"
                  >
                    <span className="text-3xl select-none">{p.avatar}</span>
                    <span className="font-black text-xs text-[#2D3436] truncate max-w-full">
                      {p.name} {isLocal && '(나)'}
                    </span>
                    {isRoomHost && (
                      <span className="text-[9px] font-black text-[#2D3436] bg-[#FFD93D] border border-[#2D3436] px-1.5 py-0.5 rounded-full absolute -top-2 -right-1 rotate-6">
                        👑 방장
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="pt-6 border-t-2 border-gray-100 max-w-md mx-auto">
            {isHost ? (
              <button
                onClick={handleHostStartGame}
                disabled={isProcessing}
                className="w-full bg-[#FF6B6B] text-white hover:bg-red-500 border-4 border-[#2D3436] py-4 px-6 rounded-2xl font-black flex items-center justify-center gap-2 shadow-[4px_4px_0px_0px_rgba(45,52,54,1)] active:translate-y-1 active:shadow-none transition-all cursor-pointer text-lg disabled:opacity-50"
              >
                <Play size={18} fill="currentColor" />
                온라인 실시간 경매 시작하기! 🔨
              </button>
            ) : (
              <div className="flex flex-col items-center gap-3">
                <div className="w-6 h-6 border-4 border-[#4ECDC4] border-t-transparent rounded-full animate-spin" />
                <p className="text-xs font-black text-gray-500">
                  선생님(방장)이 경매 시작 버튼을 누를 때까지 잠시 대기해 주세요...
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  const finalTokensValue = isCustomTokens ? customTokensValue : startingTokens;

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8">
      {/* Title & Badge */}
      <div className="text-center mb-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#FFD93D] border-2 border-[#2D3436] rounded-full text-[#2D3436] text-xs font-black mb-3 shadow-[2px_2px_0px_0px_rgba(45,52,54,1)]"
        >
          <Sparkles size={12} />
          신나는 5학년 2반 미술 시간 학습용 앱
        </motion.div>
        
        <motion.h1
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="text-4xl md:text-5xl font-black text-[#2D3436] tracking-tight mt-1"
        >
          교실 속 <span className="text-[#FF6B6B]">미술품 경매소</span> 🎨
        </motion.h1>
        
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-gray-700 text-sm md:text-base font-bold mt-3 max-w-xl mx-auto leading-relaxed"
        >
          가상의 토큰 예산 안에서 마음에 드는 명화와 보물을 수집해 보세요.
          한정된 토큰을 똑똑하게 나누어 써서 최고의 미술관을 완성하는 사람이 우승합니다!
        </motion.p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left Columns: Main Settings & Player list */}
        <div className="lg:col-span-2 space-y-6">
          {/* Mode Selector */}
          <div className="bg-white p-2 rounded-3xl border-4 border-[#2D3436] flex flex-col md:flex-row gap-2 shadow-[6px_6px_0px_0px_rgba(45,52,54,1)]">
            <button
              onClick={() => { setGameMode('VS_AI'); }}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-2 rounded-2xl font-black text-xs transition-all ${
                gameMode === 'VS_AI'
                  ? 'bg-[#FFD93D] border-2 border-[#2D3436] text-[#2D3436] shadow-[2px_2px_0px_0px_rgba(45,52,54,1)]'
                  : 'text-gray-600 hover:bg-gray-50 border-2 border-transparent'
              }`}
              id="btn-mode-vs-ai"
            >
              <Bot size={16} />
              AI와 대결 (1인용)
            </button>
            <button
              onClick={() => { setGameMode('PASS_AND_PLAY'); }}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-2 rounded-2xl font-black text-xs transition-all ${
                gameMode === 'PASS_AND_PLAY'
                  ? 'bg-[#FFD93D] border-2 border-[#2D3436] text-[#2D3436] shadow-[2px_2px_0px_0px_rgba(45,52,54,1)]'
                  : 'text-gray-600 hover:bg-gray-50 border-2 border-transparent'
              }`}
              id="btn-mode-multi"
            >
              <Users size={16} />
              화면 교대 대결 (오프라인)
            </button>
            <button
              onClick={() => { setGameMode('REALTIME_FIREBASE'); }}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-2 rounded-2xl font-black text-xs transition-all ${
                gameMode === 'REALTIME_FIREBASE'
                  ? 'bg-[#FFD93D] border-2 border-[#2D3436] text-[#2D3436] shadow-[2px_2px_0px_0px_rgba(45,52,54,1)]'
                  : 'text-gray-600 hover:bg-gray-50 border-2 border-transparent'
              }`}
              id="btn-mode-online"
            >
              <Wifi size={16} className="animate-pulse text-[#FF6B6B]" />
              실시간 온라인 (추천!)
            </button>
          </div>

          {/* Player Configuration / Room Join-Create (Online) */}
          <div className="bg-white p-6 md:p-8 rounded-[2.5rem] border-4 border-[#2D3436] shadow-[8px_8px_0px_0px_rgba(45,52,54,1)] space-y-6">
            {gameMode !== 'REALTIME_FIREBASE' ? (
              <h3 className="text-xl font-black text-[#2D3436] flex items-center gap-2 border-b-2 border-gray-100 pb-3">
                <span className="p-1 bg-[#4ECDC4] border-2 border-[#2D3436] rounded-xl text-white"><User size={18} /></span>
                {gameMode === 'VS_AI' ? '플레이어 정보 설정' : '모둠원 이름 등록'}
              </h3>
            ) : (
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b-2 border-gray-100 pb-3 gap-2">
                <h3 className="text-xl font-black text-[#2D3436] flex items-center gap-2">
                  <span className="p-1 bg-[#4ECDC4] border-2 border-[#2D3436] rounded-xl text-white"><Wifi size={18} /></span>
                  실시간 온라인 멀티플레이 경매
                </h3>
                <div className="flex bg-gray-100 p-1 rounded-xl border-2 border-[#2D3436]">
                  <button
                    onClick={() => setOnlineMode('CREATE')}
                    className={`px-3 py-1.5 text-xs font-black rounded-lg transition-all ${onlineMode === 'CREATE' ? 'bg-[#FFD93D] border border-[#2D3436] text-[#2D3436]' : 'text-gray-600'}`}
                  >
                    방 만들기
                  </button>
                  <button
                    onClick={() => setOnlineMode('JOIN')}
                    className={`px-3 py-1.5 text-xs font-black rounded-lg transition-all ${onlineMode === 'JOIN' ? 'bg-[#FFD93D] border border-[#2D3436] text-[#2D3436]' : 'text-gray-600'}`}
                  >
                    참가하기
                  </button>
                </div>
              </div>
            )}

            {gameMode === 'VS_AI' && (
              /* Single Player Config */
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-black text-[#2D3436] mb-1.5 uppercase tracking-wider">나의 이름</label>
                  <div className="relative">
                    <input
                      type="text"
                      maxLength={10}
                      value={singlePlayerName}
                      onChange={(e) => setSinglePlayerName(e.target.value)}
                      className="w-full bg-white border-2 border-[#2D3436] rounded-xl py-3 pl-11 pr-4 font-black text-[#2D3436] focus:outline-none focus:ring-2 focus:ring-[#FFD93D] transition-all text-sm shadow-inner"
                      id="input-single-player-name"
                    />
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 font-bold">
                      🎒
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black text-[#2D3436] mb-2">경쟁할 인공지능 클래스 메이트 (선택)</label>
                  <p className="text-[11px] font-bold text-gray-500 mb-3 leading-normal">
                    함께 미술품 경매에 참여할 친구들을 터치해 활성화하세요. (최소 1명 이상)
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {AI_OPPONENTS_DATA.map((ai) => {
                      const active = selectedAIIds.includes(ai.id);
                      return (
                        <div
                          key={ai.id}
                          onClick={() => handleToggleAI(ai.id)}
                          className={`p-3.5 rounded-2xl cursor-pointer transition-all flex items-start gap-3 select-none ${
                            active
                              ? 'border-4 border-[#2D3436] bg-[#FFE66D] shadow-[4px_4px_0px_0px_rgba(45,52,54,1)]'
                              : 'border-2 border-dashed border-gray-300 hover:border-[#2D3436] hover:bg-stone-50 bg-stone-50/50'
                          }`}
                        >
                          <div className={`text-2xl w-10 h-10 rounded-xl bg-gradient-to-br ${ai.color} text-white flex items-center justify-center border-2 border-[#2D3436] shadow-md shrink-0`}>
                            {ai.avatar}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <p className="text-sm font-black text-[#2D3436]">{ai.name}</p>
                              <span className={`text-[10px] font-black border px-1.5 py-0.5 rounded-full ${
                                active ? 'bg-[#FF6B6B] text-white border-[#2D3436]' : 'bg-stone-200 text-stone-600 border-stone-300'
                              }`}>
                                {ai.personalityName}
                              </span>
                            </div>
                            <p className="text-[11px] font-bold text-gray-600 mt-1 leading-relaxed line-clamp-2">
                              {ai.description}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {gameMode === 'PASS_AND_PLAY' && (
              /* Multi Player Config */
              <div className="space-y-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={8}
                    placeholder="친구의 이름을 써보세요 (예: 준호)"
                    value={newPlayerName}
                    onChange={(e) => setNewPlayerName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddMultiPlayer()}
                    className="flex-1 bg-white border-2 border-[#2D3436] rounded-xl px-4 py-3 text-sm font-black focus:outline-none focus:ring-2 focus:ring-[#FFD93D] transition-all shadow-inner"
                    id="input-multi-player-name"
                  />
                  <button
                    onClick={handleAddMultiPlayer}
                    disabled={multiPlayerNames.length >= 6}
                    className="px-5 py-3 bg-[#4ECDC4] text-white hover:bg-[#3dbdb5] border-2 border-[#2D3436] font-black rounded-xl text-sm transition-all flex items-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(45,52,54,1)] active:translate-y-0.5 active:shadow-none disabled:opacity-40"
                    id="btn-add-player"
                  >
                    <Plus size={16} /> 추가
                  </button>
                </div>

                <p className="text-[11px] font-bold text-gray-500 leading-normal">
                  * 2명에서 최대 6명까지 같은 화면을 보며 교대로 경매 결정을 내리는 모드입니다. (현재 {multiPlayerNames.length}명)
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                  {multiPlayerNames.map((name, idx) => (
                    <motion.div
                      layout
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      key={name}
                      className="p-3 bg-white rounded-xl border-2 border-[#2D3436] shadow-[3px_3px_0px_0px_rgba(45,52,54,1)] flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-base">🎨</span>
                        <p className="text-sm font-black text-[#2D3436] truncate">{name}</p>
                      </div>
                      {multiPlayerNames.length > 2 && (
                        <button
                          onClick={() => handleRemoveMultiPlayer(idx)}
                          className="text-stone-400 hover:text-red-500 p-1 rounded-lg hover:bg-stone-100 transition-all cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {gameMode === 'REALTIME_FIREBASE' && (
              /* Firebase Online Multiplayer Config */
              <div className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-black text-[#2D3436] mb-1.5 uppercase tracking-wider">나의 닉네임</label>
                    <input
                      type="text"
                      maxLength={10}
                      value={onlinePlayerName}
                      onChange={(e) => setOnlinePlayerName(e.target.value)}
                      className="w-full bg-white border-2 border-[#2D3436] rounded-xl py-3 px-4 font-black text-[#2D3436] focus:outline-none focus:ring-2 focus:ring-[#FFD93D] transition-all text-sm shadow-inner"
                      placeholder="이름이나 닉네임을 적어주세요"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black text-[#2D3436] mb-2 uppercase tracking-wider">내 아바타 고르기</label>
                    <div className="flex flex-wrap gap-2 bg-gray-50 p-3 rounded-2xl border-2 border-dashed border-gray-300">
                      {AVATAR_EMOJIS.map((emoji) => {
                        const isSel = selectedAvatar === emoji;
                        return (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => setSelectedAvatar(emoji)}
                            className={`w-11 h-11 text-2xl flex items-center justify-center rounded-xl border-2 transition-all hover:scale-105 active:scale-95 ${
                              isSel ? 'bg-[#FFD93D] border-[#2D3436] shadow-[2px_2px_0px_0px_rgba(45,52,54,1)]' : 'bg-white border-transparent'
                            }`}
                          >
                            {emoji}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {onlineMode === 'JOIN' ? (
                    <div className="space-y-3 pt-2">
                      <div>
                        <label className="block text-xs font-black text-[#2D3436] mb-1.5 uppercase tracking-wider">5자리 방 참가 코드</label>
                        <input
                          type="text"
                          maxLength={5}
                          value={onlineRoomId}
                          onChange={(e) => setOnlineRoomId(e.target.value.toUpperCase())}
                          className="w-full bg-white border-2 border-[#2D3436] rounded-xl py-3 px-4 font-mono font-black text-center text-2xl uppercase tracking-widest text-[#FF6B6B] focus:outline-none focus:ring-2 focus:ring-[#FFD93D] transition-all shadow-inner"
                          placeholder="ABCDE"
                        />
                      </div>
                      <button
                        onClick={handleJoinOnlineRoom}
                        disabled={isProcessing}
                        className="w-full bg-[#4ECDC4] text-white hover:bg-[#3dbdb5] border-4 border-[#2D3436] py-3.5 px-6 rounded-2xl font-black flex items-center justify-center gap-2 shadow-[4px_4px_0px_0px_rgba(45,52,54,1)] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer text-sm disabled:opacity-50"
                      >
                        <Wifi size={16} /> 경매 참여하기! 🔓
                      </button>
                    </div>
                  ) : (
                    <div className="pt-2">
                      <p className="text-[11px] font-bold text-gray-500 leading-normal mb-4">
                        * "방 만들기"를 하면 5자리의 새로운 코드가 발급됩니다. 다른 친구들이 참여하면 경매를 시작할 수 있습니다.
                      </p>
                      <button
                        onClick={handleCreateOnlineRoom}
                        disabled={isProcessing}
                        className="w-full bg-[#FF6B6B] text-white hover:bg-red-500 border-4 border-[#2D3436] py-3.5 px-6 rounded-2xl font-black flex items-center justify-center gap-2 shadow-[4px_4px_0px_0px_rgba(45,52,54,1)] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer text-sm disabled:opacity-50"
                      >
                        <Plus size={16} /> 새로운 경매 방 개설하기 🏛️
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Settings Panel & Action */}
        <div className="space-y-6">
          {/* Game Settings Card */}
          <div className="bg-[#FFE66D] p-6 md:p-8 rounded-[2.5rem] border-4 border-[#2D3436] shadow-[8px_8px_0px_0px_rgba(45,52,54,1)] space-y-6">
            <h3 className="text-lg font-black text-[#2D3436] flex items-center gap-2 border-b-2 border-[#2D3436]/10 pb-3">
              <span className="p-1 bg-[#FF6B6B] border-2 border-[#2D3436] rounded-xl text-white"><Settings size={18} /></span>
              경매 규칙 설정
            </h3>

            {/* Starting Tokens */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-black text-[#2D3436]">시작 가상 토큰</label>
                <button
                  onClick={() => setIsCustomTokens(!isCustomTokens)}
                  className="text-[10px] font-black underline text-[#FF6B6B] hover:text-red-500 cursor-pointer"
                >
                  {isCustomTokens ? '간편 선택' : '직접 입력'}
                </button>
              </div>
              
              {!isCustomTokens ? (
                <div className="grid grid-cols-4 gap-1.5">
                  {[10, 15, 20, 30].map((tokens) => (
                    <button
                      key={tokens}
                      onClick={() => setStartingTokens(tokens)}
                      className={`py-2.5 px-1 text-xs font-black rounded-xl border-2 transition-all cursor-pointer ${
                        startingTokens === tokens
                          ? 'bg-[#FF6B6B] text-white border-[#2D3436] shadow-[2px_2px_0px_0px_rgba(45,52,54,1)]'
                          : 'bg-white border-[#2D3436] text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      {tokens}개
                    </button>
                  ))}
                </div>
              ) : (
                <div className="relative">
                  <input
                    type="number"
                    min={5}
                    max={100}
                    step={1}
                    value={customTokensValue}
                    onChange={(e) => setCustomTokensValue(Math.max(5, parseInt(e.target.value) || 5))}
                    className="w-full bg-white border-2 border-[#2D3436] rounded-xl py-2 px-3 font-black text-xs text-[#2D3436] focus:outline-none"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 font-black text-xs text-gray-400">토큰</span>
                </div>
              )}
              <p className="text-[10px] font-bold text-[#2D3436]/70 pt-1 leading-normal">
                기본 규칙은 10개입니다. 예산이 한정될수록 눈치 싸움과 예산 분배의 묘미가 살아납니다!
              </p>
            </div>

            {/* Total Rounds */}
            <div className="space-y-2 pt-2">
              <label className="block text-xs font-black text-[#2D3436]">진행할 경매 라운드</label>
              <div className="grid grid-cols-4 gap-2">
                {[4, 6, 8].map((rounds) => (
                  <button
                    key={rounds}
                    onClick={() => setTotalRounds(rounds)}
                    className={`py-2.5 px-1 text-xs font-black rounded-xl border-2 transition-all cursor-pointer ${
                      totalRounds === rounds
                        ? 'bg-[#FF6B6B] text-white border-[#2D3436] shadow-[2px_2px_0px_0px_rgba(45,52,54,1)]'
                        : 'bg-white border-[#2D3436] text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {rounds}회
                  </button>
                ))}
              </div>
              <p className="text-[10px] font-bold text-[#2D3436]/70 pt-1 leading-normal">
                기본 규칙은 총 8라운드입니다. 라운드당 4장씩 총 32장의 걸작 카드가 경매에 붙여집니다.
              </p>
            </div>

            {/* Round Duration */}
            <div className="space-y-2 pt-2">
              <label className="block text-xs font-black text-[#2D3436] flex items-center gap-1">
                <Clock size={12} /> 경매 제한 시간 설정
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[30, 60, 90, 120].map((sec) => (
                  <button
                    key={sec}
                    onClick={() => setRoundDuration(sec)}
                    className={`py-2.5 px-1 text-xs font-black rounded-xl border-2 transition-all cursor-pointer ${
                      roundDuration === sec
                        ? 'bg-[#FF6B6B] text-white border-[#2D3436] shadow-[2px_2px_0px_0px_rgba(45,52,54,1)]'
                        : 'bg-white border-[#2D3436] text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {sec}초
                  </button>
                ))}
              </div>
              <p className="text-[10px] font-bold text-[#2D3436]/70 pt-1 leading-normal">
                제한 시간이 다 가기 전 누군가 새로운 입찰을 하면 타이머가 연장되어 긴박감 넘치는 경쟁이 시작됩니다!
              </p>
            </div>

            {/* Divider */}
            <hr className="border-[#2D3436]/10" />

            {/* Game Launch Button (Offline modes only) */}
            {gameMode !== 'REALTIME_FIREBASE' ? (
              <button
                onClick={handleStart}
                className="w-full bg-[#FF6B6B] text-white hover:bg-red-500 border-4 border-[#2D3436] py-4 px-6 rounded-2xl font-black flex items-center justify-center gap-2 shadow-[4px_4px_0px_0px_rgba(45,52,54,1)] active:translate-y-1 active:shadow-none transition-all cursor-pointer text-lg"
                id="btn-start-game"
              >
                <Play size={18} fill="currentColor" />
                미술품 경매 시작하기! 🔨
              </button>
            ) : (
              <div className="p-3.5 bg-[#FFFBEB] rounded-2xl border-2 border-dashed border-[#2D3436] text-center">
                <p className="text-[11px] font-black text-gray-600">
                  온라인 실시간 모드는 왼쪽 패널에서 <br />
                  <span className="text-[#FF6B6B]">방을 개설</span>하거나 <span className="text-[#4ECDC4]">코드를 입력해 입장</span>하세요!
                </p>
              </div>
            )}
          </div>

          {/* Educational Info Card */}
          <div className="bg-[#4ECDC4] text-white p-6 rounded-[2.5rem] border-4 border-[#2D3436] shadow-[6px_6px_0px_0px_rgba(45,52,54,1)] space-y-3.5">
            <h4 className="font-black text-sm flex items-center gap-1.5 text-white">
              <Info size={16} /> 경매 교실 학습 안내
            </h4>
            <ul className="space-y-2 text-xs font-bold text-white/90 leading-relaxed list-disc list-inside">
              <li>경매를 통해 미술 명작의 가치와 8대 사조의 기법을 즐겁게 배웁니다.</li>
              <li><strong>보유 토큰 10개당 1점</strong>, <strong>획득 작품 1장당 2점</strong>으로 최종 환산됩니다.</li>
              <li>같은 미술 사조의 작품을 세트로 여러 장 수집하면 대형 <strong>세트 보너스 점수</strong>를 받습니다!</li>
              <li>경매 도중 예산 배분을 계획적으로 하여 최대 이자 보너스를 노려보세요!</li>
            </ul>

            <button
              onClick={onViewEncyclopedia}
              className="w-full text-center py-2.5 px-3 bg-white border-2 border-[#2D3436] rounded-xl text-xs font-black text-[#2D3436] hover:bg-gray-50 shadow-[2px_2px_0px_0px_rgba(45,52,54,1)] active:translate-y-0.5 active:shadow-none transition-all mt-2 cursor-pointer"
              id="btn-go-encyclopedia"
            >
              📖 미술 대도감 먼저 구경하기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
