import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Landmark, ArrowUpRight, TrendingDown, BookOpen, User, Sparkles } from 'lucide-react';
import { Player, Artwork } from '../types';
import ArtworkDetailModal from './ArtworkDetailModal';

interface MyGalleryProps {
  players: Player[];
  onBackToLobby?: () => void;
}

export default function MyGallery({ players, onBackToLobby }: MyGalleryProps) {
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>(players[0]?.id || '');
  const [activeArtwork, setActiveArtwork] = useState<Artwork | null>(null);
  const [activeArtworkBoughtPrice, setActiveArtworkBoughtPrice] = useState<number | undefined>(undefined);

  const selectedPlayer = players.find((p) => p.id === selectedPlayerId);

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-[#2D3436] tracking-tight flex items-center gap-2.5">
            🏛️ 사이버 미술관
          </h1>
          <p className="text-sm font-bold text-gray-600 mt-1">
            경매에서 멋지게 낙찰받아 완성한 플레이어들의 나만의 미술관을 관람해 보세요.
          </p>
        </div>

        {onBackToLobby && (
          <button
            onClick={onBackToLobby}
            className="self-start md:self-auto px-5 py-3 bg-[#FF6B6B] hover:bg-[#FF8787] text-white font-black border-2 border-[#2D3436] rounded-xl text-xs shadow-[2px_2px_0px_0px_rgba(45,52,54,1)] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
            id="btn-gallery-back-lobby"
          >
            대기실로 돌아가기
          </button>
        )}
      </div>

      {/* Player Tab Selectors */}
      <div className="flex flex-wrap gap-2 mb-8 bg-white border-4 border-[#2D3436] p-2 rounded-3xl shadow-[4px_4px_0px_0px_rgba(45,52,54,1)]">
        {players.map((p) => {
          const isSelected = p.id === selectedPlayerId;
          return (
            <button
              key={p.id}
              onClick={() => setSelectedPlayerId(p.id)}
              className={`flex items-center gap-2 px-4 py-3 rounded-2xl font-black text-xs transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#FFD93D] text-[#2D3436] border-2 border-[#2D3436] shadow-[2px_2px_0px_0px_rgba(45,52,54,1)]'
                  : 'text-gray-600 hover:bg-gray-100 border-2 border-transparent'
              }`}
            >
              <span>{p.avatar}</span>
              <span>{p.name}의 미술관</span>
              <span className="text-[10px] bg-[#FF6B6B] text-white border border-[#2D3436] px-1.5 py-0.5 rounded-full font-mono font-bold ml-1">
                {p.collectedArtworks.length}개
              </span>
            </button>
          );
        })}
      </div>

      {/* Museum Wall Container */}
      {selectedPlayer && (
        <div className="space-y-6">
          {/* Collection Status Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-white p-5 rounded-[2rem] border-4 border-[#2D3436] shadow-[6px_6px_0px_0px_rgba(45,52,54,1)]">
            <div className="p-3.5 bg-[#FFFBEB] rounded-2xl border-2 border-[#2D3436]">
              <p className="text-[10px] font-black text-gray-500">총 투자 토큰</p>
              <p className="text-xl font-black font-mono text-[#2D3436] mt-0.5">
                {selectedPlayer.collectedArtworks.reduce((sum, item) => sum + item.boughtPrice, 0)} 토큰
              </p>
            </div>
            
            <div className="p-3.5 bg-[#FFFBEB] rounded-2xl border-2 border-[#2D3436]">
              <p className="text-[10px] font-black text-gray-500">수집한 작품 자산 가치</p>
              <p className="text-xl font-black font-mono text-[#2D3436] mt-0.5">
                {selectedPlayer.collectedArtworks.reduce((sum, item) => sum + item.artwork.estimatedValue, 0)} 토큰
              </p>
            </div>

            <div className="p-3.5 bg-[#FFFBEB] rounded-2xl border-2 border-[#2D3436]">
              <p className="text-[10px] font-black text-gray-500">알뜰 거래 지수</p>
              {(() => {
                const totalEstimated = selectedPlayer.collectedArtworks.reduce((sum, item) => sum + item.artwork.estimatedValue, 0);
                const totalBought = selectedPlayer.collectedArtworks.reduce((sum, item) => sum + item.boughtPrice, 0);
                
                if (selectedPlayer.collectedArtworks.length === 0) {
                  return <p className="text-xs text-gray-400 mt-1.5 font-bold">작품이 없습니다.</p>;
                }

                const diff = totalEstimated - totalBought;
                if (diff > 0) {
                  return (
                    <p className="text-sm font-black text-emerald-600 mt-1 flex items-center gap-1">
                      <TrendingDown size={14} /> 감정가 대비 {diff} 토큰 이득!
                    </p>
                  );
                } else if (diff < 0) {
                  return (
                    <p className="text-sm font-black text-red-500 mt-1 flex items-center gap-1">
                      <ArrowUpRight size={14} /> 가치 투자 (+{Math.abs(diff)})
                    </p>
                  );
                } else {
                  return <p className="text-sm font-black text-gray-600 mt-1">완벽하게 정가 매입!</p>;
                }
              })()}
            </div>
          </div>

          {/* Gallery Wall */}
          <div className="bg-[#FFFBEB] border-4 border-[#2D3436] rounded-[2.5rem] p-8 shadow-[8px_8px_0px_0px_rgba(45,52,54,1)] relative overflow-hidden min-h-[400px]">
            {/* Museum spot lights */}
            <div className="absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-[#FFD93D]/10 via-transparent to-transparent pointer-events-none" />
            
            <h3 className="text-xs font-black text-[#2D3436] tracking-widest uppercase mb-8 text-center flex items-center justify-center gap-2">
              <Sparkles size={12} className="text-[#FF6B6B]" /> {selectedPlayer.name}의 개인 큐레이션 전시 <Sparkles size={12} className="text-[#FFD93D]" />
            </h3>

            {selectedPlayer.collectedArtworks.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {selectedPlayer.collectedArtworks.map((col, idx) => {
                  const estDiff = col.artwork.estimatedValue - col.boughtPrice;
                  
                  return (
                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      key={col.artwork.id + idx}
                      onClick={() => {
                        setActiveArtwork(col.artwork);
                        setActiveArtworkBoughtPrice(col.boughtPrice);
                      }}
                      className="bg-white border-4 border-[#2D3436] rounded-3xl overflow-hidden shadow-[4px_4px_0px_0px_rgba(45,52,54,1)] p-4 flex flex-col justify-between cursor-pointer hover:border-[#FF6B6B] transition-all group"
                    >
                      {/* Framed Image */}
                      <div className="relative aspect-[4/3] bg-white rounded-xl flex items-center justify-center p-3.5 border-[6px] border-[#5D4037] shadow-md overflow-hidden rotate-1 shrink-0">
                        {/* Little gold frame line */}
                        <div className="absolute inset-0 border border-yellow-600/10 pointer-events-none" />
                        <img
                          src={col.artwork.image}
                          alt={col.artwork.title}
                          referrerPolicy="no-referrer"
                          className="max-h-full max-w-full object-contain rounded-sm shadow-sm transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>

                      {/* Info on Frame Card */}
                      <div className="mt-4 text-center">
                        <h4 className="font-black text-[#2D3436] text-sm truncate">
                          {col.artwork.title}
                        </h4>
                        <p className="text-[10px] font-bold text-gray-500 mt-1 flex items-center justify-center gap-1">
                          <User size={10} className="text-[#FF6B6B]" /> {col.artwork.artist}
                        </p>
                        
                        {/* Transaction summary badge */}
                        <div className="mt-3.5 pt-2.5 border-t border-dashed border-gray-100 flex justify-between items-center text-[10px] font-black">
                          <div className="text-gray-600">
                            낙찰가: <span className="text-[#FF6B6B] font-mono text-xs">{col.boughtPrice} 토큰</span>
                          </div>
                          <div>
                            {estDiff > 0 ? (
                              <span className="text-white bg-[#4ECDC4] border border-[#2D3436] px-1.5 py-0.5 rounded">알뜰 낙찰!</span>
                            ) : estDiff < 0 ? (
                              <span className="text-white bg-[#FF6B6B] border border-[#2D3436] px-1.5 py-0.5 rounded">고급 수집!</span>
                            ) : (
                              <span className="text-[#2D3436] bg-[#FFD93D] border border-[#2D3436] px-1.5 py-0.5 rounded">적정가</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              /* Empty gallery */
              <div className="absolute inset-0 m-auto h-40 flex flex-col items-center justify-center text-gray-400 max-w-xs text-center px-4">
                <Landmark size={40} className="text-gray-500 mb-2" />
                <p className="font-black text-gray-600 text-sm">아직 수집된 명작이 없는 빈 전시관입니다.</p>
                <p className="text-[10px] font-bold text-gray-400 mt-1.5 leading-normal">
                  경매 라운드에 입찰해 낙찰받으면 이곳 미술관 벽면에 소중하게 박물관식 프레임으로 걸리게 됩니다!
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal */}
      {activeArtwork && (
        <ArtworkDetailModal
          artwork={activeArtwork}
          isOpen={!!activeArtwork}
          onClose={() => {
            setActiveArtwork(null);
            setActiveArtworkBoughtPrice(undefined);
          }}
          boughtPrice={activeArtworkBoughtPrice}
        />
      )}
    </div>
  );
}
