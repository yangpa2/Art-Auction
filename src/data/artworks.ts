import { Artwork, AIOpponent } from '../types';

export const ARTWORKS_DATA: Artwork[] = [
  // 1. 인상주의 (Impressionism)
  {
    id: 'monet_lilies',
    title: '수련 (Water Lilies)',
    artist: '클로드 모네 (Claude Monet)',
    year: '1916년 경',
    country: '프랑스',
    category: '인상주의',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fd/Claude_Monet_-_Water_Lilies_-_Google_Art_Project2.jpg/450px-Claude_Monet_-_Water_Lilies_-_Google_Art_Project2.jpg',
    description: '빛의 화가 클로드 모네가 지베르니 자택의 연못에서 시시각각 변화하는 빛과 물그림자, 수련의 아름다움을 그린 명작입니다.',
    whyFamous: '사물의 형태를 뚜렷하게 그리기보다는 햇빛과 물에 비친 자연의 생동감 넘치는 ‘인상’과 분위기를 완벽하게 포착하여 인상주의 회화의 정점을 보여줍니다.',
    technique: '외광파(Pleinairism) 기법: 야외에서 자연광을 직접 보고 작업하며, 물감을 팔레트에서 섞지 않고 캔버스 위에 바로 원색 붓질을 나란히 얹어 눈에서 빛이 자연스럽게 혼합되도록 표현했습니다.',
    estimatedValue: 30
  },
  {
    id: 'monet_sunrise',
    title: '인상, 일출 (Impression, Sunrise)',
    artist: '클로드 모네 (Claude Monet)',
    year: '1872년',
    country: '프랑스',
    category: '인상주의',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Claude_Monet%2C_Impression%2C_soleil_levant.jpg/480px-Claude_Monet%2C_Impression%2C_soleil_levant.jpg',
    description: '모네가 프랑스 르아브르 항구의 아침 안개 너머로 붉은 해가 떠오르는 찰나의 인상을 대담하고 신속하게 그려낸 작품입니다.',
    whyFamous: '당시 아카데미 화가들에게 "완성되지 않은 스케치 같다"는 비난을 받으며 ‘인상주의’라는 조롱 섞인 명칭을 낳은, 서양 미술사상 가장 역사적인 신호탄입니다.',
    technique: '순간의 포착: 물결 위에 비친 해의 반사를 원색에 가까운 주황색과 푸른색의 짤막하고 거친 붓질(브러시 스트로크)로 극히 절제하여 묘사했습니다.',
    estimatedValue: 25
  },
  {
    id: 'renoir_moulin',
    title: '물랭 드 라 갈레트의 무도회 (Bal du moulin de la Galette)',
    artist: '피에르 오귀스트 르누아르 (Pierre-Auguste Renoir)',
    year: '1876년',
    country: '프랑스',
    category: '인상주의',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/21/Pierre-Auguste_Renoir%2C_Bal_du_moulin_de_la_Galette%2C_1876.jpg/480px-Pierre-Auguste_Renoir%2C_Bal_du_moulin_de_la_Galette%2C_1876.jpg',
    description: '파리 몽마르트르에 위치한 대중적인 야외 무도회장에서 행복한 주말 오후를 즐기며 춤추고 대화하는 사람들의 활기찬 일상을 그렸습니다.',
    whyFamous: '햇빛이 나뭇잎 사이로 부서져 내리며 인물들의 옷과 얼굴 위에 춤추듯 아른거리는 빛의 입자들을 마법같이 사랑스럽고 화사하게 채색했습니다.',
    technique: '부드러운 색채의 조화: 인물들의 윤곽선을 명확히 긋지 않고, 빛을 머금은 부드러운 분홍, 파랑, 노랑 빛깔의 미세한 붓놀림을 겹쳐 생동감을 더했습니다.',
    estimatedValue: 28
  },
  {
    id: 'degas_class',
    title: '발레 교습 (The Dance Class)',
    artist: '에드바르트 드가 (Edgar Degas)',
    year: '1874년',
    country: '프랑스',
    category: '인상주의',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Edgar_Degas_-_The_Dance_Class_-_Google_Art_Project.jpg/382px-Edgar_Degas_-_The_Dance_Class_-_Google_Art_Project.jpg',
    description: '엄격한 거장 쥘 페로의 지도를 받으며 지쳐 쉬거나 몸을 고르고 있는 오페라 극장 무대 뒤 어린 발레 소녀들의 실제 모습을 사실적으로 포착했습니다.',
    whyFamous: '가면을 쓴 무대 위의 화려함 대신, 발목을 긁거나 등받이에 기댄 발레리나들의 평범하고 솔직한 일상적 순간을 예리한 시선으로 포착해 공감을 줍니다.',
    technique: '독창적인 대각선 구도: 당시 유행하기 시작한 사진 기술과 일본 판화(우키요에)의 비대칭 구도에 깊은 인명을 받아, 감상자가 문틈으로 슬쩍 훔쳐보는 듯한 현장감을 줍니다.',
    estimatedValue: 26
  },

  // 2. 후기 인상주의 (Post-Impressionism)
  {
    id: 'starrynight',
    title: '별이 빛나는 밤 (The Starry Night)',
    artist: '빈센트 반 고흐 (Vincent van Gogh)',
    year: '1889년',
    country: '네덜란드',
    category: '후기 인상주의',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ea/Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg/450px-Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg',
    description: '고흐가 프랑스 생레미의 요양원 창밖을 내다보며 마음속 격정적인 불안과 소용돌이치는 별빛의 영적인 에너지를 담아낸 역동적인 밤하늘 풍경입니다.',
    whyFamous: '고흐의 정신적 고독과 마음속 격동을 밤하늘의 눈부신 움직임으로 시각화했습니다. 인류 미술사상 대중들에게 고난을 이기는 힘을 주는 가치 높은 불후의 명작입니다.',
    technique: '임파스토(Impasto) 기법: 튜브에서 짠 물감을 섞지 않고 캔버스 위에 그대로 두껍게 얹어 격렬한 소용돌이 형태의 굵은 질감과 리듬 넘치는 운동감을 직접 만들었습니다.',
    estimatedValue: 35
  },
  {
    id: 'cezanne_players',
    title: '카드놀이 하는 사람들 (The Card Players)',
    artist: '폴 세잔 (Paul Cézanne)',
    year: '1892년',
    country: '프랑스',
    category: '후기 인상주의',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/Les_Joueurs_de_cartes%2C_par_Paul_C%C3%A9zanne.jpg/441px-Les_Joueurs_de_cartes%2C_par_Paul_C%C3%A9zanne.jpg',
    description: '시골 카페의 탁자에서 오직 카드 게임에 극도로 집중하고 있는 두 농민의 진지한 일상의 침묵을 완벽하게 담아냈습니다.',
    whyFamous: '"자연의 모든 것은 구, 원뿔, 원기둥으로 이루어졌다"고 선언하며, 대상을 기하학적 형태로 해체하고 재구성하여 훗날 파블로 피카소와 입체파에게 결정적인 영감을 준 작품입니다.',
    technique: '구조적 면분할 기법: 명암이나 원근법 대신 색의 명도와 두꺼운 사각형 터치만으로 인물의 무게감과 흔들리지 않는 대칭 구도를 입체적으로 구현했습니다.',
    estimatedValue: 30
  },
  {
    id: 'gauguin_women',
    title: '타히티의 여인들 (Tahitian Women on the Beach)',
    artist: '폴 고갱 (Paul Gauguin)',
    year: '1891년',
    country: '프랑스',
    category: '후기 인상주의',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b2/Paul_Gauguin_-_Femmes_de_Tahiti_-_Google_Art_Project.jpg/400px-Paul_Gauguin_-_Femmes_de_Tahiti_-_Google_Art_Project.jpg',
    description: '복잡한 유럽의 물질 문명을 등지고 이국적인 남태평양 타히티 섬으로 이주한 고갱이 해변에 모여 있는 원주민 여인들의 원초적 아름다움을 그린 작품입니다.',
    whyFamous: '사실적인 서양 아카데미 미술 기법을 완벽하게 파괴하고 상징적인 색채를 대담하게 채워넣음으로써, 인간 원시 본연의 건강하고 신비로운 생명력을 강렬하게 노래했습니다.',
    technique: '클루아조니즘(Cloisonnism): 대상을 아주 단순하고 평평한 실루엣으로 나눈 뒤 굵고 진한 검은색 테두리 선을 두르고, 음영 없이 원색 위주의 색조로 메워 신비감을 자아냈습니다.',
    estimatedValue: 27
  },
  {
    id: 'gogh_bedroom',
    title: '아를의 침실 (The Bedroom)',
    artist: '빈센트 반 고흐 (Vincent van Gogh)',
    year: '1888년',
    country: '네덜란드',
    category: '후기 인상주의',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/62/Vincent_van_Gogh_-_The_Bedroom_-_Google_Art_Project.jpg/443px-Vincent_van_Gogh_-_The_Bedroom_-_Google_Art_Project.jpg',
    description: '고흐가 프랑스 남부 아를의 노란 집에서 동료 폴 고갱과 동거를 꿈꾸며 오직 자신의 유일한 쉼터인 침실 내부를 솔직하게 묘사한 작품입니다.',
    whyFamous: '가구들의 비뚤어진 구도와 강렬한 노랑색과 청색의 명도가 감상자에게 심리적 안정감과 동시에 고흐 특유의 절절한 내면의 고독을 한눈에 느끼게 만들어 줍니다.',
    technique: '정서적 색채 채용: 현실의 실제 가구 색상에 얽매이지 않고, 주관적으로 강조된 강렬하고 순수한 유성 원색을 듬뿍 사용하여 작가의 주관적 내면 세계를 폭발시켰습니다.',
    estimatedValue: 28
  },

  // 3. 야수주의 (Fauvism)
  {
    id: 'matisse_hat',
    title: '모자를 쓴 여인 (Woman with a Hat)',
    artist: '앙리 마티스 (Henri Matisse)',
    year: '1905년',
    country: '프랑스',
    category: '야수주의',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b8/Henri_Matisse%2C_1905%2C_Woman_with_a_Hat%2C_oil_on_canvas%2C_80.6_x_59.7_cm%2C_San_Francisco_Museum_of_Modern_Art.jpg/360px-Henri_Matisse%2C_1905%2C_Woman_with_a_Hat%2C_oil_on_canvas%2C_80.6_x_59.7_cm%2C_San_Francisco_Museum_of_Modern_Art.jpg',
    description: '마티스가 기품 있는 모자를 쓴 아내의 초상을 실제 피부색이 아닌 초록색, 보라색, 노란색 등 파격적이고 과감한 원색으로 칠해 세상에 발표한 작품입니다.',
    whyFamous: '당시 전시회에서 "색채가 마치 거칠고 무자비한 야수 같다"며 "야수주의"라는 새로운 혁명적 미술 유파 탄생을 공식적으로 선언하게 만든 야수파 최고의 전설입니다.',
    technique: '색채의 모방 해방: 색채를 눈에 보이는 실제 자연의 고유색(예: 얼굴은 살색)에서 완전히 독립시켜 오직 화가의 예술적 감정과 색채 조합의 조화만을 고려해 배색했습니다.',
    estimatedValue: 32
  },
  {
    id: 'matisse_dance',
    title: '춤 (Dance)',
    artist: '앙리 마티스 (Henri Matisse)',
    year: '1910년',
    country: '프랑스',
    category: '야수주의',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Henri_Matisse_La_Danse.jpg/444px-Henri_Matisse_La_Danse.jpg',
    description: '붉게 빛나는 다섯 명의 인물이 파란 하늘과 초록 땅의 단순한 배경 속에서 서로 손을 맞잡은 채 원을 그리며 무아지경으로 춤을 추는 모습을 표현했습니다.',
    whyFamous: '색과 선의 가짓수를 단 3가지로 극단적으로 한정하여, 인간 본연의 역동적인 리듬과 원시적인 에너지를 가장 순수하고 강렬하게 담아내 극찬을 받는 명작입니다.',
    technique: '극단적 평면성과 미니멀리즘: 사실적인 원근이나 명암을 완벽히 배제하고 유려하고 역동적인 테두리 선과 원색 평면만으로 화면의 가득한 에너지를 구현했습니다.',
    estimatedValue: 35
  },
  {
    id: 'matisse_red',
    title: '붉은 방 (The Red Room)',
    artist: '앙리 마티스 (Henri Matisse)',
    year: '1908년',
    country: '프랑스',
    category: '야수주의',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7f/Henri_Matisse_-_Red_Room_%28Harmony_in_Red%29.jpg/450px-Henri_Matisse_-_Red_Room_%28Harmony_in_Red%29.jpg',
    description: '식탁 위에 꽃병과 과일을 진열하는 여인의 가정적인 방을 그렸으나, 벽지와 테이블 전체를 눈부시게 선명한 빨간색 평면으로 하나처럼 칠해버린 독창적인 캔버스입니다.',
    whyFamous: '3차원의 깊이감 있는 방을 2차원의 완벽히 장식적이고 아름다운 조화의 평면으로 탈바꿈시켜 미술사에서 원근법을 완벽하게 극복했다는 엄청난 평가를 받습니다.',
    technique: '아라베스크 문양의 평면 전개: 식탁보와 벽지에 연속적으로 흐르는 유려한 식물 장식 무늬(아라베스크)를 이어 그려 경계선을 허물고 평면적인 아름다움을 극대화했습니다.',
    estimatedValue: 30
  },
  {
    id: 'matisse_joy',
    title: '생의 기쁨 (Le Bonheur de Vivre)',
    artist: '앙리 마티스 (Henri Matisse)',
    year: '1906년',
    country: '프랑스',
    category: '야수주의',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/Henri_Matisse%2C_1905-06%2C_Le_bonheur_de_vivre%2C_oil_on_canvas%2C_175_x_241_cm%2C_Barnes_Foundation.jpg/400px-Henri_Matisse%2C_1905-06%2C_Le_bonheur_de_vivre%2C_oil_on_canvas%2C_175_x_241_cm%2C_Barnes_Foundation.jpg',
    description: '평화롭고 목가적인 자연 황금빛 낙원을 배경으로 사랑을 나누고 피리를 불며 자유롭게 춤을 추고 누워 있는 수많은 인간의 순수한 기쁨을 그린 유려한 명작입니다.',
    whyFamous: '대담하고 밝은 온갖 천연 원색들이 아라베스크 풍의 구불구불 흐르는 우아한 윤곽선과 만나, 보는 이에게 깊은 시각적 쾌감과 마음에 온전한 치유의 평화와 해방을 선물합니다.',
    technique: '복합 구도와 시각 음악화: 대조되는 파스텔 톤과 야수파적인 눈부신 원색 영역들이 자유롭게 어우러져 한 곡의 은은한 음악을 연주하는 듯한 유기적 구도를 뽐냅니다.',
    estimatedValue: 28
  },

  // 4. 초현실주의 (Surrealism)
  {
    id: 'dali_memory',
    title: '기억의 지속 (The Persistence of Memory)',
    artist: '살바도르 달리 (Salvador Dalí)',
    year: '1931년',
    country: '스페인',
    category: '초현실주의',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/21/The_Persistence_of_Memory.jpg/450px-The_Persistence_of_Memory.jpg',
    description: '황량하고 꿈속 같은 까탈루냐 바닷가 해변가에 회중시계들이 마치 따뜻한 치즈처럼 엿가락처럼 기괴하게 녹아내려 나뭇가지와 괴물 형태 위에 걸쳐진 풍경입니다.',
    whyFamous: '단단하고 이성적인 시간의 상징인 시계를 흐물거리게 왜곡하여, 시간의 주관성과 과학적 합리주의를 통렬하게 부수고 깊은 무의식 속 꿈의 세계를 가장 생생하게 표현한 명작입니다.',
    technique: '정밀주의적 왜곡과 사실 극대화: 녹아내리는 시계, 몰려드는 개미 떼 같은 기이한 환영적 대상들을 사진처럼 아주 세밀하고 정교하게 사실적으로 그려 오히려 묘한 극도의 현실 초월적 불안감을 연출했습니다.',
    estimatedValue: 32
  },
  {
    id: 'magritte_treachery',
    title: '이미지의 배반 (The Treachery of Images)',
    artist: '르네 마그리트 (René Magritte)',
    year: '1929년',
    country: '벨기에',
    category: '초현실주의',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/92/La_trahison_des_images_Magritte.jpg/443px-La_trahison_des_images_Magritte.jpg',
    description: '캔버스에 누구나 알 법한 지극히 평범한 흡연용 나무 파이프 하나를 정교하게 그려두고, 그 아래에 붓글씨로 "이것은 파이프가 아니다"라고 프랑스어로 선언한 철학적 그림입니다.',
    whyFamous: '그림은 실제 파이프가 아닌 허구의 이미지일 뿐이라는 엄연한 사실을 밝혀 관객의 고정관념을 파괴하고, 인간의 시각 언어적 한계를 극히 단순한 위트로 고발하여 개념 미술의 시초가 된 세기의 명화입니다.',
    technique: '데페이즈망(Dépaysement) 상식 파괴 기법: 사물이 위치해야 할 일상적인 맥락이나 정의에서 떼어내어 생소한 선언과 병치함으로써, 시각적 기묘함과 엄청난 인지 부조화적인 경외감을 유발합니다.',
    estimatedValue: 28
  },
  {
    id: 'magritte_son',
    title: '인간의 아들 (The Son of Man)',
    artist: '르네 마그리트 (René Magritte)',
    year: '1964년',
    country: '벨기에',
    category: '초현실주의',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Magritte_The_Son_of_Man.jpg/315px-Magritte_The_Son_of_Man.jpg',
    description: '중절모를 쓰고 단정한 오버코트를 갖춰 입은 남성이 정면을 바라보고 서 있으나, 그의 얼굴 정중앙이 공중에 붕 떠 있는 초록색 사과 하나에 완벽히 가려져 비밀스럽게 묘사된 초상입니다.',
    whyFamous: '일상적인 모습에 기묘하게 숨겨진 초현실을 덧입혀 관객에게 신비로운 호기심을 유발합니다. 인간이 지닌 보편적인 가식과 눈앞에 보여도 가려진 진실에 대해 철학적 성찰을 줍니다.',
    technique: '숨겨진 진실의 시각화: 가장 평범하고 신사적인 대상을 비상식적으로 배치하여 시선이 가려진 부분 뒤를 끝없이 집요하게 상상하게 만들고, 미스터리하고 몽환적인 스릴감을 자아냅니다.',
    estimatedValue: 30
  },
  {
    id: 'dali_beans',
    title: '내란의 예감 (Soft Construction with Boiled Beans)',
    artist: '살바도르 달리 (Salvador Dalí)',
    year: '1936년',
    country: '스페인',
    category: '초현실주의',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/Soft_Construction_with_Boiled_Beans_MAMA_1936.jpg/360px-Soft_Construction_with_Boiled_Beans_MAMA_1936.jpg',
    description: '괴상하게 일그러진 팔다리와 손을 가진 거대한 해골 형상의 육체가 사막 한복판에서 자기 자신의 목과 몸통통을 쥐어짜며 광기 어리게 무너지는 공포를 그렸습니다.',
    whyFamous: '스페인 내전이 발발하여 한 민족끼리 서로를 학살하는 비극이 닥치기 직전에, 전쟁의 극단적인 광기와 비참한 조국 파멸의 본질을 악몽 같은 괴물로 완벽하게 예언한 초현실 역사화입니다.',
    technique: '이중 영상과 환각적 사실주의: 거대한 기괴한 덩어리를 정밀하고 웅장한 가라앉은 하늘 배경과 조화시켜, 사막 바닥에 흩뿌려진 삶은 콩들의 무표정한 분위기와 엮어 무의식의 끔찍한 지옥을 시각화했습니다.',
    estimatedValue: 29
  },

  // 5. 추상주의 (Abstract art)
  {
    id: 'kandinsky_viii',
    title: '구성 VIII (Composition VIII)',
    artist: '바실리 칸딘스키 (Wassily Kandinsky)',
    year: '1923년',
    country: '러시아',
    category: '추상주의',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/Vassily_Kandinsky%2C_1923_-_Composition_8_%20%28Composition_VIII%29.jpg/441px-Vassily_Kandinsky%2C_1923_-_Composition_8_%20%28Composition_VIII%29.jpg',
    description: '하늘에 떠도는 은하계처럼 원, 선, 삼각형, 그리고 날카로운 기하학적 파편 형태들이 다채로운 색상과 함께 정교한 수학적 비례 속에 배열된 작품입니다.',
    whyFamous: '사실적인 구체적인 대상을 완벽히 버리고 점, 선, 면의 순수한 조화만으로 오케스트라 교향곡의 리듬을 눈앞에 연주해내는 놀라운 뜨거운 추상화의 혁명적인 이정표입니다.',
    technique: '공감각 회화(Synesthesia): 음악가인 쇤베르크의 음악을 듣고 소리를 시각적 선과 면의 장단고저로 번역하는 기법을 활용하여, 선의 굵기와 기울기로 시각적 진동을 선사했습니다.',
    estimatedValue: 33
  },
  {
    id: 'kandinsky_color',
    title: '노랑, 빨강, 파랑 (Yellow-Red-Blue)',
    artist: '바실리 칸딘스키 (Wassily Kandinsky)',
    year: '1925년',
    country: '러시아',
    category: '추상주의',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Vassily_Kandinsky_-_Yellow-Red-Blue_1925.jpg/450px-Vassily_Kandinsky_-_Yellow-Red-Blue_1925.jpg',
    description: '캔버스의 왼쪽에는 따스하고 부드러운 노란색이, 오른쪽에는 무겁고 깊은 청색이 배치되어 있고, 그 한가운데를 강렬한 빨강의 띠와 격동의 선들이 교량처럼 잇는 우주적 구도입니다.',
    whyFamous: '서로 상반되는 두 뜨겁고 차가운 추상의 영적 기운들을 선명하게 부딪히게 만들어, 한 편의 대규모 서사 오케스트라 연주회를 시각적으로 완벽히 수렴했다는 높은 평가를 받습니다.',
    technique: '색채와 심리 주파수: 칸딘스키 특유의 바우하우스 교수법을 녹여내어, 수평과 예각을 날카로운 노란색과 연결하고 둔각과 암청색을 매칭해 인간 영혼의 심오한 울림을 창조해 냈습니다.',
    estimatedValue: 31
  },
  {
    id: 'mondrian_composition',
    title: '빨강, 파랑, 노랑의 구성 (Composition with Red, Blue and Yellow)',
    artist: '피트 몬드리안 (Piet Mondrian)',
    year: '1930년',
    country: '네덜란드',
    category: '추상주의',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a4/Piet_Mondriaan%2C_1930_-_Composition_II_in_Red%2C_Blue%2C_and_Yellow.jpg/387px-Piet_Mondriaan%2C_1930_-_Composition_II_in_Red%2C_Blue%2C_and_Yellow.jpg',
    description: '가장 엄격한 가로 수평선과 세로 수직선의 검은 교차 속에, 오직 완벽한 빨강, 파랑, 노랑 세 가지의 삼원색 면과 무채색의 흰색 사각형 면들로만 구도를 조율한 캔버스입니다.',
    whyFamous: '복잡하고 어지러운 대자연의 사소한 겉모습을 다 벗어 던지고 가장 핵심적인 기하학적 뼈대만 남김으로써, 영원불변한 우주의 가장 절제되고 평온한 황금 비율과 수평적 절대 질서를 구현했습니다.',
    technique: '신조형주의(Neo-Plasticism) 기차식 추상: 곡선과 사선을 엄격하게 거부하고 검은 선의 두께 변화와 삼원색 고유 주파수의 가중치를 시각적인 저울처럼 완벽히 평형을 맞춰내어 우아함을 만듭니다.',
    estimatedValue: 35
  },
  {
    id: 'mondrian_broadway',
    title: '브로드웨이 부기우기 (Broadway Boogie Woogie)',
    artist: '피트 몬드리안 (Piet Mondrian)',
    year: '1943년',
    country: '네덜란드',
    category: '추상주의',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Piet_Mondrian_-_Broadway_Boogie_Woogie_-_MOMA_1943.jpg/443px-Piet_Mondrian_-_Broadway_Boogie_Woogie_-_MOMA_1943.jpg',
    description: '몬드리안이 제2차 세계대전을 피해 미국 뉴욕으로 망명한 뒤, 도심의 바둑판 모양 격자 도로망에서 번쩍이는 형형색색 전등 불빛들과 빠른 템포의 재즈 음악 ‘부기우기’에 매료되어 그린 말기 대표작입니다.',
    whyFamous: '칙칙했던 검은 윤곽선조차 다 없애버리고, 알록달록 깜빡이는 노랑, 파랑, 빨강의 픽셀 점들이 선 위를 요동쳐 흐르게 만들어 대도시의 눈부신 활기와 재즈 리듬의 속도감을 추상화로 정제했습니다.',
    technique: '리듬 픽셀화와 점진적 옵아트: 작은 색채 격자들의 조각들을 촘촘하게 엮어 마치 브로드웨이 거리의 분주한 노란 택시들과 극장가 간판의 깜빡임을 사각 구도 위에 음악처럼 흐르게 만들었습니다.',
    estimatedValue: 32
  },

  // 6. 팝 아트 (Pop Art)
  {
    id: 'warhol_marilyn',
    title: '마릴린 먼로 (Marilyn Diptych)',
    artist: '앤디 워홀 (Andy Warhol)',
    year: '1962년',
    country: '미국',
    category: '팝 아트',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Warhol_Marilyn_Diptych_1962.jpg/400px-Warhol_Marilyn_Diptych_1962.jpg',
    description: '대배우 마릴린 먼로의 요절 직후, 홍보용 흑백 사진을 기계적으로 실크스크린 인쇄하여 한쪽 면은 강렬한 형광 원색들로, 한쪽 면은 잉크가 번져 스러져가는 흑백 무덤처럼 나열한 거대 이중화입니다.',
    whyFamous: '예술품이란 세상에 단 하나뿐인 것이어야 한다는 오랜 귀족적 숭고함을 조롱하고, 대량 복제 공장 이미지를 화가 전유물로 만들어 팝아트를 현대 미술의 완전한 주류로 끌어올린 역사적 기념비입니다.',
    technique: '실크스크린 대량 공장화(The Factory): 실크 스크린 판을 만들어 기계적으로 잉크를 긁어 밀어내며 대규모 공산품 찍듯이 이미지를 인쇄함으로써, 대중적 이미지의 일시적인 가벼운 속성을 역설적으로 강조합니다.',
    estimatedValue: 34
  },
  {
    id: 'warhol_soup',
    title: '캠벨 수프 통조림 (Campbell\'s Soup Cans)',
    artist: '앤디 워홀 (Andy Warhol)',
    year: '1962년',
    country: '미국',
    category: '팝 아트',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Campbell_Soup_Cans_Warhol_1962.jpg/443px-Campbell_Soup_Cans_Warhol_1962.jpg',
    description: '당시 미국인들이 매일 점심으로 가장 싸고 흔하게 사 마시던 가공 식품 캠벨 수프 통조림 32개를, 맛 종류만 다르게 인쇄하여 마치 대형 마트 진열장에 칼같이 나열한 듯 정렬해놓은 캔버스입니다.',
    whyFamous: '"미국 대통령이 마시는 콜라와 길거리의 가난한 부랑자가 마시는 콜라는 완전히 같다"는 말처럼, 소비 자본주의가 빚어낸 민주적인 평등과 대량 생산품의 냉소적인 미학을 갤러리에 그대로 박제했습니다.',
    technique: '기계적 격자 정렬과 중립주의: 화가 특유의 수작업 흔적이나 감정 붓자국을 완벽히 소멸시키고 공학 도안처럼 중립적으로 단순 나열하여 "나는 기계가 되고 싶다"는 워홀의 팝 사상을 투영시켰습니다.',
    estimatedValue: 30
  },
  {
    id: 'lichtenstein_tears',
    title: '행복한 눈물 (Happy Tears)',
    artist: '로이 리히텐슈타인 (Roy Lichtenstein)',
    year: '1964년',
    country: '미국',
    category: '팝 아트',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Roy_Lichtenstein_Happy_Tears_1964.jpg/360px-Roy_Lichtenstein_Happy_Tears_1964.jpg',
    description: '선명한 빨간색 머리의 여성이 무엇에 감격했는지 양손으로 뺨을 감싸 쥔 채 푸른 눈가에 투명한 기쁨의 눈물을 한 방울 흘리는 감정 폭발의 순간을 만화적 구도로 담은 캔버스입니다.',
    whyFamous: '당시 가장 천박하게 무시당하던 주간 만화 인쇄 책자의 한 컷을 거대한 캔버스 예술품으로 대담하게 변환하여, 고급 예술의 편협함에 가운 타격을 준 현대 미술 시장 최고의 팝 아이콘입니다.',
    technique: '벤데이 도트(Benday Dots) 기법: 인쇄기 구멍을 투과해 잉크를 동그랗게 찍는 인쇄 망점 효과를 수작업으로 아크릴과 자를 사용해 동그랗게 그려내고 굵은 검정 외곽선과 병치하여 만화 질감을 극대화했습니다.',
    estimatedValue: 33
  },
  {
    id: 'lichtenstein_car',
    title: '차 안에서 (In the Car)',
    artist: '로이 리히텐슈타인 (Roy Lichtenstein)',
    year: '1963년',
    country: '미국',
    category: '팝 아트',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Lichtenstein_In_The_Car.jpg/443px-Lichtenstein_In_The_Car.jpg',
    description: '호화로운 차 안에 나란히 앉아 속도감을 즐기며 어딘가 냉랭하고 긴장감 넘치는 묘한 침묵의 눈길을 교환하는 한 멋진 남녀의 멜로드라마 만화적 클라이맥스를 담은 수작입니다.',
    whyFamous: '신문의 만화 삽화 수준의 저속한 통속적 문화를 대형 갤러리 캔버스로 승화함으로써 고독, 사랑, 속도 같은 드라마틱한 감정들을 위트 가득하고 세련된 상징 기호로 해체해 인기를 끕니다.',
    technique: '사선 운동감과 평면 장식: 만화 고유의 빠른 속도 표시 빗금 선들과 노랑머리 가발 느낌의 단순 평면 채색을 활용하여, 대단히 장식적이면서도 긴박함이 감도는 인지적 마찰력을 유발합니다.',
    estimatedValue: 31
  },

  // 7. 대지 미술 (Land Art)
  {
    id: 'smithson_spiral',
    title: '나선형 방파제 (Spiral Jetty)',
    artist: '로버트 스미스슨 (Robert Smithson)',
    year: '1970년',
    country: '미국',
    category: '대지 미술',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/84/Spiral-jetty-from-rozel-point.jpg/450px-Spiral-jetty-from-rozel-point.jpg',
    description: '미국 유타주의 황량하고 붉은 소금 사막 호수인 그레이트 솔트 레이크 호숫가에, 주변 사막의 거대한 현무암 돌들과 흙 6,650톤을 중장비로 파내어 총길이 450m의 거대한 나선형 방파제를 구축했습니다.',
    whyFamous: '미술관이라는 실내 온실 사각 프레임을 완전히 탈피하고, 대자연 속에서 호수 수위가 오르내림에 따라 물속에 완전히 잠겼다 드러나며 소금 흰 결정이 퇴적되고 부식되어 영원히 자연과 하나로 풍화되는 시간의 숭고함을 노래합니다.',
    technique: '대규모 지형 조형과 엔트로피 예술: 미술관 매매 가능한 작품 소유를 거부하며, 자연 법칙 중 하나인 사물이 쓸쓸하게 무너져 자연으로 환원되는 엔트로피(Entropy) 법칙을 실제 자연 현장에 구현한 위대한 대지 미술입니다.',
    estimatedValue: 30
  },
  {
    id: 'maria_lightning',
    title: '번개 치는 들판 (The Lightning Field)',
    artist: '월터 드 마리아 (Walter De Maria)',
    year: '1977년',
    country: '미국',
    category: '대지 미술',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/Walter_de_Maria_The_Lightning_Field.jpg/443px-Walter_de_Maria_The_Lightning_Field.jpg',
    description: '미국 뉴멕시코의 매우 메마르고 척박한 사막 한가운데에, 끝부분을 칼날같이 깎아 세운 높이 약 6m의 거대한 스테인리스 스틸 기둥 400개를 격자형 가로세로로 완벽한 수학적 비례 속에 수 킬로미터에 걸쳐 꽂아둔 지대입니다.',
    whyFamous: '자연의 고요함 속에 가끔 몰아치는 천둥 번개 폭풍을 사철 침으로 유인하여, 들판에 엄청난 벼락 불빛들이 기둥에 번뜩 꽂히는 지구와 하늘의 아찔한 대자연의 우주적 퍼포먼스를 그대로 생생한 미술 전시장으로 삼았습니다.',
    technique: '미니멀 아트와 자연 현상의 융합: 가장 인공적인 차가운 메탈 침들과 예측 불가한 자연 최고의 야생 현상인 번개를 고요함 속에서 융합시켜, 감상자에게 거대한 영적인 자연 숭고와 두려움을 선사하는 체험 미술입니다.',
    estimatedValue: 29
  },
  {
    id: 'christo_arc',
    title: '포장된 개선문 (L\'Arc de Triomphe, Wrapped)',
    artist: '크리스토와 잔클로드 (Christo and Jeanne-Claude)',
    year: '2021년',
    country: '프랑스',
    category: '대지 미술',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/Paris_Arc_de_Triomphe_wrapped_September_2021.jpg/360px-Paris_Arc_de_Triomphe_wrapped_September_2021.jpg',
    description: '프랑스 파리의 유서 깊은 거대 랜드마크인 개선문 빌딩 전체를 재활용 가능한 은청색 폴리프로필렌 패브릭 천 25,000평방미터와 붉은색 밧줄 3,000미터로 틈새 하나 없이 선물 상자처럼 꽁꽁 포장해 은폐했던 일시적 조각입니다.',
    whyFamous: '너무 익숙해서 매일 무심코 지나치던 영광의 유서 깊은 역사 유적을 천으로 씌워 일시적으로 가려버림으로써, 역설적으로 그 속에 숨은 개선문의 거대한 형태와 비례, 그리고 가치에 다시 집중하여 바라보게 만드는 감동을 줍니다.',
    technique: '일시적 포장과 환경 생태학: 국가적 허가와 재정적 자립을 위해 일체의 스폰서 없이 자체 드로잉 판매 비용만으로 추진했으며, 수 주 동안만 공개한 후 천을 철저히 재활용하여 자연에 아무런 발자국도 남기지 않은 친환경 예술입니다.',
    estimatedValue: 32
  },
  {
    id: 'heizer_negative',
    title: '더블 네거티브 (Double Negative)',
    artist: '마이클 하이저 (Michael Heizer)',
    year: '1969년',
    country: '미국',
    category: '대지 미술',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Michael_Heizer_Double_Negative_1969.jpg/443px-Michael_Heizer_Double_Negative_1969.jpg',
    description: '미국 네바다 사막 한가운데의 거대한 자연 고원 모퉁이 양편을 대형 다이너마이트와 불도저를 사용해 깊이 15m, 폭 9m로 허공을 향해 길게 깎아냄으로써 무려 24만 톤의 거대한 사막 바위와 모래를 덤프해 비워낸 인공 협곡 조각입니다.',
    whyFamous: '무언가를 단단한 재료로 조각해 캔버스에 세우는 오랜 가산식 조각 관행을 정면으로 격파하고, 대자연의 일부를 거대하게 ‘지워내고 깎아냄(Negative)’으로써 사막의 텅 빈 공간의 깊은 상징적 존재감을 드높였습니다.',
    technique: '무(無)의 조각과 거대 굴착 조각: 인위적으로 무언가를 창조하지 않고, 자연 지형의 거대한 일부분을 협곡 건너편과 일직선으로 완벽하게 파냄으로써 협곡 사이에 흐르는 거대한 사막 바람과 절대적인 고요함을 전시장으로 획득했습니다.',
    estimatedValue: 28
  },

  // 8. 비디오 아트 (Video Art)
  {
    id: 'paik_more',
    title: '다다익선 (The More the Better)',
    artist: '백남준 (Nam June Paik)',
    year: '1988년',
    country: '대한민국',
    category: '비디오 아트',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/The_More_the_Better_Nam_June_Paik_1988.jpg/300px-The_More_the_Better_Nam_June_Paik_1988.jpg',
    description: '경기도 과천 국립현대미술관 나선형 로비 중앙에, 무려 1,003대의 소형 브라운관(CRT) 모니터 TV를 에펠탑 모양의 높이 18.5m 거대 웅장한 타워로 차곡차곡 쌓아 올려 화려한 비디오 영상들을 뿜어내는 백남준 최고의 걸작입니다.',
    whyFamous: '10월 3일 개천절을 상징하는 1,003대의 모니터에 한글, 사물놀이, 서양 무용 등 다양한 영상 콜라주를 재생해, 동양과 서양의 만남과 첨단 기계 문명을 통한 전 인류 지구촌의 신명 나는 대통합과 대소통을 노래한 비디오 기념비입니다.',
    technique: '거대 미디어 타워 축조 및 다채널 싱크 기술: 1,003대의 서로 다른 소형 모니터 화면이 유기적으로 깜빡이도록 영상을 고속 분할 동기화 편집 전송하여, 거대한 불꽃놀이가 기계 속에서 터지는 듯한 시각적 웅장함을 연출했습니다.',
    estimatedValue: 35
  },
  {
    id: 'paik_buddha',
    title: 'TV 부처 (TV Buddha)',
    artist: '백남준 (Nam June Paik)',
    year: '1974년',
    country: '대한민국',
    category: '비디오 아트',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Nam_June_Paik_TV_Buddha_1974.jpg/443px-Nam_June_Paik_TV_Buddha_1974.jpg',
    description: '오래된 동양의 골동품 돌 부처 조각상이 정갈하게 바닥에 정좌한 채 명상에 들어있으나, 그의 바로 앞에 설치된 소형 TV 브라운관 모니터 화면 속에서 실시간으로 전송되는 자기 자신의 굳어있는 얼굴 비디오 영상을 고요히 응시하는 설치미술입니다.',
    whyFamous: '가장 오래된 정신문명인 동양의 불교 선 사상과 가장 차갑고 빠른 현대 정보통신의 서양 문명 비디오 카메라가 서로 무한 피드백을 주고받는 구조를 통해, 고독한 자아 성찰과 주객전도의 현대 사회 미디어를 날카롭게 성찰해 세계적 극찬을 받았습니다.',
    technique: '실시간 폐쇄회로(Closed Circuit TV) 피드백 기법: 부처 바로 위에 비디오카메라를 두어 실시간으로 부처를 촬영하고, 이를 모니터에 직접 피드백 방출하여 관람객조차 부처 뒤에 섰을 때 모니터에 노출되어 작품의 참여자가 되게 만들었습니다.',
    estimatedValue: 32
  },
  {
    id: 'paik_garden',
    title: 'TV 정원 (TV Garden)',
    artist: '백남준 (Nam June Paik)',
    year: '1974년',
    country: '대한민국',
    category: '비디오 아트',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Paik_TV_Garden_1974.jpg/450px-Paik_TV_Garden_1974.jpg',
    description: '푸릇푸릇하게 우거진 거대한 열대식물들이 숨을 쉬며 바닥에 심겨 있는 울창한 정원 수풀 사이사이 바닥에, 수십 대의 CRT TV 브라운관 모니터들을 열매처럼 심어두고 화려하고 신속한 미디어 영상과 대중음악을 고속 방출하는 대형 정원입니다.',
    whyFamous: '차갑고 이성적인 죽어있는 미디어 정보 기계 장치가 살아 숨 쉬는 촉촉한 천연 유기 생태계인 자연 정원과 아무런 위화감 없이 유기적으로 호흡할 수 있음을 보여주어, 현대 첨단 미디어가 자연의 동반자가 될 미래 인류 생태학을 예견했습니다.',
    technique: '자연 오브제와 미디어의 조화 공간 설치: 무거운 전자 모니터들을 식물 이파리와 수풀 속에 비스듬히 누워 조율해 흙 바닥 위에 장착하고, 화려한 컬러 영상 신호가 푸른 이파리들에 신비한 반사 조명을 비추게 만든 공간 연출입니다.',
    estimatedValue: 30
  },
  {
    id: 'paik_highway',
    title: '전자 초고속도로 (Electronic Superhighway)',
    artist: '백남준 (Nam June Paik)',
    year: '1995년',
    country: '대한민국',
    category: '비디오 아트',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Electronic_Superhighway_Nam_June_Paik_1995.jpg/450px-Electronic_Superhighway_Nam_June_Paik_1995.jpg',
    description: '거대한 벽면 위에 형형색색 깜빡이는 네온사인 광섬유 기둥들을 엮어 미국 50개 연방 주 경계 지도를 거대하게 구획하고, 주마다 가득 채워 넣은 총 336대의 비디오 모니터에서 화려하고 경쾌한 각 주의 대표 이미지 비디오들이 춤추는 대작 미디어 벽화입니다.',
    whyFamous: '월드와이드웹(WWW) 인터넷이 보급되기도 전인 1995년에, 이미 전 세계가 전자기 신호망으로 촘촘하고 엄청난 속도로 연결되어 지구촌이 정보를 실시간 교류하는 "초고속 인터넷 시대"가 닥칠 것임을 선구자처럼 정교하게 예고한 미술사의 충격입니다.',
    technique: '다채널 네온 비디오 매핑(Multi-channel Neon Mapping): 네온 전선으로 각 연방 주 경계를 빛내어 지도 프레임을 구축하고, 주마다 어울리는 영화 클립, 민속 댄스, 햄버거 이미지 영상들을 동시 다발적으로 송출해 미국의 자화상을 입체적으로 그려냈습니다.',
    estimatedValue: 34
  }
];

