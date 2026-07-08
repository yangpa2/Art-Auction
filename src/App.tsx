import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Landmark, BookOpen, Trophy, Sparkles, LogOut, ChevronLeft } from 'lucide-react';
import { GameSettings, Player, Artwork, AIOpponent } from './types';
import { ARTWORKS_DATA } from './data/artworks';

// Components
import Lobby from './components/Lobby';
import AuctionRoom from './components/AuctionRoom';
import MyGallery from './components/MyGallery';
import ArtEncyclopedia from './components/ArtEncyclopedia';
import Leaderboard from './components/Leaderboard';

type ScreenType = 'LOBBY' | 'AUCTION' | 'GALLERY' | 'ENCYCLOPEDIA' | 'LEADERBOARD';

// Emojis for multi-players
const AVATAR_EMOJIS = ['🎒', '🎨', '✏️', '📐', '🧪', '🔭', '🚀', '🔮', '🧸', '🐥'];
const PLAYER_COLORS = [
  'from-amber-500 to-yellow-500',
  'from-blue-500 to-indigo-500',
  'from-emerald-500 to-teal-500',
  'from-pink-500 to-purple-500',
  'from-red-500 to-rose-500',
  'from-cyan-500 to-sky-500'
];

export default function App() {
  const [screen, setScreen] = useState<ScreenType>('LOBBY');
  const [settings, setSettings] = useState<GameSettings | null>(null);
  const [activeArtworks, setActiveArtworks] = useState<Artwork[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);

  // Fisher-Yates Shuffle Algorithm to pick N random paintings
  const getRandomArtworks = (count: number): Artwork[] => {
    const shuffled = [...ARTWORKS_DATA];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled.slice(0, count);
  };

  const handleStartGame = (
    gameSettings: GameSettings,
    humanNames: string[],
    activeAIs: AIOpponent[],
    onlineArtworks?: Artwork[],
    onlinePlayers?: Player[]
  ) => {
    setSettings(gameSettings);
    
    if (gameSettings.gameMode === 'REALTIME_FIREBASE') {
      setActiveArtworks(onlineArtworks || []);
      setPlayers(onlinePlayers || []);
      setScreen('AUCTION');
      return;
    }
    
    // Choose N artworks randomly
    const artworksForSession = getRandomArtworks(gameSettings.totalRounds * 4);
    setActiveArtworks(artworksForSession);

    // Build player models
    const newPlayers: Player[] = [];

    if (gameSettings.isVSMode) {
      // 1 Human + selected AIs
      newPlayers.push({
        id: 'player_human',
        name: humanNames[0] || '어린이 컬렉터',
        tokens: gameSettings.startingTokens,
        isAI: false,
        color: 'from-amber-500 to-yellow-500',
        avatar: '🎒',
        isBankrupt: false,
        collectedArtworks: []
      });

      activeAIs.forEach((ai, index) => {
        newPlayers.push({
          id: ai.id,
          name: ai.name,
          tokens: gameSettings.startingTokens,
          isAI: true,
          aiPersonality: ai.personality,
          color: ai.color,
          avatar: ai.avatar,
          isBankrupt: false,
          collectedArtworks: []
        });
      });
    } else {
      // Pass & Play Multi-human players
      humanNames.forEach((name, index) => {
        newPlayers.push({
          id: `player_human_${index}`,
          name,
          tokens: gameSettings.startingTokens,
          isAI: false,
          color: PLAYER_COLORS[index % PLAYER_COLORS.length],
          avatar: AVATAR_EMOJIS[index % AVATAR_EMOJIS.length],
          isBankrupt: false,
          collectedArtworks: []
        });
      });
    }

    setPlayers(newPlayers);
    setScreen('AUCTION');
  };

  const handleGameFinished = (finalPlayers: Player[]) => {
    setPlayers(finalPlayers);
    setScreen('LEADERBOARD');
  };

  const handleRestart = () => {
    setScreen('LOBBY');
    setSettings(null);
    setActiveArtworks([]);
    setPlayers([]);
  };

  const handleQuitGameConfirmation = () => {
    if (window.confirm('정말로 경매를 중단하고 대기실로 돌아가시겠습니까? 진행 중인 경매 내역이 모두 사라집니다.')) {
      handleRestart();
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFBEB] text-[#2D3436] flex flex-col font-sans select-none antialiased">
      {/* Top Main Navigation Bar */}
      <header className="sticky top-0 h-20 bg-white border-b-4 border-[#FFD93D] z-30 px-4 md:px-8 shadow-sm flex items-center justify-between">
        <div
          onClick={() => screen === 'LOBBY' ? null : handleQuitGameConfirmation()}
          className="flex items-center gap-3 cursor-pointer group"
          id="btn-header-home"
        >
          <div className="w-12 h-12 bg-[#FF6B6B] rounded-2xl flex items-center justify-center text-white text-2xl shadow-lg group-hover:scale-105 transition-transform shrink-0">
            🎨
          </div>
          <div>
            <h1 className="text-base md:text-xl font-black text-[#2D3436] tracking-tight">
              신나는 5학년 2반 <span className="text-[#FF6B6B]">미술 경매소</span>
            </h1>
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Elementary Art Class Docent App</p>
          </div>
        </div>

        {/* Global actions based on screen */}
        <div className="flex items-center gap-2">
          {screen === 'LOBBY' && (
            <>
              <button
                onClick={() => setScreen('ENCYCLOPEDIA')}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-black text-white bg-[#4ECDC4] hover:bg-[#3dbdb5] border-2 border-[#2D3436] rounded-xl shadow-[2px_2px_0px_0px_rgba(45,52,54,1)] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
                id="header-btn-encyclopedia"
              >
                <BookOpen size={14} />
                미술 대도감
              </button>
            </>
          )}

          {screen === 'AUCTION' && (
            <button
              onClick={handleQuitGameConfirmation}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-black text-white bg-[#FF6B6B] hover:bg-red-500 border-2 border-[#2D3436] rounded-xl shadow-[2px_2px_0px_0px_rgba(45,52,54,1)] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
              id="header-btn-quit"
            >
              <LogOut size={14} />
              경매 나가기
            </button>
          )}

          {screen === 'GALLERY' && (
            <button
              onClick={() => {
                // If players has data, return to Leaderboard, else back to Lobby
                if (settings) {
                  setScreen('LEADERBOARD');
                } else {
                  setScreen('LOBBY');
                }
              }}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-black text-[#2D3436] bg-[#FFD93D] hover:bg-[#FFE66D] border-2 border-[#2D3436] rounded-xl shadow-[2px_2px_0px_0px_rgba(45,52,54,1)] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
              id="header-btn-gallery-back"
            >
              <ChevronLeft size={14} />
              뒤로 가기
            </button>
          )}

          {screen === 'ENCYCLOPEDIA' && (
            <button
              onClick={() => setScreen('LOBBY')}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-black text-[#2D3436] bg-[#FFD93D] hover:bg-[#FFE66D] border-2 border-[#2D3436] rounded-xl shadow-[2px_2px_0px_0px_rgba(45,52,54,1)] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
              id="header-btn-encyclopedia-back"
            >
              <ChevronLeft size={14} />
              뒤로 가기
            </button>
          )}
        </div>
      </header>

      {/* Main Screen Content area */}
      <main className="flex-1 w-full bg-[#FFFBEB]/40 overflow-x-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={screen}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.28, ease: 'easeInOut' }}
            className="w-full"
          >
            {screen === 'LOBBY' && (
              <Lobby
                onStartGame={handleStartGame}
                onViewEncyclopedia={() => setScreen('ENCYCLOPEDIA')}
              />
            )}

            {screen === 'AUCTION' && settings && (
              <AuctionRoom
                settings={settings}
                artworks={activeArtworks}
                initialPlayers={players}
                onGameFinished={handleGameFinished}
              />
            )}

            {screen === 'GALLERY' && (
              <MyGallery
                players={players}
                onBackToLobby={handleRestart}
              />
            )}

            {screen === 'ENCYCLOPEDIA' && (
              <ArtEncyclopedia
                onBackToLobby={handleRestart}
              />
            )}

            {screen === 'LEADERBOARD' && (
              <Leaderboard
                players={players}
                onRestart={handleRestart}
                onViewGalleries={() => setScreen('GALLERY')}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-[#2D3436] border-t-4 border-[#2D3436] py-6 px-4 text-center text-white select-none mt-auto">
        <div className="flex justify-center items-center gap-1.5 mb-1.5 font-bold text-xs">
          <Sparkles size={13} className="text-[#FFD93D]" />
          <span>초등학교 미술 감상 및 경제 협력 교육 보조 도구 [신나는 5학년 2반]</span>
          <Sparkles size={13} className="text-[#FF6B6B]" />
        </div>
        <p className="text-[10px] text-gray-400 font-bold">© 2026 교실 속 미술품 경매소. 본 프로그램은 초등 5학년 교육용으로 자유롭게 편집할 수 있습니다.</p>
      </footer>
    </div>
  );
}
