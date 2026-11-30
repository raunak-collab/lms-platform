
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Grid,
  List,
  Play,
  CheckCircle2,
  FolderOpen,
  Clock,
  Zap,
  BookOpen,
  SlidersHorizontal,
  ArrowUpRight,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { api, useStore } from '../store/useStore';
import { useTranslation } from '../utils/translations';

import Dropdown from '../components/common/Dropdown.jsx';

const stagger = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.07 },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.35,
      ease: [0.25, 0.8, 0.25, 1],
    },
  },
};

const getCategoryStyle = (cat) => {
  switch (cat?.toLowerCase()) {
    case 'artificial intelligence':
    case 'ai':
      return 'bg-[var(--primary-soft)] text-[var(--primary)] border-[var(--primary)]/20';
    case 'cybersecurity':
    case 'cyber security':
      return 'bg-[var(--accent)]/10 text-[var(--accent)] border-[var(--accent)]/20';
    default:
      return 'bg-[var(--surface-muted)] text-[var(--text-secondary)] border-[var(--border)]';
  }
};

const getDifficultyStyle = (difficulty) => {
  switch (difficulty?.toLowerCase()) {
    case 'beginner':
      return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
    case 'advanced':
    case 'expert':
      return 'bg-rose-500/10 text-rose-500 border-rose-500/20';
    default:
      return 'bg-[var(--surface-muted)] text-[var(--text-secondary)] border-[var(--border)]';
  }
};