export const AI_OPPONENTS_DATA: AIOpponent[] = [
  {
    id: 'ai_gildong',
    name: '과감한 길동이',
    avatar: '🦁',
    personality: 'AGGRESSIVE',
    personalityName: '불도저 돌격형',
    description: '좋아하는 사조의 미술품을 보면 물러서지 않고 대담하게 많은 토큰을 지릅니다! 화끈한 성격으로 고가 입찰을 선호합니다.',
    color: 'from-red-500 to-orange-500'
  },
  {
    id: 'ai_minsu',
    name: '신중한 민수',
    avatar: '🦉',
    personality: 'CAUTIOUS',
    personalityName: '돌다리 두드리기형',
    description: '실제 감정가와 남은 토큰을 차분히 따지며 가성비 입찰을 추구합니다. 절대 과소비하지 않고 무난히 입찰합니다.',
    color: 'from-blue-500 to-indigo-500'
  },
  {
    id: 'ai_seoyeon',
    name: '예술가 서연이',
    avatar: '🦄',
    personality: 'ART_LOVER',
    personalityName: '예술 감수성 폭발형',
    description: '특히 시각적으로 화려한 인상주의나 예술적인 추상주의, 팝 아트 사조의 작품을 보면 참지 못하고 아낌없이 입찰에 나섭니다.',
    color: 'from-pink-500 to-purple-500'
  },
  {
    id: 'ai_chanwoo',
    name: '야심가 찬우',
    avatar: '🦊',
    personality: 'GREEDY',
    personalityName: '심리전 작전가형',
    description: '다른 플레이어들의 남은 토큰 보유 현황을 감안하며 치밀하게 눈치 싸움을 벌입니다. 때로는 허를 찌르는 깜짝 고가 입찰로 모두를 긴장하게 합니다.',
    color: 'from-emerald-500 to-teal-500'
  }
];
