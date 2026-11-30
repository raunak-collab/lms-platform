
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Play,
  BookOpen,
  Clock,
  ChevronRight,
  Award,
  TrendingUp,
  ArrowRight,
  Sparkles,
  GraduationCap,
  Layers3,
  Library,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { api, useStore } from '../store/useStore';
import { useTranslation } from '../utils/translations';

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: 'easeOut' },
  },
};

const stagger = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.09 },
  },
};

const cardHover = {
  y: -4,
  transition: { duration: 0.2 },
};

const imageFallback =
  'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=400';

function SectionHeading({ eyebrow, title, action }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div className="space-y-1">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
          {eyebrow}
        </p>
        <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[var(--text-primary)]">
          {title}
        </h2>
      </div>
      {action}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, description, accent }) {
  return (
    <motion.div
      variants={fadeUp}
      whileHover={cardHover}
      className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm transition-colors"
    >
      <div
        className="absolute -right-7 -top-7 h-24 w-24 rounded-full opacity-[0.08] blur-2xl"
        style={{ backgroundColor: accent }}
      />

      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[var(--text-secondary)]">
            {label}
          </p>

          <motion.p
            key={value}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 text-3xl font-bold tracking-tight text-[var(--text-primary)] tabular-nums"
          >
            {value}
          </motion.p>

          <p className="mt-1.5 text-[11px] text-[var(--text-muted)]">
            {description}
          </p>
        </div>

        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
          style={{
            backgroundColor: `${accent}18`,
            color: accent,
          }}
        >
          <Icon size={21} strokeWidth={1.8} />
        </div>
      </div>
    </motion.div>
  );
}

function CourseImage({ src, title, className = '' }) {
  return (
    <img
      src={src || imageFallback}
      alt={title || 'Course thumbnail'}
      loading="lazy"
      onError={(e) => {
        e.currentTarget.onerror = null;
        e.currentTarget.src = imageFallback;
      }}
      className={className}
    />
  );
}

function CourseProgress({ percentage = 0 }) {
  const progress = Math.min(100, Math.max(0, Number(percentage) || 0));

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="text-[var(--text-secondary)]">
          Course progress
        </span>
        <span className="font-bold tabular-nums text-[var(--accent)]">
          {Math.round(progress)}%
        </span>
      </div>

      <div
        className="h-1.5 overflow-hidden rounded-full bg-[var(--surface-muted)]"
        role="progressbar"
        aria-valuenow={Math.round(progress)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Course completion"
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="h-full rounded-full"
          style={{
            background: 'linear-gradient(90deg, var(--primary), var(--accent))',
          }}
        />
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="h-52 rounded-3xl bg-[var(--surface-muted)]" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-32 rounded-2xl bg-[var(--surface-muted)]"
          />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {[1, 2].map((item) => (
          <div
            key={item}
            className="h-64 rounded-2xl bg-[var(--surface-muted)]"
          />
        ))}
      </div>
    </div>
  );
}

