import type { Course, FlatLesson, Lesson, Module, Quiz, Review } from './types';

// Curated Unsplash sets por tema (IDs verificados). Capas de cursos mostram
// ensino online, estudo, laptop+livros — imagens relevantes ao tema educacional.
const LMS_EDU_IDS: string[] = ['1580582932707-520aed937b7b', '1503676260728-1c00da094a0b', '1497633762265-9d179a990aa6', '1588072432836-e10032774350', '1509062522246-3755977927d7', '1546410531-bb4caa6b424d', '1456513080510-7bf3a84b82f8', '1434030216411-0b793f4b4173', '1516979187457-637abb4f9353', '1610484826967-09c5720778c7', '1501504905252-473c47e087f8', '1606761568499-6d2451b23c66'];
function lmsHash(s: string): number { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }

/** Cover image for a course (Unsplash curated, seeded by slug). */
export function courseCover(slug: string, w = 640, h = 400): string {
  const id = LMS_EDU_IDS[lmsHash(`lms-${slug}`) % LMS_EDU_IDS.length];
  return `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=70&auto=format`;
}

/** A public sample video used by the lesson player placeholder. */
export const SAMPLE_VIDEO =
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';

const reviewPool: Review[] = [
  { author: 'Marina S.', rating: 5, date: '2026-04-18', comment: 'Conteúdo muito bem estruturado e didático. Aprendi muito mais do que esperava!' },
  { author: 'Pedro H.', rating: 5, date: '2026-04-02', comment: 'O instrutor explica de forma clara e os exercícios são ótimos para fixar.' },
  { author: 'Larissa M.', rating: 4, date: '2026-03-21', comment: 'Excelente curso, só senti falta de mais exemplos práticos no final.' },
  { author: 'Thiago R.', rating: 5, date: '2026-03-08', comment: 'Vale cada minuto. Já estou aplicando no meu trabalho.' },
  { author: 'Camila F.', rating: 4, date: '2026-02-27', comment: 'Bom ritmo e materiais de apoio úteis. Recomendo!' },
];

function reviews(rating: number): Review[] {
  return reviewPool.map((r, i) => ({ ...r, rating: i === 0 ? Math.round(rating) : r.rating }));
}

interface Seed {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  level: Course['level'];
  instructorId: number;
  price: number;
  priceOld?: number;
  rating: number;
  reviewsCount: number;
  students: number;
  hours: number;
  flags?: Partial<Pick<Course, 'featured' | 'bestseller' | 'isNew'>>;
  updatedAt: string;
}

