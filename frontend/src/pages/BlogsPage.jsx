import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  BookOpen,
  Clock,
  User,
  Calendar,
  ArrowRight,
  Sparkles,
  FileText,
  X,
  SlidersHorizontal
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { api, useStore } from '../store/useStore';
import { useTranslation } from '../utils/translations';

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.25, 0.8, 0.25, 1] }
  }
};

const staggerContainer = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08 }
  }
};

const imageFallback =
  'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1000';

// Normalize category names so AI and Artificial Intelligence are treated equally.
const normalizeCategory = (category = '') =>
  String(category).toLowerCase().replace(/[^a-z0-9]/g, '');

const matchesCategory = (articleCategory, selectedCategory) => {
  if (selectedCategory === 'All') return true;

  const category = normalizeCategory(articleCategory);

  switch (selectedCategory) {
    case 'AI':
      return (
        category === 'ai' ||
        category.includes('artificialintelligence')
      );

    case 'Cybersecurity':
      return (
        category.includes('cybersecurity') ||
        category.includes('cybersecurity') ||
        category === 'cyber'
      );

    case 'General':
      return category === 'general';

    default:
      return category === normalizeCategory(selectedCategory);
  }
};

export default function BlogsPage() {
  const { addToast } = useStore();
  const { t, language } = useTranslation();

  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const handler = setTimeout(
      () => setDebouncedSearch(searchQuery),
      300
    );

    return () => clearTimeout(handler);
  }, [searchQuery]);

  // Fetch articles using the search term only.
  // Category filtering is handled on the frontend to support category aliases.
  useEffect(() => {
    const fetchArticles = async () => {
      try {
        setLoading(true);

        const params = {};

        if (debouncedSearch.trim()) {
          params.search = debouncedSearch.trim();
        }

        const res = await api.get('/articles', { params });
        setArticles(Array.isArray(res.data) ? res.data : []);
      } catch {
        addToast('Failed to retrieve compliance articles', 'danger');
        setArticles([]);
      } finally {
        setLoading(false);
      }
    };

    fetchArticles();
  }, [debouncedSearch, addToast]);

  const categories = ['All', 'AI', 'Cybersecurity', 'General'];

  // Client-side category matching supports AI and Artificial Intelligence.
  const filteredArticles = articles.filter((article) =>
    matchesCategory(article.category, activeCategory)
  );

  const featuredArticle =
    filteredArticles.length > 0 ? filteredArticles[0] : null;

  const gridArticles =
    filteredArticles.length > 1 ? filteredArticles.slice(1) : [];

  const formatDate = (date) =>
    new Date(date).toLocaleDateString(
      language === 'hi' ? 'hi-IN' : 'en-IN',
      {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      }
    );

  const getCategoryStyle = (category) => {
    const normalized = normalizeCategory(category);

    if (
      normalized === 'ai' ||
      normalized.includes('artificialintelligence')
    ) {
      return 'bg-(--primary)/10 text-(--primary) border-(--primary)/20';
    }

    if (
      normalized.includes('cybersecurity') ||
      normalized === 'cyber'
    ) {
      return 'bg-(--accent)/10 text-(--accent) border-(--accent)/20';
    }

    return 'bg-(--surface-muted) text-(--text-secondary) border-(--border)';
  };

  const estimateReadTime = (content) => {
    const words = content?.split(/\s+/).filter(Boolean).length || 0;
    return `${Math.max(1, Math.ceil(words / 200))} ${t('blogs.minRead')}`;
  };

  const ArticleMeta = ({ article, compact = false }) => (
    <div
      className={`flex flex-wrap items-center gap-x-3 gap-y-2 text-(--text-muted) ${compact ? 'text-[10px]' : 'text-xs'
        }`}
    >
      <span className="inline-flex items-center gap-1.5">
        <User size={compact ? 12 : 14} />
        <span>{article.author?.name || t('blogs.authorAdmin')}</span>
      </span>

      <span className="text-(--border)">•</span>

      <span className="inline-flex items-center gap-1.5">
        <Calendar size={compact ? 12 : 14} />
        {formatDate(article.createdAt)}
      </span>
    </div>
  );

  const ArticleReadTime = ({ article, compact = false }) => (
    <span
      className={`inline-flex items-center gap-1.5 text-(--text-muted) ${compact ? 'text-[10px]' : 'text-xs'
        }`}
    >
      <Clock size={compact ? 12 : 14} />
      {estimateReadTime(article.content)}
    </span>
  );

  return (
    <div className="space-y-7 pb-12 sm:space-y-9">

      {/* Page heading */}
      <motion.section
        initial="hidden"
        animate="visible"
        variants={fadeUp}
        className="relative overflow-hidden rounded-3xl border border-(--border) bg-(--surface) shadow-(--shadow-card)"
      >
        <div className="absolute inset-0 bg-linear-to-br from-(--primary)/10 via-transparent to-(--accent)/10" />

        <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-(--primary)/10 blur-3xl" />
        <div className="absolute -bottom-28 right-1/4 h-64 w-64 rounded-full bg-(--accent)/10 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-8 p-6 sm:p-8 lg:flex-row lg:items-center lg:p-10">
          <div className="max-w-2xl space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-(--primary)/20 bg-(--primary)/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-(--primary)">
              <Sparkles size={13} />
              {t('blogs.intelligencePortal')}
            </div>

            <div className="space-y-3">
              <h1 className="text-2xl font-bold tracking-tight text-(--text-primary) sm:text-3xl lg:text-4xl">
                {t('blogs.title')}
              </h1>

              <p className="max-w-xl text-sm leading-7 text-(--text-secondary) sm:text-base">
                {t('blogs.subtitle')}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="flex items-center gap-2 rounded-xl border border-(--border) bg-(--surface)/80 px-3 py-2">
                <BookOpen size={15} className="text-(--primary)" />
                <span className="text-xs font-semibold text-(--text-secondary)">
                  {filteredArticles.length} Publications
                </span>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-(--border) bg-(--surface)/80 px-3 py-2">
                <Sparkles size={15} className="text-(--accent)" />
                <span className="text-xs font-semibold text-(--text-secondary)">
                  AI & Cybersecurity
                </span>
              </div>
            </div>
          </div>

          <div className="hidden shrink-0 items-center justify-center lg:flex">
            <div className="relative flex h-44 w-44 items-center justify-center rounded-full border border-(--primary)/15 bg-(--primary)/5">
              <div className="absolute inset-4 rounded-full border border-dashed border-(--primary)/25" />

              <div className="flex h-24 w-24 items-center justify-center rounded-3xl border border-(--border) bg-(--surface) shadow-lg">
                <BookOpen
                  size={43}
                  strokeWidth={1.3}
                  className="text-(--primary)"
                />
              </div>

              <div className="absolute right-3 top-5 flex h-9 w-9 items-center justify-center rounded-xl border border-(--border) bg-(--surface) shadow-md">
                <Sparkles size={16} className="text-(--accent)" />
              </div>

              <div className="absolute bottom-5 left-1 flex h-9 w-9 items-center justify-center rounded-xl border border-(--border) bg-(--surface) shadow-md">
                <FileText size={16} className="text-(--primary)" />
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Search and filters */}

      <motion.section
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        transition={{ delay: 0.1 }}
        className="w-full min-w-0 rounded-2xl border border-(--border) bg-(--surface) p-3 shadow-(--shadow-card) sm:p-4 lg:p-5"
      >
        <div className="flex min-w-0 flex-col gap-4">

          {/* Section heading */}
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-(--primary)/10 text-(--primary)">
              <SlidersHorizontal size={18} />
            </div>

            <div className="min-w-0">
              <h2 className="text-sm font-bold leading-snug text-(--text-primary)">
                Explore publications
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-(--text-muted)">
                Discover articles by topic or keyword
              </p>
            </div>
          </div>

          {/* Filters and search */}
          <div className="flex min-w-0 flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">

            {/* Category filters */}
            <div className="w-full min-w-0 xl:flex-1">
              <div className="flex w-full min-w-0 flex-wrap items-center gap-2">
                {categories.map((cat) => {
                  const active = activeCategory === cat;

                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveCategory(cat)}
                      aria-pressed={active}
                      className={`inline-flex min-h-10 max-w-full shrink-0 items-center justify-center whitespace-nowrap rounded-xl border px-3 py-2 text-xs font-semibold transition-all duration-200 sm:px-4 ${active
                          ? 'border-(--primary) bg-(--primary) text-white shadow-md shadow-(--primary)/20'
                          : 'border-(--border) bg-(--surface-muted) text-(--text-secondary) hover:border-(--primary)/50 hover:text-(--primary)'
                        }`}
                    >
                      {cat === 'All' ? t('blogs.allPublications') : cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Search */}
            <div className="relative w-full min-w-0 xl:w-72 xl:shrink-0">
              <Search
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-(--text-muted)"
              />

              <input
                type="text"
                aria-label={t('blogs.searchPlaceholder')}
                placeholder={t('blogs.searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-11 w-full min-w-0 rounded-xl border border-(--border) bg-(--surface-muted) pl-10 pr-10 text-sm text-(--text-primary) outline-none transition-all placeholder:text-(--text-muted) focus:border-(--primary) focus:ring-4 focus:ring-(--primary)/10"
              />

              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center justify-center rounded-md p-1 text-(--text-muted) transition hover:bg-(--surface) hover:text-(--text-primary)"
                >
                  <X size={15} />
                </button>
              )}
            </div>
          </div>
        </div>
      </motion.section>


      {/* Article content */}
      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            <div className="h-64 animate-pulse rounded-2xl border border-(--border) bg-(--surface-muted) sm:h-80" />

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="overflow-hidden rounded-2xl border border-(--border) bg-(--surface)"
                >
                  <div className="h-40 animate-pulse bg-(--surface-muted)" />

                  <div className="space-y-3 p-5">
                    <div className="h-3 w-1/3 animate-pulse rounded bg-(--surface-muted)" />
                    <div className="h-5 w-4/5 animate-pulse rounded bg-(--surface-muted)" />
                    <div className="h-3 w-full animate-pulse rounded bg-(--surface-muted)" />
                    <div className="h-3 w-2/3 animate-pulse rounded bg-(--surface-muted)" />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        ) : filteredArticles.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex min-h-[340px] flex-col items-center justify-center rounded-2xl border border-dashed border-(--border) bg-(--surface) px-6 py-12 text-center"
          >
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-(--primary)/10 text-(--primary)">
              <BookOpen size={30} strokeWidth={1.5} />
            </div>

            <h3 className="text-base font-bold text-(--text-primary)">
              {t('blogs.noPublications')}
            </h3>

            <p className="mt-2 max-w-sm text-sm leading-6 text-(--text-muted)">
              {t('blogs.noPublicationsDesc')}
            </p>

            {(searchQuery || activeCategory !== 'All') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('All');
                }}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-(--primary)/10 px-4 py-2.5 text-xs font-bold text-(--primary) transition hover:bg-(--primary)/15"
              >
                <X size={14} />
                Clear filters
              </button>
            )}
          </motion.div>
        ) : (
          <motion.div
            key={`${activeCategory}-${debouncedSearch}`}
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="space-y-8"
          >
            {/* Featured article */}
            {featuredArticle && (
              <motion.article
                variants={fadeUp}
                className="group grid overflow-hidden rounded-3xl border border-(--border) bg-(--surface) shadow-(--shadow-card) transition-all duration-300 hover:-translate-y-1 hover:shadow-(--shadow-elevated) lg:grid-cols-12"
              >
                <Link
                  to={`/blogs/${featuredArticle.id}`}
                  className="relative block min-h-[230px] overflow-hidden bg-(--surface-muted) lg:col-span-7 lg:min-h-[400px]"
                >
                  <img
                    src={featuredArticle.imageUrl || imageFallback}
                    alt={featuredArticle.title}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = imageFallback;
                    }}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10" />

                  <span className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/35 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
                    <Sparkles size={12} />
                    Featured publication
                  </span>

                  <span
                    className={`absolute bottom-5 left-5 rounded-lg border px-3 py-1.5 text-[10px] font-bold backdrop-blur-md ${getCategoryStyle(
                      featuredArticle.category
                    )}`}
                  >
                    {featuredArticle.category}
                  </span>
                </Link>

                <div className="flex flex-col justify-between gap-7 p-6 sm:p-8 lg:col-span-5 lg:p-9">
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-(--primary)/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-(--primary)">
                        Latest insight
                      </span>
                    </div>

                    <ArticleMeta article={featuredArticle} />

                    <h2 className="text-xl font-bold leading-snug tracking-tight text-(--text-primary) transition-colors group-hover:text-(--primary) sm:text-2xl lg:text-3xl">
                      <Link to={`/blogs/${featuredArticle.id}`}>
                        {featuredArticle.title}
                      </Link>
                    </h2>

                    <p className="line-clamp-4 text-sm leading-7 text-(--text-secondary)">
                      {featuredArticle.summary}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-(--border) pt-5">
                    <ArticleReadTime article={featuredArticle} />

                    <Link
                      to={`/blogs/${featuredArticle.id}`}
                      className="inline-flex items-center gap-2 rounded-xl bg-(--primary) px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-(--primary)/20 transition-all duration-200 hover:brightness-110 active:scale-[0.98]"
                    >
                      {t('blogs.readArticle')}
                      <ArrowRight
                        size={15}
                        className="transition-transform group-hover:translate-x-1"
                      />
                    </Link>
                  </div>
                </div>
              </motion.article>
            )}

            {/* Recent articles */}
            {gridArticles.length > 0 && (
              <section className="space-y-5">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <div className="h-5 w-1 rounded-full bg-(--primary)" />
                      <h3 className="text-lg font-bold text-(--text-primary)">
                        {t('blogs.recentPublications')}
                      </h3>
                    </div>

                    <p className="pl-3 text-xs text-(--text-muted)">
                      Explore more knowledge and insights
                    </p>
                  </div>

                  <span className="rounded-lg border border-(--border) bg-(--surface) px-3 py-1.5 text-[11px] font-semibold text-(--text-secondary)">
                    {gridArticles.length} Articles
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {gridArticles.map((article) => (
                    <motion.article
                      key={article.id}
                      variants={fadeUp}
                      className="group flex flex-col overflow-hidden rounded-2xl border border-(--border) bg-(--surface) shadow-(--shadow-card) transition-all duration-300 hover:-translate-y-1 hover:border-(--primary)/40 hover:shadow-(--shadow-elevated)"
                    >
                      <Link
                        to={`/blogs/${article.id}`}
                        className="relative block h-48 overflow-hidden bg-(--surface-muted)"
                      >
                        <img
                          src={article.imageUrl || imageFallback}
                          alt={article.title}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = imageFallback;
                          }}
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />

                        <div className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent opacity-70" />

                        <span
                          className={`absolute left-4 top-4 rounded-lg border px-2.5 py-1 text-[10px] font-bold backdrop-blur-md ${getCategoryStyle(
                            article.category
                          )}`}
                        >
                          {article.category}
                        </span>
                      </Link>

                      <div className="flex flex-1 flex-col p-5">
                        <ArticleMeta article={article} compact />

                        <h4 className="mt-4 line-clamp-2 text-base font-bold leading-snug text-(--text-primary) transition-colors group-hover:text-(--primary)">
                          <Link to={`/blogs/${article.id}`}>
                            {article.title}
                          </Link>
                        </h4>

                        <p className="mt-3 line-clamp-3 flex-1 text-xs leading-6 text-(--text-secondary)">
                          {article.summary}
                        </p>

                        <div className="mt-5 flex items-center justify-between border-t border-(--border) pt-4">
                          <ArticleReadTime article={article} compact />

                          <Link
                            to={`/blogs/${article.id}`}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-(--primary) transition-all hover:gap-2.5"
                          >
                            {t('blogs.read')}
                            <ArrowRight size={14} />
                          </Link>
                        </div>
                      </div>
                    </motion.article>
                  ))}
                </div>
              </section>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
