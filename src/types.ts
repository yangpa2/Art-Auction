export interface Artwork {
  id: string;
  title: string;
  artist: string;
  year: string;
  country: string;
  category: '인상주의' | '후기 인상주의' | '야수주의' | '초현실주의' | '추상주의' | '팝 아트' | '대지 미술' | '비디오 아트';
  image: string;
  description: string;
  whyFamous: string;
  technique: string;
  estimatedValue: number; // For scoring calculations
}

export type AIPersonality = 'AGGRESSIVE' | 'CAUTIOUS' | 'ART_LOVER' | 'GREEDY';

export interface AIOpponent {
  id: string;
  name: string;
  avatar: string;
  personality: AIPersonality;
  personalityName: string;
  description: string;
  color: string;
}

export interface Player {
  id: string;
  name: string;
  tokens: number;
  isAI: boolean;
  aiPersonality?: AIPersonality;
  color: string;
  avatar: string;
  isBankrupt: boolean;
  collectedArtworks: {
    artwork: Artwork;
    boughtPrice: number;
  }[];
  isTeacherLoanReceived?: boolean; // Special fun feature for kids who bankrupt
}

export interface BidHistory {
  playerId: string;
  playerName: string;
  amount: number;
  timestamp: number;
}

export interface GameSettings {
  startingTokens: number;
  totalRounds: number;
  isVSMode: boolean; // true = single player vs AI, false = multi-player pass & play
  gameMode?: 'VS_AI' | 'PASS_AND_PLAY' | 'REALTIME_FIREBASE';
  roomId?: string;
  isHost?: boolean;
  localPlayerId?: string;
  roundDuration?: number; // customizable auction duration
}
