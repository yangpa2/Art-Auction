import React from 'react';
import { motion } from 'motion/react';
import { Trophy, Award, Landmark, RotateCcw, ArrowRight, Sparkles } from 'lucide-react';
import { Player } from '../types';

interface LeaderboardProps {
  players: Player[];
  onRestart: () => void;
  onViewGalleries: () => void;
}

interface CalculatedPlayerScore extends Player {
  leftoverTokens: number;
  tokenPoints: number;
  cardCount: number;
  cardPoints: number;
  synergyPoints: number;
  synergyDetails: { category: string; count: number; points: number }[];
  finalScore: number;
  customAward: { title: string; desc: string; emoji: string };
}

export default function Leaderboard({ players, onRestart, onViewGalleries }: LeaderboardProps) {
  
  // Calculate detailed scores based on explicit rules:
  // 1. Card points = cardCount * 2
  // 2. Token points = Math.floor(tokens / 10)
  // 3. Synergy points:
  //    - 인상주의, 후기 인상주의: 2장=2점, 3장=4점, 4장>=7점
  //    - 야수주의, 초현실주의: 2장=3점, 3장=6점, 4장>=10점
  //    - 추상주의, 팝 아트: 2장=4점, 3장=8점, 4장>=13점
  //    - 대지 미술, 비디오 아트: 2장=5점, 3장=10점, 4장>=16점
  const calculatedPlayers: CalculatedPlayerScore[] = players.map((p) => {
    const leftoverTokens = p.tokens;
    const tokenPoints = Math.floor(leftoverTokens / 10);
    const cardCount = p.collectedArtworks.length;
    const cardPoints = cardCount * 2;

    // Group collected artworks by category
    const categoryCounts: Record<string, number> = {};
    p.collectedArtworks.forEach((item) => {
      const cat = item.artwork.category;
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    });

    let synergyPoints = 0;
    const synergyDetails: { category: string; count: number; points: number }[] = [];

    Object.entries(categoryCounts).forEach(([category, count]) => {
      let points = 0;
      if (category === '인상주의' || category === '후기 인상주의') {
        if (count === 2) points = 2;
        else if (count === 3) points = 4;
        else if (count >= 4) points = 7;
      } else if (category === '야수주의' || category === '초현실주의') {
        if (count === 2) points = 3;
        else if (count === 3) points = 6;
        else if (count >= 4) points = 10;
      } else if (category === '추상주의' || category === '팝 아트') {
        if (count === 2) points = 4;
        else if (count === 3) points = 8;
        else if (count >= 4) points = 13;
      } else if (category === '대지 미술' || category === '비디오 아트') {
        if (count === 2) points = 5;
        else if (count === 3) points = 10;
        else if (count >= 4) points = 16;
      }

      if (points > 0) {
        synergyPoints += points;
        synergyDetails.push({ category, count, points });
      }
    });

    const finalScore = tokenPoints + cardPoints + synergyPoints;

    // Determine custom classroom award based on modern art collection traits
    let customAward = {
      title: '아름다운 현대 미술 친구',
      desc: '자신의 소신에 맞춰 현대 미술의 다채로운 걸작들을 수집하고 감상하였습니다.',
      emoji: '🌸'
    };

    if (p.tokens >= 40 && cardCount >= 1) {
      customAward = {
        title: '알뜰 전략가 상',
        desc: '자금을 완벽하게 지키면서도 뛰어난 타이밍 입찰로 명화를 저렴하게 낚아챈 알뜰 자산가형 어린이입니다.',
        emoji: '🪙'
      };
    } else if (categoryCounts['인상주의'] >= 2 || categoryCounts['후기 인상주의'] >= 2) {
      customAward = {
        title: '빛과 그림자의 감상자',
        desc: '인상주의 유파 특유의 아름답고 부드러운 햇살과 변화하는 야외 광선의 아름다움을 모은 낭만 컬렉터입니다.',
        emoji: '☀️'
      };
    } else if (categoryCounts['비디오 아트'] >= 1 || categoryCounts['팝 아트'] >= 1) {
      customAward = {
        title: '테크 & 대중 문화 개척자',
        desc: '앤디 워홀의 실크스크린이나 백남준의 브라운관 모니터처럼 혁신적인 미디어 아트를 사랑하는 미래형 도슨트입니다.',
        emoji: '📺'
      };
    } else if (cardCount >= 6) {
      customAward = {
        title: '초대형 현대미술관 설립자',
        desc: '엄청난 입찰 열정으로 가장 많은 미술품을 낙찰받아, 교실에 독자적인 대형 현대미술 특별관을 열 수 있을 만한 수집가입니다.',
        emoji: '🏛️'
      };
    } else if (p.isBankrupt || p.tokens <= 3) {
      customAward = {
        title: '열정의 명화 불도저 상',
        desc: '원하는 미술 작품을 위해서 보유한 모든 전 재산을 아낌없이 베팅하며 뜨거운 도전정신을 보여준 매력 넘치는 인물입니다.',
        emoji: '🔥'
      };
    } else if (categoryCounts['추상주의'] >= 2 || categoryCounts['초현실주의'] >= 2) {
      customAward = {
        title: '상상력과 기하학의 마술사',
        desc: '눈에 보이지 않는 무의식 세계나 선과 면의 기하학적 정취를 기이하면서도 깊이 있게 표현해낸 명작들을 수집했습니다.',
        emoji: '🔮'
      };
    }

    return {
      ...p,
      leftoverTokens,
      tokenPoints,
      cardCount,
      cardPoints,
      synergyPoints,
      synergyDetails,
      finalScore,
      customAward
    };
  });

  // Sort players by finalScore descending. 
  // If tied, use leftover raw tokens as first tie-breaker, then total card count as second.
  const sortedPlayers = [...calculatedPlayers].sort((a, b) => {
    if (b.finalScore !== a.finalScore) {
      return b.finalScore - a.finalScore;
    }
    if (b.leftoverTokens !== a.leftoverTokens) {
      return b.leftoverTokens - a.leftoverTokens;
    }
    return b.cardCount - a.cardCount;
  });

  const rank1 = sortedPlayers[0];
  const rank2 = sortedPlayers[1];
  const rank3 = sortedPlayers[2];

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-8">
      {/* Title */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#FFD93D] border-2 border-[#2D3436] rounded-full text-[#2D3436] text-xs font-black mb-4 shadow-[2px_2px_0px_0px_rgba(45,52,54,1)]">
          <Trophy size={12} className="text-[#FF6B6B]" />
          미술관 비밀 경매 최종 순위
        </div>
        <h1 className="text-4xl md:text-5xl font-black text-[#2D3436] tracking-tight">
          최고의 <span className="bg-[#4ECDC4] text-[#2D3436] px-3.5 py-1 rounded-2xl border-4 border-[#2D3436] inline-block rotate-1 shadow-[4px_4px_0px_0px_rgba(45,52,54,1)] mt-2">미술 도슨트</span> 선정
        </h1>
        <p className="text-gray-600 font-bold text-sm mt-5 max-w-lg mx-auto leading-relaxed">
          낙찰받은 카드(장당 2점), 남은 토큰(10개당 1점), 그리고 유파 수집(시너지 보너스) 점수를 합산한 결과입니다!
        </p>
      </div>

      {/* Podium Visualization */}
      <div className="grid grid-cols-3 gap-3 md:gap-6 items-end max-w-2xl mx-auto mb-12 px-4 bg-white pt-8 pb-4 rounded-[2.5rem] border-4 border-[#2D3436] shadow-[8px_8px_0px_0px_rgba(45,52,54,1)]">
        
        {/* 2nd Place */}
        {rank2 && (
          <div className="flex flex-col items-center">
            <span className="text-3xl select-none">{rank2.avatar}</span>
            <p className="text-xs font-black text-gray-800 mt-1 truncate max-w-[80px]">{rank2.name}</p>
            <p className="text-[10px] font-black text-gray-500 font-mono mt-0.5">{rank2.finalScore}점</p>
            
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: 80 }}
              transition={{ delay: 0.3, type: 'spring', stiffness: 100 }}
              className="w-full bg-[#4ECDC4] border-4 border-[#2D3436] rounded-t-2xl shadow-[4px_4px_0px_0px_rgba(45,52,54,1)] mt-3 flex flex-col justify-end items-center pb-3 text-[#2D3436] font-black text-lg font-mono"
            >
              2nd
            </motion.div>
          </div>
        )}

        {/* 1st Place */}
        {rank1 && (
          <div className="flex flex-col items-center z-10">
            <motion.div
              animate={{ y: [0, -4, 0] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="text-2xl mb-1 filter drop-shadow select-none animate-bounce"
            >
              👑
            </motion.div>
            <span className="text-4xl select-none">{rank1.avatar}</span>
            <p className="text-sm font-black text-gray-900 mt-1 truncate max-w-[100px]">{rank1.name}</p>
            <p className="text-xs font-black text-[#FF6B6B] font-mono mt-0.5">{rank1.finalScore}점</p>
            
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: 120 }}
              transition={{ delay: 0.1, type: 'spring', stiffness: 100 }}
              className="w-full bg-[#FFD93D] border-4 border-[#2D3436] rounded-t-3xl shadow-[4px_4px_0px_0px_rgba(45,52,54,1)] mt-3 flex flex-col justify-end items-center pb-4 text-[#2D3436] font-black text-2xl font-mono"
            >
              1st
            </motion.div>
          </div>
        )}

        {/* 3rd Place */}
        {rank3 && (
          <div className="flex flex-col items-center">
            <span className="text-3xl select-none">{rank3.avatar}</span>
            <p className="text-xs font-black text-gray-800 mt-1 truncate max-w-[80px]">{rank3.name}</p>
            <p className="text-[10px] font-black text-gray-500 font-mono mt-0.5">{rank3.finalScore}점</p>
            
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: 60 }}
              transition={{ delay: 0.5, type: 'spring', stiffness: 100 }}
              className="w-full bg-[#FF6B6B] border-4 border-[#2D3436] rounded-t-xl shadow-[4px_4px_0px_0px_rgba(45,52,54,1)] mt-3 flex flex-col justify-end items-center pb-2.5 text-white font-black text-base font-mono"
            >
              3rd
            </motion.div>
          </div>
        )}
      </div>

      {/* Leaderboard Table */}
      <div className="bg-white rounded-[2.5rem] border-4 border-[#2D3436] shadow-[8px_8px_0px_0px_rgba(45,52,54,1)] overflow-hidden mb-10">
        <div className="p-5 border-b-4 border-[#2D3436] bg-[#FFFBEB] flex justify-between items-center flex-wrap gap-2">
          <h3 className="font-black text-[#2D3436] text-sm flex items-center gap-2">
            📊 비밀 경매 최종 스코어보드
          </h3>
          <span className="text-[10px] font-black text-gray-500">* 동점자 발생 시 남은 원물 토큰이 많은 사람이 승리합니다.</span>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b-4 border-[#2D3436] bg-gray-50 text-[10px] font-black text-[#2D3436] uppercase tracking-wider">
                <th className="py-3 px-6 text-center w-16">순위</th>
                <th className="py-3 px-4">컬렉터</th>
                <th className="py-3 px-4 text-center">소장 카드</th>
                <th className="py-3 px-4 text-right">카드 점수 (장당 2점)</th>
                <th className="py-3 px-4 text-right">토큰 점수 (10개당 1점)</th>
                <th className="py-3 px-4 text-right">유파 시너지</th>
                <th className="py-3 px-6 text-right font-black">종합 총점</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-xs">
              {sortedPlayers.map((p, idx) => (
                <tr key={p.id} className="hover:bg-[#FFFBEB]/50 font-bold">
                  <td className="py-4 px-6 text-center font-black font-mono text-gray-700">
                    {idx + 1}위
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl select-none">{p.avatar}</span>
                      <div>
                        <p className="font-black text-gray-800">{p.name}</p>
                        <p className="text-[10px] font-bold text-gray-400 mt-0.5">
                          {p.isAI ? '인공지능' : '학생'} | 남은 토큰 {p.leftoverTokens}개
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span className="font-black text-[#2D3436] bg-[#FFD93D] border-2 border-[#2D3436] px-2.5 py-0.5 rounded-full font-mono text-[10px]">
                      {p.cardCount}장
                    </span>
                  </td>
                  <td className="py-4 px-4 text-right font-black font-mono text-gray-600">
                    {p.cardPoints}점
                  </td>
                  <td className="py-4 px-4 text-right font-black font-mono text-gray-600">
                    {p.tokenPoints}점 <span className="text-[10px] font-normal text-gray-400">({p.leftoverTokens}개)</span>
                  </td>
                  <td className="py-4 px-4 text-right font-black text-gray-500">
                    <div className="flex flex-col items-end">
                      <span className="font-mono text-stone-700">+{p.synergyPoints}점</span>
                      {p.synergyDetails.length > 0 && (
                        <span className="text-[9px] text-[#4ECDC4] font-black truncate max-w-[150px]">
                          {p.synergyDetails.map(s => `${s.category}(${s.count}장)`).join(', ')}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-4 px-6 text-right font-black text-base text-[#FF6B6B] font-mono bg-amber-50/20">
                    {p.finalScore}점
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Classroom Special Awards Cards */}
      <div className="space-y-4 mb-10">
        <h3 className="font-black text-[#2D3436] text-sm flex items-center gap-2">
          🏅 우리반 명예 미술 컬렉터 훈장 발표
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {calculatedPlayers.map((p) => (
            <div
              key={p.id}
              className="p-5 bg-white border-4 border-[#2D3436] rounded-3xl flex items-start gap-4 shadow-[4px_4px_0px_0px_rgba(45,52,54,1)] hover:translate-y-[-2px] transition-transform"
            >
              <div className="text-3xl p-3 bg-[#FFFBEB] border-2 border-[#2D3436] rounded-xl flex-shrink-0 shadow-sm select-none">
                {p.customAward.emoji}
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-black text-white bg-[#4ECDC4] border-2 border-[#2D3436] px-2.5 py-0.5 rounded-full">
                  {p.name} 컬렉터
                </span>
                <h4 className="font-black text-[#2D3436] text-base mt-3">
                  {p.customAward.title}
                </h4>
                <p className="text-gray-600 font-bold text-xs mt-1.5 leading-relaxed">
                  {p.customAward.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row justify-center gap-4">
        <button
          onClick={onViewGalleries}
          className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 py-4 px-8 bg-[#4ECDC4] hover:bg-[#3dbdb5] text-white font-black rounded-2xl border-4 border-[#2D3436] shadow-[4px_4px_0px_0px_rgba(45,52,54,1)] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer text-sm"
          id="btn-goto-museum"
        >
          <Landmark size={16} /> 우리 모둠 미술관 둘러보기
          <ArrowRight size={14} />
        </button>
        
        <button
          onClick={onRestart}
          className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 py-4 px-8 bg-[#FFD93D] hover:bg-[#ffe259] text-[#2D3436] font-black rounded-2xl border-4 border-[#2D3436] shadow-[4px_4px_0px_0px_rgba(45,52,54,1)] active:translate-y-0.5 active:shadow-none transition-all cursor-pointer text-sm"
          id="btn-restart-game"
        >
          <RotateCcw size={16} /> 새로운 경매 시작하기 (대기실 가기)
        </button>
      </div>
    </div>
  );
}
