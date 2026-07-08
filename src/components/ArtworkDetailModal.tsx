import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Calendar, Globe, User, Landmark, HelpCircle, Award } from 'lucide-react';
import { Artwork } from '../types';

interface ArtworkDetailModalProps {
  artwork: Artwork;
  isOpen: boolean;
  onClose: () => void;
  boughtPrice?: number;
}

export default function ArtworkDetailModal({ artwork, isOpen, onClose, boughtPrice }: ArtworkDetailModalProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto">
          {/* Backdrop Click */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0"
            onClick={onClose}
          />

          {/* Modal Container */}
          <motion.div
            initial={{ scale: 0.95, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: 20, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="relative w-full max-w-4xl bg-stone-900 border border-stone-800 text-stone-100 rounded-2xl shadow-2xl overflow-hidden z-10 flex flex-col md:flex-row max-h-[90vh]"
            id={`modal-artwork-${artwork.id}`}
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-20 p-2 bg-stone-950/60 hover:bg-stone-850 rounded-full border border-stone-800 text-stone-400 hover:text-stone-100 transition-colors"
              id="btn-close-modal"
            >
              <X size={20} />
            </button>

            {/* Left Column: Image/Frame */}
            <div className="w-full md:w-1/2 p-6 flex flex-col justify-center items-center bg-stone-950/40 border-r border-stone-800/50">
              <div className="relative p-4 bg-amber-950/10 border-[12px] border-amber-900/60 rounded shadow-2xl max-w-full group overflow-hidden">
                {/* Visual frame accent */}
                <div className="absolute inset-0 border-2 border-yellow-600/30 pointer-events-none" />
                
                {imgError ? (
                  <div className="w-64 h-80 bg-stone-850 flex flex-col items-center justify-center text-stone-400 p-4 text-center rounded">
                    <Landmark size={48} className="text-yellow-600/40 mb-3" />
                    <span className="font-semibold text-sm">{artwork.title}</span>
                    <span className="text-xs text-stone-500 mt-1">{artwork.artist}</span>
                    <span className="text-[10px] text-red-500/80 mt-4 bg-red-950/30 px-2 py-1 rounded">이미지 불러오기 실패</span>
                  </div>
                ) : (
                  <img
                    src={artwork.image}
                    alt={artwork.title}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="max-h-[350px] w-auto object-contain rounded-sm transition-transform duration-500 group-hover:scale-105"
                  />
                )}
              </div>

              {boughtPrice !== undefined && (
                <div className="mt-5 w-full max-w-xs text-center py-2.5 px-4 bg-yellow-950/20 border border-yellow-800/30 rounded-xl">
                  <p className="text-xs text-yellow-600/80 font-medium">내가 낙찰받은 가격</p>
                  <p className="text-xl font-bold text-yellow-500 font-mono mt-0.5">{boughtPrice} 토큰</p>
                </div>
              )}
              
              <div className="mt-3 flex gap-2">
                <span className="px-2.5 py-1 text-xs font-semibold rounded bg-stone-800 border border-stone-700 text-stone-300">
                  {artwork.category}
                </span>
                <span className="px-2.5 py-1 text-xs font-semibold rounded bg-yellow-950/30 border border-yellow-900/40 text-yellow-600">
                  감정가 {artwork.estimatedValue} 토큰
                </span>
              </div>
            </div>

            {/* Right Column: Educational details */}
            <div className="w-full md:w-1/2 p-6 md:p-8 overflow-y-auto max-h-[90vh] md:max-h-[unset] flex flex-col">
              <div className="mb-6">
                <span className="text-xs font-bold text-yellow-600 uppercase tracking-widest">{artwork.category} 명작</span>
                <h3 className="text-2xl md:text-3xl font-extrabold text-stone-100 tracking-tight mt-1">
                  {artwork.title}
                </h3>
                <p className="text-lg text-stone-300 mt-1.5 flex items-center gap-1.5 font-medium">
                  <User size={16} className="text-yellow-600" /> {artwork.artist}
                </p>
              </div>

              {/* Quick Info Grid */}
              <div className="grid grid-cols-2 gap-4 mb-6 p-4 bg-stone-950/60 rounded-xl border border-stone-800/50">
                <div className="flex items-center gap-2.5 text-stone-300 text-sm">
                  <Calendar size={16} className="text-yellow-600/70" />
                  <div>
                    <p className="text-[10px] text-stone-500 font-medium">제작 연도</p>
                    <p className="font-semibold">{artwork.year}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 text-stone-300 text-sm">
                  <Globe size={16} className="text-yellow-600/70" />
                  <div>
                    <p className="text-[10px] text-stone-500 font-medium">국가/지역</p>
                    <p className="font-semibold">{artwork.country}</p>
                  </div>
                </div>
              </div>

              {/* Detail Blocks */}
              <div className="space-y-6 flex-1 pr-1 scrollbar">
                {/* 1. 작품 개요 */}
                <div>
                  <h4 className="text-sm font-bold text-stone-300 flex items-center gap-1.5 mb-2 border-b border-stone-800 pb-1.5">
                    <Landmark size={14} className="text-yellow-600" /> 작품 소개
                  </h4>
                  <p className="text-stone-400 text-sm leading-relaxed whitespace-pre-line">
                    {artwork.description}
                  </p>
                </div>

                {/* 2. 왜 유명할까? */}
                <div>
                  <h4 className="text-sm font-bold text-stone-300 flex items-center gap-1.5 mb-2 border-b border-stone-800 pb-1.5">
                    <HelpCircle size={14} className="text-yellow-600" /> 왜 유명할까요?
                  </h4>
                  <p className="text-stone-400 text-sm leading-relaxed whitespace-pre-line">
                    {artwork.whyFamous}
                  </p>
                </div>

                {/* 3. 기법과 특징 */}
                <div>
                  <h4 className="text-sm font-bold text-stone-300 flex items-center gap-1.5 mb-2 border-b border-stone-800 pb-1.5">
                    <Award size={14} className="text-yellow-600" /> 기법과 미술사적 가치
                  </h4>
                  <p className="text-stone-400 text-sm leading-relaxed whitespace-pre-line bg-amber-950/10 p-3 rounded-xl border border-yellow-950/20">
                    {artwork.technique}
                  </p>
                </div>
              </div>

              {/* Close Button in Footer for mobile convenience */}
              <div className="mt-6 pt-4 border-t border-stone-800/60 flex justify-end">
                <button
                  onClick={onClose}
                  className="px-5 py-2.5 bg-stone-800 hover:bg-stone-700 text-stone-200 hover:text-stone-100 font-semibold text-sm rounded-xl border border-stone-700 hover:border-stone-600 transition-colors"
                  id="btn-close-modal-footer"
                >
                  닫기
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