export default function UserDashboard() {
  const { user, addToast } = useStore();
  const { t } = useTranslation();

  const [loading, setLoading] = useState(true);
  const [continueWatching, setContinueWatching] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [recentAdded, setRecentAdded] = useState([]);

  useEffect(() => {
    let isMounted = true;

    const fetchHomeData = async () => {
      try {
        setLoading(true);

        const res = await api.get('/videos');
        const allVideos = res.data;

        const inProgress = allVideos.filter(
          (v) =>
            v.progress &&
            !v.progress.completed &&
            v.progress.completionPercentage > 0
        );

        const notStarted = allVideos.filter(
          (v) =>
            !v.progress ||
            (!v.progress.completed &&
              v.progress.completionPercentage === 0)
        );

        const sortedNewest = [...allVideos].sort(
          (a, b) => b.id - a.id
        );

        if (isMounted) {
          setContinueWatching(inProgress);
          setRecommended(notStarted.slice(0, 3));
          setRecentAdded(sortedNewest.slice(0, 4));
        }
      } catch (err) {
        if (isMounted) {
          addToast('Failed to load learning dashboard', 'danger');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchHomeData();

    return () => {
      isMounted = false;
    };
  }, [addToast]);

  if (loading) {
    return <LoadingSkeleton />;
  }

  const stats = [
    {
      label: t('dashboard.inProgress'),
      value: continueWatching.length,
      description: 'Pick up where you left off',
      icon: TrendingUp,
      accent: '#B293E2',
    },
    {
      label: t('dashboard.recommended'),
      value: recommended.length,
      description: 'Courses ready to explore',
      icon: GraduationCap,
      accent: '#C6A76B',
    },
    {
      label: t('dashboard.newAdditions'),
      value: recentAdded.length,
      description: 'Latest learning resources',
      icon: Library,
      accent: '#7C9FE8',
    },
  ];

  return (
    <div className="space-y-9 pb-12">

      {/* Welcome Hero */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
        className="relative isolate overflow-hidden rounded-3xl border border-white/10 bg-[#171321] text-white shadow-xl"
      >
        {/* Background decoration */}
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(178,147,226,0.27),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(115,91,160,0.22),transparent_55%)]" />

        <div className="absolute -right-20 -top-32 -z-10 h-80 w-80 rounded-full border border-white/10" />
        <div className="absolute -right-10 -top-24 -z-10 h-64 w-64 rounded-full border border-white/10" />

        <div className="relative flex flex-col justify-between gap-8 p-6 sm:p-8 lg:flex-row lg:items-center lg:p-10">
          <div className="max-w-2xl space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#B293E2]/30 bg-[#B293E2]/10 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-[#D6C1F3]">
              <Sparkles size={13} />
              {t('dashboard.console')}
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl text-white font-bold leading-tight tracking-tight sm:text-4xl lg:text-[42px]">
                {t('dashboard.welcome')},{' '}
                <span className="text-[#C7A9F0]">
                  {user?.name?.split(' ')[0] || 'Learner'}
                </span>
                {' '}👋
              </h1>

              <p className="max-w-xl text-sm leading-7 text-white/65 sm:text-base">
                {t('dashboard.subtitle')}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/library"
                className="inline-flex items-center gap-2 rounded-xl bg-[#B293E2] px-5 py-3 text-sm font-bold text-[#171321] shadow-lg shadow-[#B293E2]/15 transition-all hover:-translate-y-0.5 hover:bg-[#C4A9EC]"
              >
                <BookOpen size={16} />
                Explore Courses
                <ArrowRight size={15} />
              </Link>

              <Link
                to="/profile"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white/85 transition-all hover:bg-white/10"
              >
                View Profile
                <ChevronRight size={15} />
              </Link>
            </div>
          </div>

          <div className="hidden shrink-0 items-center justify-center lg:flex">
            <div className="relative flex h-36 w-36 items-center justify-center rounded-[2rem] border border-white/15 bg-white/[0.06] shadow-2xl backdrop-blur-sm">
              <div className="absolute inset-3 rounded-[1.5rem] border border-[#B293E2]/20" />
              <GraduationCap
                size={68}
                strokeWidth={1.2}
                className="text-[#C7A9F0]"
              />
              <div className="absolute -right-3 -top-3 flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#C6A76B] text-[#171321] shadow-lg">
                <Award size={20} />
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 divide-x divide-white/10 border-t border-white/10 bg-black/10">
          {stats.map((stat) => (
            <div key={stat.label} className="px-3 py-4 text-center sm:px-6 sm:py-5">
              <p className="text-xl font-bold tabular-nums text-white sm:text-2xl">
                {stat.value}
              </p>
              <p className="mt-1 text-[9px] font-semibold uppercase tracking-wider text-white/50 sm:text-[11px]">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </motion.section>

      {/* Overview Cards */}
      <motion.section
        variants={stagger}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 gap-4 sm:grid-cols-3"
      >
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </motion.section>

      {/* Continue Learning */}
      <section className="space-y-5">
        <SectionHeading
          eyebrow="Your learning journey"
          title={t('dashboard.continueLearning')}
          action={
            <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)]">
              {continueWatching.length} in progress
            </span>
          }
        />

        {continueWatching.length > 0 ? (
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 gap-5 xl:grid-cols-2"
          >
            {continueWatching.map((v) => (
              <motion.article
                key={v.id}
                variants={fadeUp}
                whileHover={cardHover}
                className="group overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm transition-colors"
              >
                <div className="flex flex-col gap-4 p-5 sm:flex-row">
                  <div className="relative h-44 w-full shrink-0 overflow-hidden rounded-xl bg-[var(--surface-muted)] sm:h-28 sm:w-40">
                    <CourseImage
                      src={v.thumbnailUrl}
                      title={v.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/20">
                      <div className="flex h-10 w-10 scale-90 items-center justify-center rounded-full bg-white text-[#171321] opacity-0 shadow-xl transition-all group-hover:scale-100 group-hover:opacity-100">
                        <Play size={17} fill="currentColor" />
                      </div>
                    </div>
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <span className="inline-flex rounded-md bg-[#B293E2]/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#9B79CC] dark:text-[#C7A9F0]">
                        {v.category || 'Learning'}
                      </span>

                      <h3 className="line-clamp-2 text-sm font-bold leading-6 text-[var(--text-primary)]">
                        {v.title}
                      </h3>
                    </div>

                    <CourseProgress
                      percentage={v.progress?.completionPercentage}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] bg-[var(--surface-muted)]/60 px-5 py-3">
                  <span className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                    <Clock size={13} />
                    {v.estimatedTime || '10 mins'}
                  </span>

                  <Link
                    to={`/video/${v.id}`}
                    className="inline-flex items-center gap-2 rounded-lg bg-[var(--primary)] px-3.5 py-2 text-xs font-bold text-white transition-all hover:opacity-90"
                  >
                    <Play size={13} fill="currentColor" />
                    {t('dashboard.continue')}
                  </Link>
                </div>
              </motion.article>
            ))}
          </motion.div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-5 py-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#B293E2]/10 text-[#A483D1]">
              <BookOpen size={25} />
            </div>

            <h3 className="mt-4 text-base font-bold text-[var(--text-primary)]">
              {t('dashboard.noActiveCourses')}
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[var(--text-secondary)]">
              {t('dashboard.catalogPrompt')}
            </p>

            <Link
              to="/library"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--primary)] px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            >
              Explore Library
              <ArrowRight size={15} />
            </Link>
          </div>
        )}
      </section>

      {/* Recommended + Latest */}
      <div className="grid grid-cols-1 gap-8 xl:grid-cols-5">

        {/* Recommended */}
        <section className="space-y-5 xl:col-span-3">
          <SectionHeading
            eyebrow="Handpicked for you"
            title={t('dashboard.recommended')}
            action={
              <Link
                to="/library"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] transition-opacity hover:opacity-75"
              >
                View library
                <ArrowRight size={14} />
              </Link>
            }
          />

          <div className="space-y-3">
            {recommended.length > 0 ? (
              recommended.map((v, index) => (
                <motion.article
                  key={v.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.07 }}
                  whileHover={{ x: 3 }}
                  className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 shadow-sm transition-colors sm:gap-4 sm:p-4"
                >
                  <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-[var(--surface-muted)] sm:h-[76px] sm:w-28">
                    <CourseImage
                      src={v.thumbnailUrl}
                      title={v.title}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#A483D1]">
                      {v.category || 'Learning'}
                    </span>

                    <h3 className="mt-1 truncate text-sm font-bold text-[var(--text-primary)]">
                      {v.title}
                    </h3>

                    <p className="mt-1 line-clamp-1 text-xs text-[var(--text-secondary)]">
                      {v.description}
                    </p>
                  </div>

                  <Link
                    to={`/video/${v.id}`}
                    aria-label={`Open ${v.title}`}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] text-[var(--text-secondary)] transition-all hover:border-[#B293E2] hover:bg-[#B293E2]/10 hover:text-[#A483D1]"
                  >
                    <ChevronRight size={17} />
                  </Link>
                </motion.article>
              ))
            ) : (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
                <GraduationCap
                  size={28}
                  className="mx-auto text-[var(--text-muted)]"
                />
                <p className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
                  {t('dashboard.allEnrolled')}
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Recently Added */}
        <section className="space-y-5 xl:col-span-2">
          <SectionHeading
            eyebrow="Explore what's new"
            title={t('dashboard.newAdditions')}
          />

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
            {recentAdded.length > 0 ? (
              <div className="space-y-4">
                {recentAdded.map((v, index) => (
                  <motion.div
                    key={v.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.07 }}
                  >
                    <Link
                      to={`/video/${v.id}`}
                      className="group flex items-start gap-3"
                    >
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#B293E2]/10 text-[11px] font-bold text-[#A483D1]">
                        {String(index + 1).padStart(2, '0')}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="line-clamp-2 text-sm font-semibold leading-5 text-[var(--text-primary)] transition-colors group-hover:text-[#A483D1]">
                          {v.title}
                        </h3>

                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[10px] font-medium uppercase tracking-wide text-[var(--text-muted)]">
                          <span>{v.category}</span>
                          {v.difficulty && (
                            <>
                              <span>·</span>
                              <span>{v.difficulty}</span>
                            </>
                          )}
                        </div>
                      </div>

                      <ArrowRight
                        size={15}
                        className="mt-1 shrink-0 text-[var(--text-muted)] transition-all group-hover:translate-x-1 group-hover:text-[#A483D1]"
                      />
                    </Link>

                    {index !== recentAdded.length - 1 && (
                      <div className="mt-4 border-b border-[var(--border)]" />
                    )}
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center">
                <Layers3
                  size={27}
                  className="mx-auto text-[var(--text-muted)]"
                />
                <p className="mt-3 text-sm text-[var(--text-secondary)]">
                  No new courses available.
                </p>
              </div>
            )}

            <Link
              to="/library"
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] py-2.5 text-xs font-bold text-[var(--text-secondary)] transition-all hover:border-[#B293E2] hover:bg-[#B293E2]/10 hover:text-[#A483D1]"
            >
              Browse all courses
              <ArrowRight size={14} />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
