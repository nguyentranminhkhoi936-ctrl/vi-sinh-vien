/* =========================================================================
   PET SYSTEM — 6 Evolving Financial Companion Pets (XP & Level-Up Engine)
   ========================================================================= */
const PetService = (function () {
  'use strict';

  const PET_CATALOG = [
    {
      id: 'kitsune',
      name: 'Cáo Tuyết Cửu Vĩ',
      element: 'Băng Linh',
      accent: '#38BDF8',
      glow: 'rgba(56, 189, 248, 0.35)',
      stages: [
        { stage: 1, minLevel: 1, title: 'Tiểu Cáo Tuyết', desc: 'Cáo con trắng muốt mới nở, thích nghe tiếng ting ting ghi chép.' },
        { stage: 2, minLevel: 3, title: 'Bạch Hồ Linh', desc: 'Đã mọc 3 đuôi băng lấp lánh, luôn nhắc bạn chia đủ 6 hũ.' },
        { stage: 3, minLevel: 6, title: 'Lục Vĩ Hàn Băng', desc: 'Sở hữu vương miện băng nhỏ, bảo vệ hũ Tiết kiệm khỏi cám dỗ.' },
        { stage: 4, minLevel: 10, title: 'Cửu Vĩ Băng Thần', desc: 'Hình thái tối thượng 9 đuôi phát sáng cầu vồng cực quang!' },
      ],
    },
    {
      id: 'neko',
      name: 'Mèo Thần Tài',
      element: 'Chiêu Tài',
      accent: '#F59E0B',
      glow: 'rgba(245, 158, 11, 0.35)',
      stages: [
        { stage: 1, minLevel: 1, title: 'Mèo Con May Mắn', desc: 'Chú mèo nhỏ ôm đồng xu vàng, tập vẫy tay gọi học bổng.' },
        { stage: 2, minLevel: 3, title: 'Mèo Chiêu Tài', desc: 'Đeo chuông vàng leng keng, giúp bạn giữ chuỗi ghi chép mỗi ngày.' },
        { stage: 3, minLevel: 6, title: 'Hoàng Kim Miêu', desc: 'Toàn thân ánh kim rực rỡ, chuyên gia cân đối 5 hũ chi tiêu.' },
        { stage: 4, minLevel: 10, title: 'Thần Tài Đại Đế', desc: 'Hào quang phú quý tối thượng, bảo chứng tự do tài chính!' },
      ],
    },
    {
      id: 'dragon',
      name: 'Rồng Kho Báu',
      element: 'Hỏa Kim',
      accent: '#EF4444',
      glow: 'rgba(239, 68, 68, 0.35)',
      stages: [
        { stage: 1, minLevel: 1, title: 'Trứng Rồng Vàng', desc: 'Quả trứng rồng ấm nóng đang rung lắc chờ từng giao dịch đầu tiên.' },
        { stage: 2, minLevel: 3, title: 'Ấu Long Nhỏ', desc: 'Rồng con biết phun tia lửa nhỏ xua tan thói quen mua bốc đồng.' },
        { stage: 3, minLevel: 6, title: 'Hỏa Long Hộ Quỹ', desc: 'Sải cánh bảo vệ hũ LTSS và FFA vững chắc như kho báu.' },
        { stage: 4, minLevel: 10, title: 'Kim Long Chí Tôn', desc: 'Thần long huyền thoại canh giữ toàn bộ gia tài sinh viên!' },
      ],
    },
    {
      id: 'owl',
      name: 'Cú Thông Thái',
      element: 'Tinh Tú',
      accent: '#8B5CF6',
      glow: 'rgba(139, 92, 246, 0.35)',
      stages: [
        { stage: 1, minLevel: 1, title: 'Cú Non Hiếu Học', desc: 'Chú cú bé xíu đeo kính cận, rất mê hũ Giáo dục (EDU).' },
        { stage: 2, minLevel: 3, title: 'Cú Học Giả', desc: 'Đội mũ tốt nghiệp nhỏ, phân tích chi tiêu sắc bén từng đồng.' },
        { stage: 3, minLevel: 6, title: 'Cú Tinh Tú', desc: 'Đôi cánh phủ bụi sao đêm, dự báo ngày hết tiền siêu chuẩn.' },
        { stage: 4, minLevel: 10, title: 'Hiền Triết Ngân Hà', desc: 'Bậc thầy tài chính vũ trụ với vòng hào quang tri thức!' },
      ],
    },
    {
      id: 'shiba',
      name: 'Shiba Giữ Ví',
      element: 'Trung Thành',
      accent: '#F97316',
      glow: 'rgba(249, 115, 22, 0.35)',
      stages: [
        { stage: 1, minLevel: 1, title: 'Cún Shiba Nhí', desc: 'Chú cún má phúng phính vui vẻ vẫy đuôi mỗi khi bạn mở app.' },
        { stage: 2, minLevel: 3, title: 'Shiba Canh Quỹ', desc: 'Đeo khăn quàng đỏ siêu ngầu, luôn trông chừng hạn mức hôm nay.' },
        { stage: 3, minLevel: 6, title: 'Đại Tướng Shiba', desc: 'Khoác áo choàng anh hùng, chặn đứng đơn hàng đêm khuya.' },
        { stage: 4, minLevel: 10, title: 'Shiba Đế Vương', desc: 'Đội vương miện hoàng gia — biểu tượng kỷ luật tài chính!' },
      ],
    },
    {
      id: 'bunny',
      name: 'Thỏ Ngọc Tiết Kiệm',
      element: 'Nguyệt Quế',
      accent: '#EC4899',
      glow: 'rgba(236, 72, 153, 0.35)',
      stages: [
        { stage: 1, minLevel: 1, title: 'Thỏ Bông Nhỏ', desc: 'Bé thỏ hồng mềm mại thích gom từng đồng lẻ vào hũ tiết kiệm.' },
        { stage: 2, minLevel: 3, title: 'Thỏ Ngọc Chăm Chỉ', desc: 'Ôm củ cà rốt pha lê, tiếp thêm động lực ghi chép mỗi tối.' },
        { stage: 3, minLevel: 6, title: 'Thỏ Nguyệt Quế', desc: 'Tỏa ánh trăng dịu nhẹ, giúp tâm lý chi tiêu luôn cân bằng.' },
        { stage: 4, minLevel: 10, title: 'Ngọc Thố Tiên Linh', desc: 'Tiên thỏ ánh hồng huyền ảo với đôi cánh pha lê lấp lánh!' },
      ],
    },
  ];

  function createDefaultPetState() {
    return {
      petId: 'kitsune',
      nickname: '',
      xp: 0,
      level: 1,
      totalFeeds: 0,
      lastFedDate: '',
    };
  }

  function getPetDef(petId) {
    return PET_CATALOG.find(p => p.id === petId) || PET_CATALOG[0];
  }

  function xpForNextLevel(level) {
    const lv = Math.max(1, Math.round(Number(level) || 1));
    return 100 + (lv - 1) * 50;
  }

  function getEvolutionStage(petId, level) {
    const def = getPetDef(petId);
    const lv = Math.max(1, Math.round(Number(level) || 1));
    let current = def.stages[0];
    for (const s of def.stages) {
      if (lv >= s.minLevel) current = s;
    }
    return current;
  }

  function feedPet(petState, baseXp = 25, todayKey = '') {
    const p = petState || createDefaultPetState();
    const prevLevel = p.level || 1;
    const prevStage = getEvolutionStage(p.petId, prevLevel).stage;

    let bonus = 0;
    if (todayKey && p.lastFedDate !== todayKey) {
      bonus = 15; // First log of the day bonus
      p.lastFedDate = todayKey;
    }
    const gained = Math.max(1, Math.round(baseXp + bonus));
    p.xp = (Number(p.xp) || 0) + gained;
    p.totalFeeds = (Number(p.totalFeeds) || 0) + 1;

    let leveledUp = false;
    while (p.xp >= xpForNextLevel(p.level)) {
      p.xp -= xpForNextLevel(p.level);
      p.level += 1;
      leveledUp = true;
    }

    const newStageObj = getEvolutionStage(p.petId, p.level);
    const evolved = newStageObj.stage > prevStage;

    return {
      pet: p,
      gained,
      dailyBonus: bonus > 0,
      leveledUp,
      evolved,
      stage: newStageObj,
    };
  }

  // Crisp bespoke evolving SVG artwork for all 6 pets across Stages 1..4
  function renderPetSvg(petId, stage = 1, size = 76) {
    const s = Math.max(1, Math.min(4, Number(stage) || 1));
    const aura = s >= 4
      ? `<circle cx="50" cy="52" r="44" fill="none" stroke="url(#petAura_${petId})" stroke-width="2.5" stroke-dasharray="5 4" opacity="0.85"/>`
      : (s >= 3 ? `<circle cx="50" cy="52" r="41" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 4" opacity="0.35"/>` : '');
    const crown = s >= 3
      ? `<path d="M38 22 L42 13 L50 18 L58 13 L62 22 Z" fill="${s >= 4 ? '#FBBF24' : '#93C5FD'}" stroke="#1E293B" stroke-width="1.6" stroke-linejoin="round"/>`
      : '';
    const sparkles = s >= 2
      ? `<g fill="#FDE047"><circle cx="17" cy="24" r="${s >= 4 ? 3 : 2}"/><circle cx="84" cy="22" r="${s >= 3 ? 2.8 : 1.8}"/>${s >= 4 ? '<circle cx="82" cy="76" r="2.5"/><circle cx="18" cy="74" r="2.2"/>' : ''}</g>`
      : '';

    const bodies = {
      kitsune: `
        <defs><linearGradient id="petAura_kitsune" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38BDF8"/><stop offset="50%" stop-color="#A855F7"/><stop offset="100%" stop-color="#F472B6"/></linearGradient></defs>
        ${aura}
        <!-- Tails evolve with stage -->
        <path d="M62 72 C84 72 90 48 76 38 C72 52 66 56 58 64 Z" fill="#E0F2FE" stroke="#38BDF8" stroke-width="2"/>
        ${s >= 2 ? '<path d="M66 74 C90 66 94 38 78 28 C78 44 72 54 62 66 Z" fill="#BAE6FD" stroke="#38BDF8" stroke-width="1.8"/>' : ''}
        ${s >= 3 ? '<path d="M36 72 C14 68 10 44 24 34 C24 48 30 56 40 64 Z" fill="#E0F2FE" stroke="#818CF8" stroke-width="1.8"/>' : ''}
        ${s >= 4 ? '<path d="M30 74 C8 60 12 30 28 24 C26 40 30 52 38 64 Z" fill="#F5D0FE" stroke="#A855F7" stroke-width="1.8"/>' : ''}
        <!-- Body -->
        <ellipse cx="48" cy="72" rx="18" ry="14" fill="#F8FAFC" stroke="#334155" stroke-width="2"/>
        <!-- Ears -->
        <path d="M32 38 L28 18 L44 28 Z" fill="#F8FAFC" stroke="#334155" stroke-width="2" stroke-linejoin="round"/>
        <path d="M33 34 L31 23 L40 29 Z" fill="#BAE6FD"/>
        <path d="M64 38 L68 18 L52 28 Z" fill="#F8FAFC" stroke="#334155" stroke-width="2" stroke-linejoin="round"/>
        <path d="M63 34 L65 23 L56 29 Z" fill="#BAE6FD"/>
        <!-- Head -->
        <ellipse cx="48" cy="46" rx="20" ry="17" fill="#FFFFFF" stroke="#334155" stroke-width="2"/>
        <!-- Eyes & Nose -->
        <circle cx="40" cy="46" r="3.2" fill="#0284C7"/><circle cx="41" cy="44.8" r="1.1" fill="#FFF"/>
        <circle cx="56" cy="46" r="3.2" fill="#0284C7"/><circle cx="57" cy="44.8" r="1.1" fill="#FFF"/>
        <polygon points="46,51 50,51 48,54" fill="#334155"/>
        <path d="M44 55 Q48 58 52 55" fill="none" stroke="#334155" stroke-width="1.6" stroke-linecap="round"/>
        <!-- Chest Gem -->
        <polygon points="48,64 53,70 48,76 43,70" fill="#38BDF8" stroke="#0284C7" stroke-width="1.2"/>
        ${crown}${sparkles}`,

      neko: `
        <defs><linearGradient id="petAura_neko" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#F59E0B"/><stop offset="100%" stop-color="#EF4444"/></linearGradient></defs>
        ${aura}
        <!-- Body -->
        <ellipse cx="50" cy="70" rx="22" ry="17" fill="${s >= 3 ? '#FEF3C7' : '#FFFBEB'}" stroke="#334155" stroke-width="2"/>
        <!-- Raised Lucky Paw -->
        <ellipse cx="72" cy="52" rx="6" ry="10" transform="rotate(15 72 52)" fill="#FFFBEB" stroke="#334155" stroke-width="2"/>
        <!-- Ears -->
        <path d="M31 38 L27 20 L43 29 Z" fill="#FFFBEB" stroke="#334155" stroke-width="2"/><path d="M32 34 L30 24 L39 29 Z" fill="#FDA4AF"/>
        <path d="M69 38 L73 20 L57 29 Z" fill="#FFFBEB" stroke="#334155" stroke-width="2"/><path d="M68 34 L70 24 L61 29 Z" fill="#FDA4AF"/>
        <!-- Head -->
        <ellipse cx="50" cy="45" rx="21" ry="17" fill="${s >= 3 ? '#FEF3C7' : '#FFFFFF'}" stroke="#334155" stroke-width="2"/>
        <!-- Happy Eyes -->
        <path d="M37 45 Q41 40 45 45" fill="none" stroke="#1E293B" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M55 45 Q59 40 63 45" fill="none" stroke="#1E293B" stroke-width="2.2" stroke-linecap="round"/>
        <ellipse cx="35" cy="50" rx="3.2" ry="2" fill="#FDA4AF" opacity="0.7"/>
        <ellipse cx="65" cy="50" rx="3.2" ry="2" fill="#FDA4AF" opacity="0.7"/>
        <path d="M46 50 Q50 54 54 50" fill="none" stroke="#1E293B" stroke-width="1.8" stroke-linecap="round"/>
        <!-- Red Collar + Gold Coin -->
        <path d="M34 60 Q50 66 66 60" fill="none" stroke="#EF4444" stroke-width="4" stroke-linecap="round"/>
        <circle cx="50" cy="70" r="${s >= 2 ? 8 : 6}" fill="#FBBF24" stroke="#B45309" stroke-width="1.8"/>
        <rect x="47.5" y="67.5" width="5" height="5" fill="#FFFBEB" stroke="#B45309" stroke-width="1"/>
        ${crown}${sparkles}`,

      dragon: `
        <defs><linearGradient id="petAura_dragon" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#F97316"/><stop offset="100%" stop-color="#EAB308"/></linearGradient></defs>
        ${aura}
        ${s === 1 ? `
          <!-- Stage 1: Golden Dragon Egg -->
          <ellipse cx="50" cy="56" rx="22" ry="28" fill="#FEF3C7" stroke="#B45309" stroke-width="2.4"/>
          <path d="M32 50 L42 44 L50 54 L60 44 L68 52" fill="none" stroke="#F59E0B" stroke-width="2.5" stroke-linejoin="round"/>
          <circle cx="42" cy="66" r="4" fill="#F97316" opacity="0.7"/><circle cx="58" cy="62" r="3" fill="#EF4444" opacity="0.7"/>
        ` : `
          <!-- Wings -->
          <path d="M30 62 L12 44 L22 68 Z" fill="#F97316" stroke="#7C2D12" stroke-width="1.8"/>
          <path d="M70 62 L88 44 L78 68 Z" fill="#F97316" stroke="#7C2D12" stroke-width="1.8"/>
          <!-- Body -->
          <ellipse cx="50" cy="70" rx="19" ry="16" fill="${s >= 4 ? '#FBBF24' : '#EF4444'}" stroke="#7C2D12" stroke-width="2"/>
          <ellipse cx="50" cy="73" rx="11" ry="10" fill="#FEF08A"/>
          <!-- Horns -->
          <path d="M37 32 L30 16 L43 27 Z" fill="#FBBF24" stroke="#7C2D12" stroke-width="1.8"/>
          <path d="M63 32 L70 16 L57 27 Z" fill="#FBBF24" stroke="#7C2D12" stroke-width="1.8"/>
          <!-- Head -->
          <ellipse cx="50" cy="46" rx="20" ry="16" fill="${s >= 4 ? '#F59E0B' : '#EF4444'}" stroke="#7C2D12" stroke-width="2"/>
          <circle cx="42" cy="45" r="3.2" fill="#FEF08A"/><circle cx="42.5" cy="45" r="1.6" fill="#1E293B"/>
          <circle cx="58" cy="45" r="3.2" fill="#FEF08A"/><circle cx="58.5" cy="45" r="1.6" fill="#1E293B"/>
          <path d="M44 54 Q50 57 56 54" fill="none" stroke="#7C2D12" stroke-width="1.8" stroke-linecap="round"/>
        `}
        ${crown}${sparkles}`,

      owl: `
        <defs><linearGradient id="petAura_owl" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#8B5CF6"/><stop offset="100%" stop-color="#38BDF8"/></linearGradient></defs>
        ${aura}
        <!-- Body -->
        <ellipse cx="50" cy="58" rx="24" ry="26" fill="${s >= 3 ? '#6D28D9' : '#8B5CF6'}" stroke="#1E1B4B" stroke-width="2"/>
        <ellipse cx="50" cy="68" rx="14" ry="14" fill="#EDE9FE"/>
        <!-- Ear tufts -->
        <path d="M32 36 L26 22 L42 30 Z" fill="#7C3AED" stroke="#1E1B4B" stroke-width="2"/>
        <path d="M68 36 L74 22 L58 30 Z" fill="#7C3AED" stroke="#1E1B4B" stroke-width="2"/>
        <!-- Big Wise Eyes + Glasses -->
        <circle cx="40" cy="46" r="9" fill="#FFFFFF" stroke="#1E1B4B" stroke-width="2"/>
        <circle cx="60" cy="46" r="9" fill="#FFFFFF" stroke="#1E1B4B" stroke-width="2"/>
        <line x1="49" y1="46" x2="51" y2="46" stroke="#1E1B4B" stroke-width="2"/>
        <circle cx="40" cy="46" r="4" fill="#1E1B4B"/><circle cx="41.5" cy="44.5" r="1.4" fill="#FFF"/>
        <circle cx="60" cy="46" r="4" fill="#1E1B4B"/><circle cx="61.5" cy="44.5" r="1.4" fill="#FFF"/>
        <!-- Beak -->
        <polygon points="46,53 54,53 50,59" fill="#F59E0B" stroke="#92400E" stroke-width="1.4"/>
        ${s >= 2 ? '<polygon points="32,26 50,18 68,26 50,33" fill="#1E293B" stroke="#FBBF24" stroke-width="1.5"/>' : ''}
        ${sparkles}`,

      shiba: `
        <defs><linearGradient id="petAura_shiba" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#F97316"/><stop offset="100%" stop-color="#FACC15"/></linearGradient></defs>
        ${aura}
        <!-- Body -->
        <ellipse cx="50" cy="71" rx="20" ry="15" fill="#FB923C" stroke="#431407" stroke-width="2"/>
        <ellipse cx="50" cy="74" rx="12" ry="10" fill="#FFF7ED"/>
        <!-- Ears -->
        <path d="M31 38 L27 20 L43 29 Z" fill="#FB923C" stroke="#431407" stroke-width="2"/>
        <path d="M69 38 L73 20 L57 29 Z" fill="#FB923C" stroke="#431407" stroke-width="2"/>
        <!-- Head -->
        <ellipse cx="50" cy="46" rx="22" ry="18" fill="#FB923C" stroke="#431407" stroke-width="2"/>
        <!-- Cream Cheeks -->
        <path d="M30 49 Q50 42 70 49 Q70 64 50 64 Q30 64 30 49 Z" fill="#FFF7ED"/>
        <!-- Eyebrows & Eyes -->
        <ellipse cx="42" cy="39" rx="2.5" ry="1.4" fill="#FFF7ED"/>
        <ellipse cx="58" cy="39" rx="2.5" ry="1.4" fill="#FFF7ED"/>
        <circle cx="41" cy="45" r="3" fill="#1E293B"/><circle cx="42" cy="44" r="1" fill="#FFF"/>
        <circle cx="59" cy="45" r="3" fill="#1E293B"/><circle cx="60" cy="44" r="1" fill="#FFF"/>
        <ellipse cx="50" cy="51" rx="3.2" ry="2.2" fill="#1E293B"/>
        <path d="M45 55 Q50 59 55 55" fill="none" stroke="#1E293B" stroke-width="1.8" stroke-linecap="round"/>
        ${s >= 2 ? '<path d="M34 62 Q50 69 66 62 L60 72 Q50 76 40 72 Z" fill="#EF4444" stroke="#7F1D1D" stroke-width="1.5"/>' : ''}
        ${crown}${sparkles}`,

      bunny: `
        <defs><linearGradient id="petAura_bunny" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#EC4899"/><stop offset="100%" stop-color="#A855F7"/></linearGradient></defs>
        ${aura}
        <!-- Long Ears -->
        <ellipse cx="39" cy="24" rx="6.5" ry="17" transform="rotate(-10 39 24)" fill="#FCE7F3" stroke="#831843" stroke-width="2"/>
        <ellipse cx="39" cy="25" rx="3.2" ry="11" transform="rotate(-10 39 25)" fill="#F9A8D4"/>
        <ellipse cx="61" cy="24" rx="6.5" ry="17" transform="rotate(10 61 24)" fill="#FCE7F3" stroke="#831843" stroke-width="2"/>
        <ellipse cx="61" cy="25" rx="3.2" ry="11" transform="rotate(10 61 25)" fill="#F9A8D4"/>
        <!-- Body -->
        <ellipse cx="50" cy="72" rx="19" ry="15" fill="#FDF2F8" stroke="#831843" stroke-width="2"/>
        <!-- Head -->
        <ellipse cx="50" cy="49" rx="20" ry="16" fill="#FFFFFF" stroke="#831843" stroke-width="2"/>
        <circle cx="42" cy="48" r="3" fill="#831843"/><circle cx="43" cy="47" r="1" fill="#FFF"/>
        <circle cx="58" cy="48" r="3" fill="#831843"/><circle cx="59" cy="47" r="1" fill="#FFF"/>
        <ellipse cx="36" cy="53" rx="3.5" ry="2" fill="#F472B6" opacity="0.6"/>
        <ellipse cx="64" cy="53" rx="3.5" ry="2" fill="#F472B6" opacity="0.6"/>
        <path d="M47 53 L50 56 L53 53" fill="none" stroke="#831843" stroke-width="1.6" stroke-linecap="round"/>
        ${s >= 2 ? '<circle cx="50" cy="72" r="6" fill="#F472B6" stroke="#BE185D" stroke-width="1.5"/>' : ''}
        ${crown}${sparkles}`,
    };

    return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" class="pet-float shrink-0" aria-label="${petId}">${bodies[petId] || bodies.kitsune}</svg>`;
  }

  return {
    PET_CATALOG,
    createDefaultPetState,
    getPetDef,
    xpForNextLevel,
    getEvolutionStage,
    feedPet,
    renderPetSvg,
  };
})();