const seeds: Seed[] = [
  { id: 1, slug: 'react-do-zero-ao-avancado', title: 'React do Zero ao Avançado', subtitle: 'Componentes, hooks, rotas e estado em projetos reais', category: 'desenvolvimento', level: 'intermediate', instructorId: 2, price: 0, rating: 4.8, reviewsCount: 1240, students: 18420, hours: 22.5, flags: { featured: true, bestseller: true }, updatedAt: '2026-05-10' },
  { id: 2, slug: 'typescript-na-pratica', title: 'TypeScript na Prática', subtitle: 'Tipagem estática para apps escaláveis e seguros', category: 'desenvolvimento', level: 'intermediate', instructorId: 2, price: 149.9, priceOld: 299.9, rating: 4.7, reviewsCount: 642, students: 9120, hours: 14, flags: { bestseller: true }, updatedAt: '2026-04-22' },
  { id: 3, slug: 'ui-ux-design-essencial', title: 'UI/UX Design Essencial', subtitle: 'Do wireframe ao protótipo de alta fidelidade', category: 'design', level: 'beginner', instructorId: 3, price: 199.9, priceOld: 349.9, rating: 4.9, reviewsCount: 980, students: 14300, hours: 18, flags: { featured: true }, updatedAt: '2026-05-02' },
  { id: 4, slug: 'figma-completo', title: 'Figma Completo', subtitle: 'Design de interfaces, componentes e auto-layout', category: 'design', level: 'beginner', instructorId: 3, price: 0, rating: 4.6, reviewsCount: 521, students: 11200, hours: 9.5, flags: { isNew: true }, updatedAt: '2026-05-18' },
  { id: 5, slug: 'gestao-de-produtos', title: 'Gestão de Produtos Digitais', subtitle: 'Discovery, roadmap e métricas para Product Managers', category: 'negocios', level: 'intermediate', instructorId: 1, price: 249.9, priceOld: 399.9, rating: 4.7, reviewsCount: 388, students: 6400, hours: 16, flags: { featured: true }, updatedAt: '2026-03-30' },
  { id: 6, slug: 'empreendedorismo-digital', title: 'Empreendedorismo Digital', subtitle: 'Valide, lance e escale seu negócio online', category: 'negocios', level: 'beginner', instructorId: 1, price: 129.9, rating: 4.5, reviewsCount: 276, students: 8800, hours: 11, updatedAt: '2026-02-15' },
  { id: 7, slug: 'marketing-digital-360', title: 'Marketing Digital 360°', subtitle: 'SEO, tráfego pago, conteúdo e funil de vendas', category: 'marketing', level: 'beginner', instructorId: 5, price: 179.9, priceOld: 279.9, rating: 4.6, reviewsCount: 712, students: 15600, hours: 20, flags: { bestseller: true }, updatedAt: '2026-04-09' },
  { id: 8, slug: 'copywriting-que-vende', title: 'Copywriting que Vende', subtitle: 'Escreva textos persuasivos que convertem', category: 'marketing', level: 'intermediate', instructorId: 5, price: 99.9, rating: 4.8, reviewsCount: 334, students: 5200, hours: 7.5, flags: { isNew: true }, updatedAt: '2026-05-20' },
  { id: 9, slug: 'python-para-dados', title: 'Python para Análise de Dados', subtitle: 'Pandas, NumPy e visualização do básico ao avançado', category: 'dados', level: 'beginner', instructorId: 4, price: 0, rating: 4.7, reviewsCount: 1430, students: 21000, hours: 24, flags: { featured: true, bestseller: true }, updatedAt: '2026-05-12' },
  { id: 10, slug: 'machine-learning-aplicado', title: 'Machine Learning Aplicado', subtitle: 'Modelos preditivos com scikit-learn na prática', category: 'dados', level: 'advanced', instructorId: 4, price: 299.9, priceOld: 499.9, rating: 4.8, reviewsCount: 564, students: 7300, hours: 28, updatedAt: '2026-04-01' },
  { id: 11, slug: 'fotografia-para-iniciantes', title: 'Fotografia para Iniciantes', subtitle: 'Domine luz, composição e sua câmera', category: 'fotografia', level: 'beginner', instructorId: 3, price: 89.9, priceOld: 159.9, rating: 4.6, reviewsCount: 198, students: 4100, hours: 8, updatedAt: '2026-03-12' },
  { id: 12, slug: 'edicao-de-fotos-lightroom', title: 'Edição de Fotos no Lightroom', subtitle: 'Revelação, presets e fluxo de trabalho profissional', category: 'fotografia', level: 'intermediate', instructorId: 3, price: 119.9, rating: 4.7, reviewsCount: 142, students: 3300, hours: 6.5, flags: { isNew: true }, updatedAt: '2026-05-22' },
];

const LEARN_POOL = [
  'Construir projetos do zero com boas práticas do mercado',
  'Dominar os conceitos fundamentais e aplicá-los na prática',
  'Estruturar e organizar seu fluxo de trabalho profissional',
  'Resolver problemas reais com confiança e autonomia',
  'Criar um portfólio que se destaca no mercado',
  'Otimizar resultados com técnicas avançadas',
];

const REQ_POOL = [
  'Um computador com acesso à internet',
  'Vontade de aprender e praticar',
  'Conhecimentos básicos da área (recomendado)',
];

const MODULE_TITLES = ['Introdução', 'Fundamentos', 'Mão na massa', 'Tópicos avançados', 'Projeto final'];

/** Deterministically build a curriculum (modules → lessons) for a course. */
function buildModules(slug: string, courseId: number): Module[] {
  const moduleCount = 3 + (courseId % 3); // 3..5
  const modules: Module[] = [];
  let lessonCounter = 0;
  for (let m = 0; m < moduleCount; m++) {
    const lessonCount = 3 + ((courseId + m) % 3); // 3..5
    const lessons: Lesson[] = [];
    for (let l = 0; l < lessonCount; l++) {
      lessonCounter++;
      const isQuiz = l === lessonCount - 1 && m > 0 && m % 2 === 0;
      const type = isQuiz ? 'quiz' : l % 4 === 2 ? 'text' : 'video';
      lessons.push({
        id: `${slug}-l${lessonCounter}`,
        title:
          type === 'quiz'
            ? `Quiz do módulo ${m + 1}`
            : type === 'text'
              ? `Leitura: tópico ${m + 1}.${l + 1}`
              : `Aula ${m + 1}.${l + 1}`,
        duration: type === 'quiz' ? 10 : type === 'text' ? 6 : 8 + ((lessonCounter * 3) % 14),
        type: type as 'video' | 'text' | 'quiz',
        preview: m === 0 && l < 2,
        ...(type === 'quiz' ? { quizId: `${slug}-quiz-${m + 1}` } : {}),
      });
    }
    modules.push({ id: `${slug}-m${m + 1}`, title: `${MODULE_TITLES[m] ?? `Módulo ${m + 1}`}`, lessons });
  }
  return modules;
}

