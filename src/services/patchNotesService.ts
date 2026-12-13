import { signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  auth,
  db,
  googleAuthProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';

export type PatchCategory = 'feature' | 'balance' | 'ui_mobile' | 'fix';

export interface PatchNoteEntry {
  id: string;
  category: PatchCategory;
  text: string;
}

export interface PatchNoteRelease {
  id: string;
  version: string;
  title: string;
  summary: string;
  releaseDate: string;
  isCurrent: boolean;
  isPublished: boolean;
  entries: PatchNoteEntry[];
  publishedAtMs: number;
  updatedAtMs: number;
  updatedBy: string;
  isLocalFallback?: boolean;
}

export interface PatchNoteDraft {
  version: string;
  title: string;
  summary: string;
  releaseDate: string;
  entries: PatchNoteEntry[];
  updatedAtMs?: number;
  updatedBy?: string;
}

export const PATCH_CATEGORY_META: Record<
  PatchCategory,
  { label: string; shortLabel: string; badgeClass: string; dotClass: string }
> = {
  feature: {
    label: 'Novidade',
    shortLabel: 'Novo',
    badgeClass: 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40',
    dotClass: 'bg-emerald-400',
  },
  balance: {
    label: 'Balanceamento',
    shortLabel: 'Balance',
    badgeClass: 'bg-amber-950/80 text-amber-300 border-amber-500/40',
    dotClass: 'bg-amber-400',
  },
  ui_mobile: {
    label: 'Visual & Mobile',
    shortLabel: 'UI / Mobile',
    badgeClass: 'bg-sky-950/80 text-sky-300 border-sky-500/40',
    dotClass: 'bg-sky-400',
  },
  fix: {
    label: 'Correção',
    shortLabel: 'Fix',
    badgeClass: 'bg-rose-950/80 text-rose-300 border-rose-500/40',
    dotClass: 'bg-rose-400',
  },
};

export const PATCH_CATEGORY_ORDER: PatchCategory[] = [
  'feature',
  'balance',
  'ui_mobile',
  'fix',
];

export const VERSION_REGEX = /^[vV]?[0-9]+\.[0-9]+(\.[0-9]+)?(-[a-zA-Z0-9.]+)?$/;

export function parseSemverTuple(version: string): [number, number, number] {
  const cleaned = String(version || '')
    .trim()
    .replace(/^[vV]/, '')
    .split('-')[0];
  const parts = cleaned.split('.').map((p) => Number.parseInt(p, 10));
  return [
    Number.isFinite(parts[0]) ? parts[0] : 0,
    Number.isFinite(parts[1]) ? parts[1] : 0,
    Number.isFinite(parts[2]) ? parts[2] : 0,
  ];
}

export function compareSemverLabels(a: string, b: string): number {
  const va = parseSemverTuple(a);
  const vb = parseSemverTuple(b);
  for (let i = 0; i < 3; i++) {
    if (va[i] !== vb[i]) return va[i] - vb[i];
  }
  return 0;
}

export function getTodayBrDate(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

const V160_PATCH_ENTRIES: PatchNoteEntry[] = [
  // ================= NOVIDADES (12 itens) =================
  {
    id: 'v160_feat_mana_system',
    category: 'feature',
    text: 'Novo sistema de Fractais de Mana para Habilidades: 4 Principais + 2 Reserva (R1–2: 1/0, R3–4: 2/1, R5–6: 3/2, R7+: 4/2). Sobras da Principal fluem para a Reserva; Unidades e Estruturas custam 0 Mana.',
  },
  {
    id: 'v160_feat_mana_costs',
    category: 'feature',
    text: 'Custos de Mana das Habilidades seguem o Tier (T1=1◆ até T5=5◆), habilidades geradas por unidades custam 1◆ e Armas Míticas custam 0◆. A Reserva é consumida antes da Mana Principal.',
  },
  {
    id: 'v160_feat_structures_system',
    category: 'feature',
    text: 'Novo tipo de carta: Estruturas! Ocupam pedestal próprio fora dos 5 espaços de combate (máx. 1 ativa e 1 invocação/rodada, 0 Mana), não atacam/bloqueiam, só sofrem dano de habilidades/área e recebem apenas buffs globais.',
  },
  {
    id: 'v160_feat_florelia',
    category: 'feature',
    text: 'Nova Estrutura T1 Telúrico — Florélia, o Coração da Flora: gera Planta Carnívora (Corrosão 2r) em rodadas de Ataque e Lírio Místico (Regeneração Telúrica) na Defesa. Com a mesa cheia, concede +2 de Poder por planta em campo.',
  },
  {
    id: 'v160_feat_hylz',
    category: 'feature',
    text: 'Nova Estrutura T2 Fogo — Hylz, o Ídolo do Sol: concede Regeneração e +25% de dano a aliados Fogo. Ao ser destruído, detona o Núcleo Solar causando 7 (+35% do Poder) em todos os inimigos e aplicando Queimadura por 2 rodadas.',
  },
  {
    id: 'v160_feat_torre_oder',
    category: 'feature',
    text: 'Nova Estrutura T3 Mágico — Torre de Óder: compartilha dinamicamente 50% do seu Poder com todos os aliados e dispara um raio laser em área (7 + 60% do Poder) em rodadas onde seu lado declara ataque.',
  },
  {
    id: 'v160_feat_forja_primordial',
    category: 'feature',
    text: 'Nova Estrutura T5 Neutro — Forja Primordial: ganha têmpera apenas no início da rodada (3 rodadas/arma), forja no máx. 3 Armas Míticas por partida (3 classes aleatórias escolhidas no modal) e emite Bênção do Ferreiro (+50% valores) na rodada seguinte à 3ª arma.',
  },
  {
    id: 'v160_feat_mythic_weapons_elem',
    category: 'feature',
    text: '10 Armas Míticas (0 Mana, 1 por aliado, com bônus de Afinidade): Lâmina do Sol (Fogo), Tridente da Maré (Água), Alabarda do Inverno (Gelo), Martelo da Raiz (Telúrico · Tenacidade 4r + Escudo 20/+10r) e Lança do Trovão (Elétrico).',
  },
  {
    id: 'v160_feat_mythic_weapons_high',
    category: 'feature',
    text: 'Armas Míticas Arcanas/Supremas: Cajado do Éter (Mágico · -1 Mana), Orbe Estelar (Cósmico · Barreira/2r + Revelar), Espada da Aurora (Divino · Imunidade + Ressurreição/3r), Foice (Sombrio · Crítico/Berserker) e Montante (Neutro · +15/+20 e todos efeitos/4r).',
  },
  {
    id: 'v160_feat_multiclass_skills',
    category: 'feature',
    text: 'Sistema Multiclasse com 7 novas habilidades elementais: Oceânico (Água), Toque Ígneo (Fogo), Estático/Voltáico (Elétrico), Nevasca (Gelo), Força da Natureza (Telúrico), Encantar (Mágico) e Apoteose (Divino). Classes somam bônus aditivos (exceto Cósmico nativo).',
  },
  {
    id: 'v160_feat_new_units_main',
    category: 'feature',
    text: 'Novas unidades adicionadas ao baralho principal: Árbitro do Cósmos (T4 · +2 Recarga, -1 custo Mana e Drenar Éter fugaz), Nelar (T3 Sombrio · Enfraquece área + compra/cópia), Carmen (T1 Sombrio · Imunidade + 20 Escudo) e Kadegron (T1 Mágico · Dragão imune a dano Mágico).',
  },
  {
    id: 'v160_feat_admin_queues_rank',
    category: 'feature',
    text: 'Novo Painel Admin de Filas e Ranqueamento: controle ao vivo da disponibilidade de filas (Ranqueado, Normal, PvIA, Arena de Testes e Tutorial) com aviso de manutenção e teto global de elo mantendo acúmulo de pontos.',
  },

  // ================= BALANCEAMENTO (7 itens) =================
  {
    id: 'v160_bal_unified_hp',
    category: 'balance',
    text: 'Sistema de Vida Unificada: o antigo atributo fixo de Defesa foi removido e consolidado na barra única [Vida | Ataque | Poder]. Toda proteção extra agora opera exclusivamente pela condição ESCUDO.',
  },
  {
    id: 'v160_bal_ten_classes',
    category: 'balance',
    text: 'Recalibração das 10 Classes sob a Vida Unificada: multiplicadores de dano e Vida Extra por Poder revisados para Fogo, Água, Gelo, Telúrico, Elétrico, Mágico, Cósmico (Sapiência + 30% Poder em Vida Extra), Divino, Sombrio e Neutro.',
  },
  {
    id: 'v160_bal_olga_shadow',
    category: 'balance',
    text: 'Olga reformulada para a classe Sombrio (22 Vida · 14 Ataque · 12 Poder) e integrada ao baralho principal: ao entrar Enfraquece o inimigo mais forte (dano > vida) por 2r e detona explosão sombria (75% do Poder) ao atacar alvos Enfraquecidos.',
  },
  {
    id: 'v160_bal_conditions_4groups',
    category: 'balance',
    text: 'Reorganização oficial das Condições em 4 categorias: Efeitos de Combate, Danos Contínuos, Suporte & Proteção (Cura, Regeneração, Escudo, Barreira, Tenacidade, Imunidade e Ressurreição) e Controle & Debuffs.',
  },
  {
    id: 'v160_bal_testing_arena_units',
    category: 'balance',
    text: '6 novas unidades T1 em revisão na Arena de Testes: Nakar (Água · Mana/Recarga), Wolem (Gelo · bônus em Enfraquecidos), Calimar (Gelo · sifão de Mana), Leya (Telúrico · Escudo), Wattax (Elétrico · corrente em 3 alvos) e Syn (Elétrico · +30% dano).',
  },
  {
    id: 'v160_bal_forja_rules',
    category: 'balance',
    text: 'Balanceamento da Forja Primordial: máximo de 3 armas por partida sem repetição de classe, têmpera exclusiva no início da rodada (3 rodadas) e entrega da Bênção do Ferreiro (+50% atributos dos portadores) adiada para a rodada seguinte à 3ª arma.',
  },
  {
    id: 'v160_bal_mana_ring_expansion',
    category: 'balance',
    text: 'Expansão do teto de Mana de Recarga até 10 barras (círculo completo de 360°) via efeitos acumuláveis como Árbitro do Cósmos (+2 permanente) e Nakar (+1 em campo), com redução de custo empilhável com Cajado do Éter Infinito.',
  },

  // ================= VISUAL & MOBILE (8 itens) =================
  {
    id: 'v160_ui_patch_tabs',
    category: 'ui_mobile',
    text: 'Patch Notes reformulado com abas interativas por categoria (Tudo, Novidades, Balanceamento, Visual & Mobile e Correções), contadores em tempo real e filtro também integrado ao editor administrativo.',
  },
  {
    id: 'v160_ui_mana_nexus_ring',
    category: 'ui_mobile',
    text: 'Novo Anel de Fractais de Mana (ManaNexusRing) acoplado ao botão central no desktop e mobile, com pré-visualização instantânea do gasto de Reserva/Principal ao passar o mouse sobre cartas de habilidade.',
  },
  {
    id: 'v160_ui_tutorial_overhaul',
    category: 'ui_mobile',
    text: 'Tutorial Interativo atualizado: Estruturas adicionadas ao popup de tipos de cartas, aviso de custo de Mana nas Habilidades, novo passo dedicado ao Sistema de Fractais de Mana e botão de confirmação manual em cada etapa.',
  },
  {
    id: 'v160_ui_forja_vfx',
    category: 'ui_mobile',
    text: 'Animações cinematográficas e áudio exclusivo da Forja Primordial: pulso de carga de têmpera a cada rodada, conclusão épica da forja, vinculação temática para cada uma das 10 Armas Míticas e explosão dourada da Bênção do Ferreiro.',
  },
  {
    id: 'v160_ui_structures_vfx',
    category: 'ui_mobile',
    text: 'Novas animações de combate e efeitos sonoros exclusivos para Florélia (germinação e mesa cheia), Hylz (detonação solar), Torre de Óder (raio laser arcano), Nelar (eclipse sombrio), Olga (explosão sombria) e Árbitro do Cósmos (Drenar Éter).',
  },
  {
    id: 'v160_ui_karlo_classic_vfx',
    category: 'ui_mobile',
    text: 'Animações modernizadas em cartas clássicas e multiclasse: escalonamento contínuo por Poder em Karlo (com Pináculo Secreto acima de 100 Poder), Mesmerino espelhado, Falanx, Atlaziel, General Bor, Bonetrus, Craff e as 7 habilidades Multiclasse.',
  },
  {
    id: 'v160_ui_forja_modal_art',
    category: 'ui_mobile',
    text: 'Novo modal de escolha de classe da Forja Primordial exibindo as 3 opções sorteadas da partida com atributos base, bônus de Afinidade e artes dedicadas para a Forja e as Armas Míticas.',
  },
  {
    id: 'v160_ui_rules_sandbox_sync',
    category: 'ui_mobile',
    text: 'Manual de Regras, Galeria, Construtor de Baralho e Grimório Sandbox atualizados com suporte completo a Estruturas, filtros, prévia de Fractais de Mana, alternador de Mana livre em testes e guia de Vida Unificada.',
  },

  // ================= CORREÇÕES (5 itens) =================
  {
    id: 'v160_fix_tutorial_back_nav',
    category: 'fix',
    text: 'Corrigida a navegação do botão Voltar no Tutorial Interativo: agora é possível reler cada balão um a um (para trás e para frente) sem reiniciar etapas, perder progresso ou repetir ações já concluídas na mesa.',
  },
  {
    id: 'v160_fix_tutorial_autoskip',
    category: 'fix',
    text: 'Corrigido o avanço automático prematuro dos popups no Tutorial: após concluir uma ação na mesa, o balão permanece visível até o jogador clicar explicitamente em Confirmar e Avançar.',
  },
  {
    id: 'v160_fix_structures_interactions',
    category: 'fix',
    text: 'Corrigidas interações de Estruturas na mesa: isolamento rigoroso do pedestal em relação a ataques diretos, bloqueios, buffs individuais e substituição segura de estrutura ativa.',
  },
  {
    id: 'v160_fix_forja_lifecycle',
    category: 'fix',
    text: 'Corrigido o ciclo de cargas da Forja Primordial para não acumular têmpera fora da virada de rodada, impedir repetição das 3 classes sorteadas e encerrar corretamente a forja após emitir a Bênção do Ferreiro.',
  },
  {
    id: 'v160_fix_mana_turn_sync',
    category: 'fix',
    text: 'Corrigidos cálculos de custo de Mana com reduções ativas (Árbitro do Cósmos e Cajado do Éter Infinito), transbordo de Sobras para a Reserva e atualização instantânea de cartas jogáveis na mão e no modo Guiado PvIA.',
  },
];

export const DEFAULT_INITIAL_PATCH_DRAFT: PatchNoteDraft = {
  version: 'v1.6.0',
  title: 'Fractais de Mana, Estruturas, Forja Primordial, Vida Unificada & Tutorial Reformulado',
  summary:
    'Grande marco sistêmico de Celentia trazendo o novo Sistema de Fractais de Mana para Habilidades, Estruturas com pedestal exclusivo (Florélia, Hylz, Torre de Óder e Forja Primordial com 10 Armas Míticas), Vida Unificada, Multiclasse, Olga Sombria, novas animações, Patch Notes em abas e Tutorial Interativo com confirmação manual.',
  releaseDate: getTodayBrDate(),
  entries: V160_PATCH_ENTRIES,
};

export const DEFAULT_PUBLISHED_FALLBACK: PatchNoteRelease = {
  id: 'bundled-v1-6-0',
  version: DEFAULT_INITIAL_PATCH_DRAFT.version,
  title: DEFAULT_INITIAL_PATCH_DRAFT.title,
  summary: DEFAULT_INITIAL_PATCH_DRAFT.summary,
  releaseDate: DEFAULT_INITIAL_PATCH_DRAFT.releaseDate,
  isCurrent: true,
  isPublished: true,
  entries: V160_PATCH_ENTRIES,
  publishedAtMs: 1797170400000,
  updatedAtMs: 1797170400000,
  updatedBy: 'system',
  isLocalFallback: true,
};

export const DEFAULT_HISTORICAL_FALLBACK_RELEASES: PatchNoteRelease[] = [
  {
    id: 'baseline-v1-5-0',
    version: 'v1.5.0',
    title: 'Tapetes Animados, Novo Modal de Cartas, Padronização & Animações Tier 1',
    summary:
      'Atualização visual e sistêmica trazendo tapetes exclusivos animados, isolamento de baralhos por conta, novo modal expandido de cartas, padronização global de condições, ajustes em Cristalys, Finn e Fanael e animações modernizadas para cartas de Tier 1.',
    releaseDate: '2026',
    isCurrent: false,
    isPublished: true,
    entries: [
      {
        id: 'v150_playmats_animated',
        category: 'feature',
        text: 'Tapetes de arena receberam animações exclusivas e distintas, predominantes no lado do jogador que o equipa, além de novos efeitos rúnicos no Astrolábio Rúnico.',
      },
      {
        id: 'v150_default_playmat_cardback',
        category: 'feature',
        text: 'Adicionados Tapete Padrão e Verso de Carta Inicial sem animações como opções iniciais limpas para todos os duelistas.',
      },
      {
        id: 'v150_card_modal_redesign',
        category: 'ui_mobile',
        text: 'Modal expandido de informações das cartas reformulado com dimensões fixas, abas Descrição/História, alternador direto de nível (Tier 5/6) e barras de Dano e Defesa com fórmula detalhada no hover.',
      },
      {
        id: 'v150_deck_account_isolation',
        category: 'fix',
        text: 'Corrigida falha de sincronização de baralhos entre contas: decks agora são estritamente isolados por conta, iniciando com espaços vazios e apenas o deck padrão selecionado.',
      },
      {
        id: 'v150_conditions_standardization',
        category: 'balance',
        text: 'Padronização global de efeitos de condição entregues entre unidades: regras, rastreamento de origem e visual padrão unificados preservando as animações próprias de cada carta.',
      },
      {
        id: 'v150_cristalys_finn_fanael',
        category: 'balance',
        text: 'Reworks em Cristalys (Cura 2r instantânea + banho mágico), Finn (+1 Vida Máxima/Atual permanente ao atingir o líder) e renomeação de Fanx para Fanael, o Arcanjo com animação angelical.',
      },
      {
        id: 'v150_tier1_vfx',
        category: 'ui_mobile',
        text: 'Animações modernizadas no Tier 1: orbes elementais de Fernando, Glauco, Mara e Nulio; efeitos exclusivos em Celia, Vilma, Gough, Mago Uhr, Philio, Targor, Mipo, Vanusa e Bia.',
      },
    ],
    publishedAtMs: 1794000000000,
    updatedAtMs: 1794000000000,
    updatedBy: 'system',
    isLocalFallback: true,
  },
  {
    id: 'baseline-v1-3-0',
    version: 'v1.3.0',
    title: 'Celentia: Crônicas Celestiais',
    summary:
      'Versão base das notas de atualização com os modos principais de combate, ascensão de Arcanjos e suporte completo para desktop e mobile.',
    releaseDate: '2026',
    isCurrent: false,
    isPublished: true,
    entries: [
      {
        id: 'base_1',
        category: 'feature',
        text: 'Modos Treino contra IA, Duelo Online em Salas Privadas, Modo Ranqueado e Arena de Teste de Cartas disponíveis.',
      },
      {
        id: 'base_2',
        category: 'balance',
        text: 'Sistema completo de Ascensão de Arcanjos, funções alternadas de Atacante/Defensor e habilidades Rápidas, Lentas e Fugazes.',
      },
      {
        id: 'base_3',
        category: 'ui_mobile',
        text: 'Suporte a desktop e dispositivos móveis em modo paisagem com temas visuais configuráveis.',
      },
    ],
    publishedAtMs: 0,
    updatedAtMs: 0,
    updatedBy: 'system',
    isLocalFallback: true,
  },
];

export function isAdminUser(user: User | null | undefined): boolean {
  if (!user || !user.email) return false;
  return user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase() && user.emailVerified === true;
}

export function createNewPatchEntry(category: PatchCategory = 'feature'): PatchNoteEntry {
  const randomSuffix = Math.random().toString(36).slice(2, 8);
  return {
    id: `entry_${Date.now().toString(36)}_${randomSuffix}`,
    category,
    text: '',
  };
}

export function sanitizeEntries(entries: PatchNoteEntry[]): PatchNoteEntry[] {
  const allowedCategories: PatchCategory[] = ['feature', 'balance', 'ui_mobile', 'fix'];
  return entries
    .map((item, idx) => {
      const cleanId = String(item.id || `entry_${idx + 1}`)
        .replace(/[^a-zA-Z0-9_-]/g, '_')
        .slice(0, 64);
      const cleanCategory: PatchCategory = allowedCategories.includes(item.category)
        ? item.category
        : 'feature';
      const cleanText = String(item.text || '').trim().slice(0, 280);
      return {
        id: cleanId || `entry_${idx + 1}`,
        category: cleanCategory,
        text: cleanText,
      };
    })
    .filter((item) => item.text.length > 0)
    .slice(0, 40);
}

export function validatePatchDraft(draft: PatchNoteDraft): string | null {
  const version = draft.version.trim();
  const title = draft.title.trim();
  const summary = draft.summary.trim();
  const releaseDate = draft.releaseDate.trim();
  const entries = sanitizeEntries(draft.entries);

  if (!version || version.length > 24 || !VERSION_REGEX.test(version)) {
    return 'Informe uma versão válida (ex: v1.4.0 ou 1.4.1-beta).';
  }
  if (!title || title.length > 120) {
    return 'O título da atualização é obrigatório (máximo 120 caracteres).';
  }
  if (summary.length > 800) {
    return 'O resumo deve ter no máximo 800 caracteres.';
  }
  if (!releaseDate || releaseDate.length > 32) {
    return 'Informe a data da versão (ex: 21/11/2026).';
  }
  if (entries.length === 0) {
    return 'Adicione pelo menos um item na lista de mudanças.';
  }
  if (entries.length > 40) {
    return 'O limite máximo é de 40 itens por atualização.';
  }
  return null;
}

function timestampToMs(ts: unknown): number {
  if (ts instanceof Timestamp) return ts.toMillis();
  if (ts && typeof ts === 'object' && 'seconds' in ts && typeof (ts as { seconds: number }).seconds === 'number') {
    return (ts as { seconds: number }).seconds * 1000;
  }
  return 0;
}

function parseEntries(raw: unknown): PatchNoteEntry[] {
  if (!Array.isArray(raw)) return [];
  const allowedCategories: PatchCategory[] = ['feature', 'balance', 'ui_mobile', 'fix'];
  return raw
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item, idx) => ({
      id: typeof item.id === 'string' && item.id ? item.id : `entry_${idx}`,
      category: allowedCategories.includes(item.category as PatchCategory)
        ? (item.category as PatchCategory)
        : 'feature',
      text: typeof item.text === 'string' ? item.text : '',
    }))
    .filter((item) => item.text.trim().length > 0);
}

