// content.js — carica i contenuti didattici (file JSON e lezioni Markdown).

export const content = {
  curriculum: null, lessons: [], quizzes: [], flashcards: {}, glossary: [], resources: [], projects: [], schedule: null,
  phaseById: {}, catById: {}, topicById: {}, lessonById: {}, quizById: {}, quizByLesson: {}, resById: {}, projectById: {}, trackById: {},
  topicsByCat: {}, topicsByPhase: {}, nextTopics: {},
};

const jsonCache = new Map();
function getJSON(path) {
  if (!jsonCache.has(path)) {
    jsonCache.set(path, fetch(path).then((r) => {
      if (!r.ok) throw new Error(`Impossibile caricare ${path} (${r.status})`);
      return r.json();
    }));
  }
  return jsonCache.get(path);
}

export async function loadContent() {
  const [curriculum, lessons, quizzes, flashcards, glossary, resources, projects, schedule] = await Promise.all([
    getJSON('data/curriculum.json'), getJSON('data/lessons.json'), getJSON('data/quizzes.json'), getJSON('data/flashcards.json'),
    getJSON('data/glossary.json'), getJSON('data/resources.json'), getJSON('data/projects.json'), getJSON('data/schedule.json'),
  ]);
  Object.assign(content, { curriculum, lessons, quizzes, flashcards, glossary, resources, projects, schedule });
  const by = (arr, k = 'id') => Object.fromEntries(arr.map((x) => [x[k], x]));
  content.phaseById = by(curriculum.phases);
  content.catById = by(curriculum.categories);
  content.topicById = by(curriculum.topics);
  content.trackById = by(curriculum.tracks);
  content.lessonById = by(lessons);
  content.quizById = by(quizzes);
  content.resById = by(resources);
  content.projectById = by(projects);
  content.quizByLesson = {};
  for (const q of quizzes) if (q.lesson && q.kind === 'lezione') content.quizByLesson[q.lesson] = q.id;
  content.topicsByCat = {};
  content.topicsByPhase = {};
  content.nextTopics = {};
  for (const t of curriculum.topics) {
    (content.topicsByCat[t.cat] ||= []).push(t);
    (content.topicsByPhase[t.phase] ||= []).push(t);
    for (const p of t.prereq) (content.nextTopics[p] ||= []).push(t.id);
  }
  return content;
}

const mdCache = new Map();
export async function fetchLessonMarkdown(id) {
  const l = content.lessonById[id];
  if (!l) throw new Error('Lezione inesistente');
  if (!mdCache.has(id)) {
    mdCache.set(id, fetch(l.file).then((r) => {
      if (!r.ok) throw new Error(`Lezione non trovata (${r.status})`);
      return r.text();
    }).then(stripFrontMatter));
  }
  return mdCache.get(id);
}

export function stripFrontMatter(md) {
  if (md.startsWith('---')) {
    const end = md.indexOf('\n---', 3);
    if (end !== -1) return md.slice(md.indexOf('\n', end + 1) + 1);
  }
  return md;
}

export function loadSearchIndex() { return getJSON('data/search-index.json'); }

/** Fase prevista per una data (YYYY-MM-DD). */
export function phaseForDate(iso) {
  const ph = content.curriculum.phases;
  for (const p of ph) if (iso >= p.start && (!p.end || iso <= p.end)) return p;
  return iso < ph[0].start ? ph[0] : ph[ph.length - 1];
}

export function lessonUrl(id, at) { return `#/lesson/${id}${at ? `?at=${encodeURIComponent(at)}` : ''}`; }
export function topicUrl(id) { return `#/topic/${id}`; }

export function refUrl(ref, at) {
  if (!ref) return null;
  if (ref.startsWith('quiz:')) return `#/quiz/${ref.slice(5)}`;
  if (ref.startsWith('topic:')) return topicUrl(ref.slice(6));
  if (ref.startsWith('project:')) return `#/project/${ref.slice(8)}`;
  if (ref.startsWith('lesson:')) return lessonUrl(ref.slice(7), at);
  return null;
}