// Global UI Modal to view evolution path, rename & switch among all 6 pets
function openPetStudioModal() {
  if (!state.pet) state.pet = PetService.createDefaultPetState();
  const curDef = PetService.getPetDef(state.pet.petId);
  const curStage = PetService.getEvolutionStage(state.pet.petId, state.pet.level);
  const nextXp = PetService.xpForNextLevel(state.pet.level);
  const pct = Math.min(100, Math.round((state.pet.xp / nextXp) * 100));

  const html = `
    <div class="flex items-center justify-between mb-4">
      <div>
        <h2 class="text-base font-bold">Thú cưng Đồng hành (6 Loài Tiến hóa)</h2>
        <p class="text-[11px] text-[var(--text-secondary)]">Mỗi lần ghi thu/chi sẽ tự động cho thú cưng ăn +25 XP (+15 XP lần đầu mỗi ngày).</p>
      </div>
      <button id="m-close" class="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)] text-[var(--text-muted)]"><i data-lucide="x" class="w-4 h-4"></i></button>
    </div>

    <!-- Active Pet Banner -->
    <div class="p-4 rounded-2xl surface-subtle flex flex-col sm:flex-row items-center gap-4 mb-4">
      <div class="w-24 h-24 rounded-2xl surface-card flex items-center justify-center shrink-0" style="box-shadow: 0 0 24px ${curDef.glow};">
        ${PetService.renderPetSvg(curDef.id, curStage.stage, 84)}
      </div>
      <div class="flex-1 text-center sm:text-left min-w-0 w-full">
        <div class="flex flex-wrap items-center justify-center sm:justify-start gap-2">
          <span class="text-sm font-extrabold">${escapeHtml(state.pet.nickname || curStage.title)}</span>
          <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-600 text-white tnum">Lv.${state.pet.level} · Bậc ${curStage.stage}/4</span>
        </div>
        <p class="text-xs text-[var(--text-secondary)] mt-1">${escapeHtml(curStage.desc)}</p>
        <div class="mt-2.5">
          <div class="flex justify-between text-[11px] text-[var(--text-muted)] mb-1 tnum">
            <span>Kinh nghiệm (XP)</span>
            <span>${state.pet.xp} / ${nextXp} XP (${pct}%)</span>
          </div>
          <div class="h-2 w-full rounded-full overflow-hidden">
            <div class="progress-fill h-full rounded-full bg-indigo-500" style="width:${pct}%"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Evolution Roadmap of Active Pet -->
    <div class="mb-4">
      <div class="text-xs font-bold mb-2">Lộ trình tiến hóa — ${escapeHtml(curDef.name)}</div>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
        ${curDef.stages.map(st => {
          const unlocked = state.pet.level >= st.minLevel;
          return `
            <div class="p-2.5 rounded-xl text-center ${unlocked ? 'surface-card' : 'surface-subtle opacity-60'}">
              <div class="flex justify-center">${PetService.renderPetSvg(curDef.id, st.stage, 48)}</div>
              <div class="text-[11px] font-bold mt-1 truncate">${escapeHtml(st.title)}</div>
              <div class="text-[10px] text-[var(--text-muted)] tnum">Từ Lv.${st.minLevel}</div>
            </div>
          `;
        }).join('')}
      </div>
    </div>

    <!-- Choose 1 of 6 Pets -->
    <div class="mb-4">
      <div class="text-xs font-bold mb-2">Chọn thú cưng đồng hành (giữ nguyên cấp độ & XP)</div>
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        ${PetService.PET_CATALOG.map(p => {
          const selected = p.id === state.pet.petId;
          const st = PetService.getEvolutionStage(p.id, state.pet.level);
          return `
            <button type="button" data-pick-pet="${p.id}" class="p-3 rounded-2xl text-left flex items-center gap-2.5 transition ${selected ? 'surface-card ring-2 ring-violet-500' : 'surface-subtle'}">
              ${PetService.renderPetSvg(p.id, st.stage, 42)}
              <div class="min-w-0">
                <div class="text-xs font-bold truncate">${escapeHtml(p.name)}</div>
                <div class="text-[10px] text-[var(--text-muted)] truncate">${escapeHtml(p.element)}</div>
              </div>
            </button>
          `;
        }).join('')}
      </div>
    </div>

    <!-- Nickname -->
    <form id="pet-nick-form" class="flex items-center gap-2">
      <input id="pet-nick-inp" type="text" maxlength="24" value="${escapeHtml(state.pet.nickname || '')}" placeholder="Đặt biệt danh cho thú cưng..." class="flex-1 px-3 py-2 rounded-xl text-xs outline-none" />
      <button type="submit" class="px-4 py-2 rounded-full text-xs font-semibold bg-indigo-600 text-white shrink-0">Lưu tên</button>
    </form>
  `;

  openModal(html, (box) => {
    box.querySelector('#m-close').onclick = closeModal;
    box.querySelectorAll('[data-pick-pet]').forEach(btn => {
      btn.onclick = () => {
        state.pet.petId = btn.dataset.pickPet;
        saveState();
        if (typeof SoundEngine !== 'undefined') SoundEngine.playPetFeed();
        openPetStudioModal();
        render();
      };
    });
    box.querySelector('#pet-nick-form').onsubmit = (e) => {
      e.preventDefault();
      state.pet.nickname = box.querySelector('#pet-nick-inp').value.trim().slice(0, 24);
      saveState();
      if (typeof SoundEngine !== 'undefined') SoundEngine.playPetFeed();
      showToast('Đã cập nhật biệt danh thú cưng!', 'success');
      closeModal();
      render();
    };
  });
}