export const courses: Course[] = seeds.map((s) => ({
  id: s.id,
  slug: s.slug,
  title: s.title,
  subtitle: s.subtitle,
  description:
    `Neste curso você vai aprender ${s.title.toLowerCase()} de forma prática e progressiva. ` +
    'Cada módulo combina teoria objetiva com exercícios e projetos para fixar o aprendizado. ' +
    'Ao final, você terá construído um portfólio real e estará pronto para os desafios do mercado.',
  category: s.category,
  level: s.level,
  instructorId: s.instructorId,
  price: s.price,
  priceOld: s.priceOld,
  rating: s.rating,
  reviewsCount: s.reviewsCount,
  students: s.students,
  hours: s.hours,
  language: 'pt-BR',
  updatedAt: s.updatedAt,
  featured: s.flags?.featured,
  bestseller: s.flags?.bestseller,
  isNew: s.flags?.isNew,
  whatYouLearn: LEARN_POOL.slice(0, 4 + (s.id % 3)),
  requirements: REQ_POOL.slice(0, 2 + (s.id % 2)),
  modules: buildModules(s.slug, s.id),
  reviews: reviews(s.rating),
}));

export function getCourse(slug: string): Course | undefined {
  return courses.find((c) => c.slug === slug);
}

export function getCourseById(id: number): Course | undefined {
  return courses.find((c) => c.id === id);
}

/** Flat ordered list of lessons for navigation in the player. */
export function flatLessons(course: Course): FlatLesson[] {
  return course.modules.flatMap((m) => m.lessons.map((l) => ({ ...l, moduleId: m.id, moduleTitle: m.title })));
}

export function totalLessons(course: Course): number {
  return course.modules.reduce((sum, m) => sum + m.lessons.length, 0);
}

/** Build quizzes from the curriculum quiz lessons. */
const QUESTION_BANK = [
  {
    prompt: 'Qual é a melhor prática ao iniciar um novo projeto?',
    options: ['Pular o planejamento', 'Definir objetivos claros', 'Ignorar a documentação', 'Codar sem versionamento'],
    answer: 1,
    explanation: 'Definir objetivos claros orienta todas as decisões seguintes.',
  },
  {
    prompt: 'O que torna um conteúdo mais fácil de manter?',
    options: ['Código duplicado', 'Componentização e reuso', 'Variáveis globais', 'Nomes genéricos'],
    answer: 1,
    explanation: 'Componentizar e reaproveitar reduz a complexidade e os bugs.',
  },
  {
    prompt: 'Como medir o sucesso do que foi entregue?',
    options: ['Pela quantidade de linhas', 'Por métricas e feedback', 'Pelo tempo gasto', 'Não é possível medir'],
    answer: 1,
    explanation: 'Métricas e feedback dos usuários mostram o impacto real.',
  },
  {
    prompt: 'Qual abordagem ajuda no aprendizado contínuo?',
    options: ['Evitar praticar', 'Repetir sem refletir', 'Praticar e revisar', 'Decorar tudo'],
    answer: 2,
    explanation: 'Prática deliberada com revisão consolida o conhecimento.',
  },
  {
    prompt: 'Por que testar é importante?',
    options: ['Para gastar tempo', 'Para garantir qualidade', 'Não é importante', 'Só em produção'],
    answer: 1,
    explanation: 'Testes evitam regressões e dão segurança para evoluir.',
  },
];

export const quizzes: Quiz[] = courses.flatMap((course) =>
  course.modules
    .flatMap((m) => m.lessons)
    .filter((l) => l.type === 'quiz' && l.quizId)
    .map((l, idx) => ({
      id: l.quizId!,
      courseSlug: course.slug,
      title: l.title,
      passScore: 60,
      questions: QUESTION_BANK.map((q, i) => ({
        id: `${l.quizId}-q${i + 1}`,
        prompt: q.prompt,
        options: q.options.map((text, oi) => ({ id: String.fromCharCode(97 + oi), text })),
        answer: String.fromCharCode(97 + q.answer),
        explanation: q.explanation,
      })).slice(0, 4 + ((course.id + idx) % 2)),
    }))
);

export function getQuiz(id: string): Quiz | undefined {
  return quizzes.find((q) => q.id === id);
}