function CourseCard({ video, viewMode, t, fmt }) {
  const completed = Boolean(video.progress?.completed);
  const currentTime = video.progress?.currentTime || 0;
  const progress = Math.min(
    100,
    Math.max(0, Math.round(video.progress?.completionPercentage || 0))
  );

  const isList = viewMode === 'list';

  return (
    <motion.article
      variants={fadeUp}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className={`
        group relative overflow-hidden rounded-2xl
        border border-[var(--border)]
        bg-[var(--surface)]
        shadow-[var(--shadow-card)]
        hover:border-[var(--primary)]/40
        hover:shadow-[var(--shadow-elevated)]
        transition-all duration-300
        ${isList ? 'flex flex-col sm:flex-row' : 'flex flex-col'}
      `}
    >
      {/* Thumbnail */}
      <div
        className={`
          relative shrink-0 overflow-hidden bg-[var(--surface-muted)]
          ${isList
            ? 'w-full sm:w-[220px] aspect-video sm:aspect-auto sm:min-h-[175px]'
            : 'w-full aspect-video'
          }
        `}
      >
        {video.thumbnailUrl ? (
          <img
            src={video.thumbnailUrl}
            alt={video.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src =
                'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=600';
            }}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[var(--primary-soft)]">
            <BookOpen className="h-12 w-12 text-[var(--primary)] opacity-60" />
          </div>
        )}

        {/* Thumbnail overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10 opacity-70 transition-opacity group-hover:opacity-100" />

        {/* Duration */}
        <span className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-lg border border-white/15 bg-black/65 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-md">
          <Clock className="h-3 w-3" />
          {fmt(video.duration)}
        </span>

        {/* Completed */}
        {completed && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/90 px-2.5 py-1 text-[10px] font-bold text-white shadow-lg backdrop-blur-md">
            <CheckCircle2 className="h-3 w-3" />
            Completed
          </span>
        )}

        {/* Play button */}
        <Link
          to={`/video/${video.id}`}
          aria-label={`Open ${video.title}`}
          className="absolute inset-0 flex items-center justify-center"
        >
          <span className="flex h-12 w-12 scale-90 items-center justify-center rounded-full border border-white/30 bg-[var(--primary)] text-white opacity-0 shadow-xl shadow-[var(--primary)]/30 transition-all duration-300 group-hover:scale-100 group-hover:opacity-100">
            <Play className="ml-0.5 h-5 w-5 fill-current" />
          </span>
        </Link>
      </div>

      {/* Course information */}
      <div className={`flex min-w-0 flex-1 flex-col justify-between ${isList ? 'p-4 sm:p-5' : 'p-5'}`}>
        <div className="space-y-3">
          {/* Badges */}
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${getCategoryStyle(video.category)}`}
            >
              {video.category}
            </span>

            <span
              className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${getDifficultyStyle(video.difficulty)}`}
            >
              {video.difficulty}
            </span>
          </div>

          {/* Title */}
          <h3 className="line-clamp-2 text-[15px] font-bold leading-snug text-[var(--text-primary)] transition-colors group-hover:text-[var(--primary)]">
            {video.title}
          </h3>

          {/* Description */}
          {(!isList || true) && (
            <p className={`text-xs leading-relaxed text-[var(--text-secondary)] ${isList ? 'line-clamp-2' : 'line-clamp-2'}`}>
              {video.description}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="mt-5 space-y-3">
          {/* Progress */}
          {video.progress && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[10px] font-semibold">
                <span className="text-[var(--text-muted)]">
                  {t('video.completion')}
                </span>
                <span className="tabular-nums text-[var(--primary)]">
                  {progress}%
                </span>
              </div>

              <div className="h-1.5 overflow-hidden rounded-full bg-[var(--surface-muted)]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  className="h-full rounded-full bg-[var(--primary)]"
                />
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-3">
            <Link
              to={`/video/${video.id}`}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-[11px] font-bold text-white shadow-sm shadow-[var(--primary)]/20 transition-all hover:brightness-110 active:scale-[0.97]"
            >
              <Zap className="h-3.5 w-3.5" />
              {completed
                ? t('catalog.reviewLesson')
                : currentTime > 0
                  ? t('catalog.resumeLesson')
                  : t('catalog.launchCourse')}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>

            {video.estimatedTime && (
              <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-[var(--text-muted)]">
                <Clock className="h-3.5 w-3.5" />
                {video.estimatedTime}
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}

function CourseSkeleton({ viewMode }) {
  return (
    <div
      className={`
        overflow-hidden rounded-2xl border border-[var(--border)]
        bg-[var(--surface)] animate-pulse
        ${viewMode === 'list' ? 'flex flex-col sm:flex-row' : ''}
      `}
    >
      <div
        className={`
          bg-[var(--surface-muted)]
          ${viewMode === 'list'
            ? 'aspect-video w-full sm:w-[220px] sm:aspect-auto sm:min-h-[175px]'
            : 'aspect-video w-full'
          }
        `}
      />

      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex gap-2">
          <div className="h-5 w-20 rounded-full bg-[var(--surface-muted)]" />
          <div className="h-5 w-16 rounded-full bg-[var(--surface-muted)]" />
        </div>
        <div className="h-5 w-3/4 rounded-lg bg-[var(--surface-muted)]" />
        <div className="h-3 w-full rounded bg-[var(--surface-muted)]" />
        <div className="h-3 w-2/3 rounded bg-[var(--surface-muted)]" />
        <div className="mt-auto h-9 w-32 rounded-xl bg-[var(--surface-muted)]" />
      </div>
    </div>
  );
}

export default function VideoLibrary() {
  const { addToast } = useStore();
  const { t } = useTranslation();

  const [videos, setVideos] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [sortBy, setSortBy] = useState('Default');
  const [viewMode, setViewMode] = useState('grid');

  useEffect(() => {
    api.get('/videos/categories')
      .then(r => setCategories(['All', ...r.data.map(c => c.name)]))
      .catch(console.error);
  }, []);

  useEffect(() => {
    const t_ = setTimeout(async () => {
      try {
        setLoading(true);

        const params = {};

        if (search) params.search = search;
        if (selectedCategory !== 'All') params.category = selectedCategory;
        if (selectedStatus !== 'All') params.status = selectedStatus;
        if (sortBy !== 'Default') params.sortBy = sortBy;

        const res = await api.get('/videos', { params });
        setVideos(res.data);
      } catch {
        addToast('Failed to retrieve video catalog', 'danger');
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(t_);
  }, [search, selectedCategory, selectedStatus, sortBy]);

  const fmt = (s) =>
    `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

  const resetFilters = () => {
    setSearch('');
    setSelectedCategory('All');
    setSelectedStatus('All');
    setSortBy('Default');
  };

  const hasFilters =
    search !== '' ||
    selectedCategory !== 'All' ||
    selectedStatus !== 'All' ||
    sortBy !== 'Default';

  return (
    <div className="space-y-7 pb-12">

      {/* Page heading */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
      >
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-6 rounded-full bg-[var(--primary)]" />
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--primary)]">
              {t('nav.courses')}
            </p>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            {t('catalog.title')}
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
            {t('catalog.subtitle')}
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 shadow-sm">
          <BookOpen className="h-4 w-4 text-[var(--primary)]" />
          <span className="text-xs font-semibold text-[var(--text-secondary)]">
            {!loading ? `${videos.length} ${t('catalog.courses') || 'courses'}` : 'Loading courses...'}
          </span>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.08 }}
        className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-card)] sm:p-5"
      >
        <div className="mb-4 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--primary-soft)] text-[var(--primary)]">
            <SlidersHorizontal className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-xs font-bold text-[var(--text-primary)]">
              Find your next course
            </h2>
            <p className="text-[10px] text-[var(--text-muted)]">
              Search and refine your learning catalog
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4 xl:flex-row xl:items-end">
          {/* Search */}
          <div className="min-w-0 flex-1 space-y-1.5">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Search courses
            </label>

            <div className="group relative">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)] transition-colors group-focus-within:text-[var(--primary)]" />

              <input
                type="text"
                placeholder={t('catalog.searchPlaceholder')}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] py-2.5 pl-10 pr-4 text-sm text-[var(--text-primary)] outline-none transition-all placeholder:text-[var(--text-muted)] focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/15"
              />
            </div>
          </div>


          {/* Category Dropdown */}
          <div className="min-w-33.75 flex-1">
            <Dropdown
              label={t('catalog.domain')}
              value={selectedCategory}
              onChange={setSelectedCategory}
              placeholder="Select domain"
              options={categories.map((cat) => ({
                value: cat,
                label: cat === 'All' ? 'All Domains' : cat,
              }))}
            />
          </div>

          {/* Status Dropdown */}
          <div className="min-w-33.75 flex-1">
            <Dropdown
              label={t('catalog.status')}
              value={selectedStatus}
              onChange={setSelectedStatus}
              placeholder="Select progress"
              options={[
                {
                  value: 'All',
                  label: t('catalog.allProgress'),
                },
                {
                  value: 'In Progress',
                  label: t('catalog.inProgress'),
                },
                {
                  value: 'Completed',
                  label: t('catalog.completed'),
                },
              ]}
            />
          </div>

          {/* Sort Dropdown */}
          <div className="min-w-33.75 flex-1">
            <Dropdown
              label={t('catalog.sort')}
              value={sortBy}
              onChange={setSortBy}
              placeholder="Sort courses"
              options={[
                {
                  value: 'Default',
                  label: t('catalog.sortDefault'),
                },
                {
                  value: 'Newest',
                  label: t('catalog.sortNewest'),
                },
              ]}
            />
          </div>

        </div>

        {/* Bottom controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
          <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
            <Sparkles className="h-3.5 w-3.5 text-[var(--primary)]" />
            <span>Explore courses and continue your learning journey</span>
          </div>

          <div className="flex items-center gap-3">
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-[11px] font-semibold text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--primary)]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset filters
              </button>
            )}

            {/* View mode */}
            <div className="flex items-center rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-1">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                aria-pressed={viewMode === 'grid'}
                className={`rounded-lg p-2 transition-all ${viewMode === 'grid'
                    ? 'bg-[var(--primary)] text-white shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
              >
                <Grid className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="List view"
                aria-pressed={viewMode === 'list'}
                className={`rounded-lg p-2 transition-all ${viewMode === 'list'
                    ? 'bg-[var(--primary)] text-white shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Course results heading */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            Available Courses
          </h2>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            {loading
              ? 'Fetching your courses...'
              : `${videos.length} courses found`}
          </p>
        </div>

        {!loading && videos.length > 0 && (
          <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[10px] font-semibold text-[var(--text-secondary)]">
            {viewMode === 'grid' ? 'Grid layout' : 'List layout'}
          </span>
        )}
      </div>

      {/* Course content */}
      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={
              viewMode === 'grid'
                ? 'grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3'
                : 'space-y-4'
            }
          >
            {[1, 2, 3, 4, 5, 6].map(i => (
              <CourseSkeleton key={i} viewMode={viewMode} />
            ))}
          </motion.div>
        ) : videos.length > 0 ? (
          <motion.div
            key={`${viewMode}-${videos.length}`}
            variants={stagger}
            initial="hidden"
            animate="visible"
            className={
              viewMode === 'grid'
                ? 'grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3'
                : 'space-y-4'
            }
          >
            {videos.map(video => (
              <CourseCard
                key={video.id}
                video={video}
                viewMode={viewMode}
                t={t}
                fmt={fmt}
              />
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="empty"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex min-h-[340px] flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-6 py-12 text-center"
          >
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)]">
              {hasFilters ? (
                <Search className="h-7 w-7" />
              ) : (
                <FolderOpen className="h-7 w-7" />
              )}
            </div>

            <h3 className="text-lg font-bold text-[var(--text-primary)]">
              {t('catalog.noCourses')}
            </h3>

            <p className="mt-2 max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
              {t('catalog.noCoursesDesc')}
            </p>

            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-xs font-bold text-white transition-all hover:brightness-110"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear filters
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
