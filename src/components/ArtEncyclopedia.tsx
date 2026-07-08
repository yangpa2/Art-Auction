import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Search, ChevronLeft, Landmark, Eye } from 'lucide-react';
import { Artwork } from '../types';
import { ARTWORKS_DATA } from '../data/artworks';
import ArtworkDetailModal from './ArtworkDetailModal';

interface ArtEncyclopediaProps {
  onBackToLobby: () => void;
}

export default function ArtEncyclopedia({ onBackToLobby }: ArtEncyclopediaProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeArtwork, setActiveArtwork] = useState<Artwork | null>(null);

  const categories = [
    { key: 'all', label: '전체 보기' },
    { key: '인상주의', label: '인상주의' },
    { key: '후기 인상주의', label: '후기 인상주의' },
    { key: '야수주의', label: '야수주의' },
    { key: '초현실주의', label: '초현실주의' },
    { key: '추상주의', label: '추상주의' },
    { key: '팝 아트', label: '팝 아트' },
    { key: '대지 미술', label: '대지 미술' },
    { key: '비디오 아트', label: '비디오 아트' }
  ];

  const filteredArtworks = ARTWORKS_DATA.filter((art) => {
    const matchesSearch =
      art.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      art.artist.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory =
      selectedCategory === 'all' || art.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <button
            onClick={onBackToLobby}
            className="p-3 bg-[#FF6B6B] hover:bg-[#FF8787] text-white rounded-xl border-2 border-[#2D3436] shadow-[2px_2px_0px_0px_rgba(45,52,54,1)] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer"
            id="btn-encyclopedia-back"
          >
            <ChevronLeft size={20} className="stroke-[3]" />
          </button>
          <div>
            <h1 className="text-3xl font-black text-[#2D3436] tracking-tight flex items-center gap-2">
              📖 미술 대도감
            </h1>
            <p className="text-sm font-bold text-gray-600 mt-0.5">
              교실 속 미술품 경매에서 만나는 인류 최고의 문화유산과 명작들을 학습해 보세요.
            </p>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col md:flex-row gap-4 mb-8 bg-[#FFFBEB] p-5 rounded-[2rem] border-4 border-[#2D3436] shadow-[4px_4px_0px_0px_rgba(45,52,54,1)] items-center">
        {/* Search */}
        <div className="relative flex-1 w-full">
          <input
            type="text"
            placeholder="작품 제목 또는 예술가 이름 검색..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border-2 border-[#2D3436] rounded-xl py-2.5 pl-10 pr-4 text-sm font-bold placeholder-gray-400 focus:outline-none focus:ring-0 focus:border-[#4ECDC4] transition-all"
            id="encyclopedia-search"
          />
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
        </div>

        {/* Categories */}
        <div className="flex flex-wrap gap-2 justify-start md:justify-end w-full md:w-auto">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.key;
            return (
              <button
                key={cat.key}
                onClick={() => setSelectedCategory(cat.key)}
                className={`px-4 py-2.5 text-xs font-black rounded-xl border-2 border-[#2D3436] shadow-[2px_2px_0px_0px_rgba(45,52,54,1)] cursor-pointer transition-all active:translate-y-0.5 active:shadow-none ${
                  isSelected
                    ? 'bg-[#FFD93D] text-[#2D3436]'
                    : 'bg-white text-gray-600 hover:bg-gray-100'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Artwork Grid */}
      {filteredArtworks.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredArtworks.map((art) => (
            <motion.div
              layout
              whileHover={{ scale: 1.02 }}
              key={art.id}
              onClick={() => setActiveArtwork(art)}
              className="bg-white border-4 border-[#2D3436] rounded-3xl overflow-hidden shadow-[4px_4px_0px_0px_rgba(45,52,54,1)] hover:border-[#FF6B6B] hover:-translate-y-1 transition-all cursor-pointer flex flex-col group h-full"
            >
              {/* Image Frame */}
              <div className="relative aspect-[4/3] bg-white flex items-center justify-center p-4 overflow-hidden border-b-2 border-[#2D3436]">
                <img
                  src={art.image}
                  alt={art.title}
                  referrerPolicy="no-referrer"
                  className="max-h-full max-w-full object-contain shadow-sm transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-stone-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 text-white font-black text-xs">
                  <Eye size={14} /> 작품 세부 정보 관람
                </div>
              </div>

              {/* Text Info */}
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-black text-white bg-[#FF6B6B] border-2 border-[#2D3436] px-2 py-0.5 rounded-full inline-block">
                    {art.category}
                  </span>
                  <h3 className="font-black text-[#2D3436] text-sm mt-3 line-clamp-1 group-hover:text-[#FF6B6B] transition-colors">
                    {art.title}
                  </h3>
                  <p className="text-xs font-bold text-gray-500 mt-1 line-clamp-1">{art.artist}</p>
                </div>

                <div className="border-t border-dashed border-gray-100 mt-3 pt-3 flex justify-between items-center text-[10px] font-black text-gray-500 font-mono">
                  <span>감정가: <span className="text-[#FF6B6B]">{art.estimatedValue} 토큰</span></span>
                  <span>{art.country}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-white border-4 border-dashed border-[#2D3436] rounded-3xl shadow-[4px_4px_0px_0px_rgba(45,52,54,1)]">
          <Landmark size={48} className="mx-auto text-gray-400 mb-3" />
          <p className="text-gray-600 font-black">검색된 미술품이 없습니다.</p>
          <p className="text-xs font-bold text-gray-400 mt-1">다른 이름이나 장르를 검색해 보세요!</p>
        </div>
      )}

      {/* Active Modal */}
      {activeArtwork && (
        <ArtworkDetailModal
          artwork={activeArtwork}
          isOpen={!!activeArtwork}
          onClose={() => setActiveArtwork(null)}
        />
      )}
    </div>
  );
}