export function subscribePublishedPatchNotes(
  onData: (releases: PatchNoteRelease[]) => void,
  onError?: (errorMessage: string) => void
): Unsubscribe {
  const path = 'patch_notes';
  const q = query(collection(db, path), where('isPublished', '==', true));

  return onSnapshot(
    q,
    (snapshot) => {
      const releases: PatchNoteRelease[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          version: typeof data.version === 'string' ? data.version : 'v1.0.0',
          title: typeof data.title === 'string' ? data.title : 'Atualização Celentia',
          summary: typeof data.summary === 'string' ? data.summary : '',
          releaseDate: typeof data.releaseDate === 'string' ? data.releaseDate : '',
          isCurrent: Boolean(data.isCurrent),
          isPublished: true,
          entries: parseEntries(data.entries),
          publishedAtMs: timestampToMs(data.publishedAt),
          updatedAtMs: timestampToMs(data.updatedAt),
          updatedBy: typeof data.updatedBy === 'string' ? data.updatedBy : '',
        };
      });

      releases.sort((a, b) => {
        if (a.isCurrent !== b.isCurrent) return a.isCurrent ? -1 : 1;
        return b.publishedAtMs - a.publishedAtMs;
      });

      onData(releases);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped.message : 'Erro ao carregar notas de atualização.');
      }
    }
  );
}

export function subscribeAdminDraft(
  isAdmin: boolean,
  onData: (draft: PatchNoteDraft | null) => void,
  onError?: (errorMessage: string) => void
): Unsubscribe {
  if (!isAdmin) {
    return () => {};
  }
  const path = 'patch_drafts/current';
  const draftRef = doc(db, 'patch_drafts', 'current');

  return onSnapshot(
    draftRef,
    (docSnap) => {
      if (!docSnap.exists()) {
        onData(null);
        return;
      }
      const data = docSnap.data();
      onData({
        version: typeof data.version === 'string' ? data.version : DEFAULT_INITIAL_PATCH_DRAFT.version,
        title: typeof data.title === 'string' ? data.title : '',
        summary: typeof data.summary === 'string' ? data.summary : '',
        releaseDate: typeof data.releaseDate === 'string' ? data.releaseDate : getTodayBrDate(),
        entries: parseEntries(data.entries),
        updatedAtMs: timestampToMs(data.updatedAt),
        updatedBy: typeof data.updatedBy === 'string' ? data.updatedBy : undefined,
      });
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped.message : 'Erro ao carregar rascunho privado.');
      }
    }
  );
}

export async function saveAdminDraft(draft: PatchNoteDraft): Promise<void> {
  const user = auth.currentUser;
  if (!isAdminUser(user) || !user) {
    throw new Error('Apenas a conta Google de administrador autorizada pode salvar rascunhos.');
  }

  const validationError = validatePatchDraft(draft);
  if (validationError) {
    throw new Error(validationError);
  }

  const path = 'patch_drafts/current';
  const payload = {
    version: draft.version.trim().slice(0, 24),
    title: draft.title.trim().slice(0, 120),
    summary: draft.summary.trim().slice(0, 800),
    releaseDate: draft.releaseDate.trim().slice(0, 32),
    entries: sanitizeEntries(draft.entries),
    updatedAt: serverTimestamp(),
    updatedBy: user.uid,
  };

  try {
    await setDoc(doc(db, 'patch_drafts', 'current'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

function buildReleaseDocId(version: string): string {
  const slug = version
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  return `rel-${slug || 'patch'}-${Date.now().toString(36)}`;
}

export async function publishDraftAsNewRelease(
  draft: PatchNoteDraft,
  existingReleases: PatchNoteRelease[]
): Promise<string> {
  const user = auth.currentUser;
  if (!isAdminUser(user) || !user) {
    throw new Error('Apenas a conta Google de administrador autorizada pode publicar notas.');
  }

  const validationError = validatePatchDraft(draft);
  if (validationError) {
    throw new Error(validationError);
  }

  const releaseId = buildReleaseDocId(draft.version);
  const cleanEntries = sanitizeEntries(draft.entries);
  const cleanVersion = draft.version.trim().slice(0, 24);
  const cleanTitle = draft.title.trim().slice(0, 120);
  const cleanSummary = draft.summary.trim().slice(0, 800);
  const cleanDate = draft.releaseDate.trim().slice(0, 32);

  try {
    const batch = writeBatch(db);

    for (const rel of existingReleases) {
      if (rel.isCurrent && !rel.isLocalFallback && rel.id !== releaseId) {
        batch.update(doc(db, 'patch_notes', rel.id), {
          isCurrent: false,
          updatedAt: serverTimestamp(),
          updatedBy: user.uid,
        });
      }
    }

    batch.set(doc(db, 'patch_notes', releaseId), {
      version: cleanVersion,
      title: cleanTitle,
      summary: cleanSummary,
      releaseDate: cleanDate,
      isCurrent: true,
      isPublished: true,
      entries: cleanEntries,
      publishedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      updatedBy: user.uid,
    });

    batch.set(doc(db, 'patch_drafts', 'current'), {
      version: cleanVersion,
      title: cleanTitle,
      summary: cleanSummary,
      releaseDate: cleanDate,
      entries: cleanEntries,
      updatedAt: serverTimestamp(),
      updatedBy: user.uid,
    });

    await batch.commit();
    return releaseId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `patch_notes/${releaseId}`);
  }
}

export async function updatePublishedRelease(
  releaseId: string,
  draft: PatchNoteDraft,
  isCurrent: boolean
): Promise<void> {
  const user = auth.currentUser;
  if (!isAdminUser(user) || !user) {
    throw new Error('Apenas o administrador pode editar notas publicadas.');
  }
  const validationError = validatePatchDraft(draft);
  if (validationError) {
    throw new Error(validationError);
  }

  const path = `patch_notes/${releaseId}`;
  try {
    await updateDoc(doc(db, 'patch_notes', releaseId), {
      version: draft.version.trim().slice(0, 24),
      title: draft.title.trim().slice(0, 120),
      summary: draft.summary.trim().slice(0, 800),
      releaseDate: draft.releaseDate.trim().slice(0, 32),
      isCurrent,
      entries: sanitizeEntries(draft.entries),
      updatedAt: serverTimestamp(),
      updatedBy: user.uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deletePublishedRelease(releaseId: string): Promise<void> {
  const user = auth.currentUser;
  if (!isAdminUser(user) || !user) {
    throw new Error('Apenas o administrador pode remover notas publicadas.');
  }
  const path = `patch_notes/${releaseId}`;
  try {
    await deleteDoc(doc(db, 'patch_notes', releaseId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function signInAdminWithGoogle(): Promise<User> {
  googleAuthProvider.setCustomParameters({ prompt: 'select_account' });
  const result = await signInWithPopup(auth, googleAuthProvider);
  return result.user;
}

export async function signOutFirebaseAdmin(): Promise<void> {
  await signOut(auth);
}
