
import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  Calendar,
  Share2,
  Shield,
  BookOpen,
  Sparkles,
  Check,
  FileText,
    ChevronRight
} from 'lucide-react';
import { motion } from 'framer-motion';
import { api, useStore } from '../store/useStore';
import { useTranslation } from '../utils/translations';

const imageFallback =
  'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1200';

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.25, 0.8, 0.25, 1] }
  }
};

const normalizeCategory = (category = '') =>
  String(category).toLowerCase().replace(/[^a-z0-9]/g, '');

const Skeleton = () => (
  <div className="mx-auto w-full min-w-0 max-w-5xl space-y-6 pb-16">
    <div className="flex w-full items-center justify-between gap-4">
      <div className="h-9 w-36 animate-pulse rounded-xl bg-(--surface-muted)" />
      <div className="h-9 w-28 animate-pulse rounded-xl bg-(--surface-muted)" />
    </div>

    <div className="w-full overflow-hidden rounded-3xl border border-(--border) bg-(--surface)">
      <div className="h-56 w-full animate-pulse bg-(--surface-muted) sm:h-72 lg:h-96" />

      <div className="w-full space-y-6 p-6 sm:p-8 lg:p-10">
        <div className="flex flex-wrap gap-3">
          <div className="h-7 w-24 animate-pulse rounded-lg bg-(--surface-muted)" />
          <div className="h-7 w-32 animate-pulse rounded-lg bg-(--surface-muted)" />
        </div>

        <div className="space-y-3">
          <div className="h-8 w-full animate-pulse rounded-lg bg-(--surface-muted)" />
          <div className="h-8 w-4/5 animate-pulse rounded-lg bg-(--surface-muted)" />
          <div className="h-4 w-2/3 animate-pulse rounded-lg bg-(--surface-muted)" />
        </div>

        <div className="flex items-center gap-3 border-t border-(--border) pt-6">
          <div className="h-11 w-11 animate-pulse rounded-2xl bg-(--surface-muted)" />
          <div className="space-y-2">
            <div className="h-3 w-32 animate-pulse rounded bg-(--surface-muted)" />
            <div className="h-3 w-44 animate-pulse rounded bg-(--surface-muted)" />
          </div>
        </div>

        <div className="space-y-3 pt-3">
          {[100, 95, 88, 100, 72, 94, 82].map((width, index) => (
            <div
              key={index}
              className="h-3 animate-pulse rounded bg-(--surface-muted)"
              style={{ width: `${width}%` }}
            />
          ))}
        </div>
      </div>
    </div>
  </div>
);

export default function ArticleReader() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useStore();
  const { t, language } = useTranslation();

  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchArticle = async () => {
      try {
        setLoading(true);

        const res = await api.get(`/articles/${id}`);

        if (isMounted) {
          setArticle(res.data);
        }
      } catch {
        if (isMounted) {
          addToast('Article not found or access restricted', 'danger');
          navigate('/blogs');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchArticle();

    return () => {
      isMounted = false;
    };
  }, [id, navigate, addToast]);

  useEffect(() => {
    if (!copied) return undefined;

    const timeout = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timeout);
  }, [copied]);

  const formatDate = (date) =>
    new Date(date).toLocaleDateString(
      language === 'hi' ? 'hi-IN' : 'en-IN',
      {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }
    );

  const getCategoryStyle = (category) => {
    const normalized = normalizeCategory(category);

    if (
      normalized === 'ai' ||
      normalized.includes('artificialintelligence')
    ) {
      return 'border-(--primary)/20 bg-(--primary)/10 text-(--primary)';
    }

    if (
      normalized.includes('cybersecurity') ||
      normalized === 'cyber'
    ) {
      return 'border-(--accent)/20 bg-(--accent)/10 text-(--accent)';
    }

    return 'border-(--border) bg-(--surface-muted) text-(--text-secondary)';
  };

  const estimateReadTime = (content) => {
    const words = content?.split(/\s+/).filter(Boolean).length || 0;
    return `${Math.max(1, Math.ceil(words / 200))} ${t('blogs.minRead')}`;
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      addToast(t('blogs.linkCopied'), 'success');
    } catch {
      addToast('Unable to copy article link', 'danger');
    }
  };

  if (loading) {
    return <Skeleton />;
  }

  if (!article) return null;

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={fadeUp}
      className="mx-auto flex w-full min-w-0 max-w-5xl flex-col gap-6 pb-16"
    >
      {/* Breadcrumb and actions */}
      <div className="flex w-full flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs">
          <Link
            to="/blogs"
            className="inline-flex items-center gap-2 rounded-xl py-2 font-semibold text-(--text-secondary) transition-colors hover:text-(--primary)"
          >
            <ArrowLeft size={16} />
            {t('blogs.backToPublications')}
          </Link>

          <ChevronRight size={14} className="text-(--text-muted)" />

          <span className="max-w-[180px] truncate font-medium text-(--text-muted) sm:max-w-xs">
            {article.title}
          </span>
        </div>

        <button
          type="button"
          onClick={handleShare}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-(--border) bg-(--surface) px-4 py-2.5 text-xs font-bold text-(--text-secondary) shadow-(--shadow-card) transition-all hover:border-(--primary)/40 hover:text-(--primary) active:scale-[0.98]"
        >
          {copied ? <Check size={15} /> : <Share2 size={15} />}
          {copied ? 'Copied!' : t('blogs.shareArticle')}
        </button>
      </div>

      {/* Article */}
      <article className="w-full min-w-0 overflow-hidden rounded-3xl border border-(--border) bg-(--surface) shadow-(--shadow-card)">

        {/* Editorial hero */}
        <div className="group relative h-56 w-full overflow-hidden bg-(--surface-muted) sm:h-72 lg:h-[390px]">
          <img
            src={article.imageUrl || imageFallback}
            alt={article.title}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = imageFallback;
            }}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.025]"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/10" />

          <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full border border-white/20 bg-black/30 px-3.5 py-2 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md sm:left-7 sm:top-7">
            <BookOpen size={13} />
            State Learning Portal
          </div>

          <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 sm:bottom-7 sm:left-7 sm:right-7">
            <div className="space-y-2">
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/70">
                Official Knowledge Publication
              </span>
              <div className="h-1 w-12 rounded-full bg-(--accent)" />
            </div>

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 backdrop-blur-md">
              <img
                src="/rajasthan_logo.png"
                alt="Rajasthan Government Emblem"
                className="h-full w-full object-contain p-1.5"
              />
            </div>
          </div>
        </div>

        {/* Article heading */}
        <div className="w-full space-y-6 p-6 sm:p-8 lg:p-10">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center rounded-lg border px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider ${getCategoryStyle(
                article.category
              )}`}
            >
              {article.category}
            </span>

            {!article.published && (
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-1.5 text-[10px] font-bold text-red-500">
                <Shield size={12} />
                {t('blogs.draftStatus')}
              </span>
            )}

            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-(--text-muted)">
              <Calendar size={14} />
              {formatDate(article.createdAt)}
            </span>
          </div>

          <div className="max-w-4xl space-y-4">
            <h1 className="break-words text-2xl font-bold leading-[1.25] tracking-tight text-(--text-primary) sm:text-3xl lg:text-[40px]">
              {article.title}
            </h1>

            <div className="h-1 w-16 rounded-full bg-linear-to-r from-(--primary) to-(--accent)" />
          </div>

          {/* Author information */}
          <div className="flex flex-wrap items-center justify-between gap-5 border-t border-(--border) pt-6">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-(--primary)/20 bg-(--primary)/10 text-sm font-bold uppercase text-(--primary)">
                {article.author?.name
                  ? article.author.name.charAt(0)
                  : 'A'}
              </div>

              <div className="min-w-0">
                <p className="text-sm font-bold text-(--text-primary)">
                  {article.author?.name || t('blogs.officialRep')}
                </p>

                <p className="truncate text-[11px] text-(--text-muted)">
                  {article.author?.email ||
                    'doitc.circular@rajasthan.gov.in'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 rounded-xl border border-(--border) bg-(--surface-muted) px-3.5 py-2.5">
                <Clock size={15} className="text-(--primary)" />
                <span className="text-xs font-semibold text-(--text-secondary)">
                  {estimateReadTime(article.content)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Summary */}
        {article.summary && (
          <div className="px-6 pb-2 sm:px-8 lg:px-10">
            <div className="relative overflow-hidden rounded-2xl border border-(--primary)/15 bg-(--primary)/5 p-5 sm:p-6">
              <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-(--primary)/10 blur-3xl" />

              <div className="relative flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-(--primary)/15 bg-(--surface) text-(--primary)">
                  <Sparkles size={18} />
                </div>

                <div className="min-w-0 space-y-2">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-(--primary)">
                    Article Overview
                  </p>

                  <blockquote className="break-words text-sm font-medium leading-7 text-(--text-secondary) sm:text-base">
                    {article.summary}
                  </blockquote>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Article content */}
        <div className="w-full min-w-0 px-6 py-8 sm:px-8 lg:px-10 lg:py-10">
          <div className="mb-7 flex items-center gap-3 border-b border-(--border) pb-5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-(--primary)/10 text-(--primary)">
              <FileText size={18} />
            </div>

            <div>
              <h2 className="text-sm font-bold text-(--text-primary)">
                Article Content
              </h2>
              <p className="mt-0.5 text-[11px] text-(--text-muted)">
                Read the complete publication below
              </p>
            </div>
          </div>

          <div className="w-full max-w-none whitespace-pre-wrap break-words text-sm leading-[2] text-(--text-secondary) sm:text-[15px] sm:leading-[2.05]">
            {article.content}
          </div>
        </div>

        {/* Official disclaimer */}
        <div className="flex flex-col gap-4 border-t border-(--border) bg-(--surface-muted)/60 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
          <div className="flex items-start gap-2.5">
            <Shield
              size={16}
              className="mt-0.5 shrink-0 text-(--text-muted)"
            />

            <span className="text-[10px] font-medium leading-5 text-(--text-muted)">
              {t('blogs.docDisclaimer')}
            </span>
          </div>

          <Link
            to="/blogs"
            className="inline-flex shrink-0 items-center gap-2 text-xs font-bold text-(--primary) transition-all hover:gap-3"
          >
            <ArrowLeft size={14} />
            {t('blogs.backToPublications')}
          </Link>
        </div>
      </article>

      {/* Bottom navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-(--border) bg-(--surface) px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-(--primary)/10 text-(--primary)">
            <BookOpen size={16} />
          </div>

          <div>
            <p className="text-xs font-bold text-(--text-primary)">
              Continue exploring
            </p>
            <p className="text-[10px] text-(--text-muted)">
              Discover more knowledge and publications
            </p>
          </div>
        </div>

        <Link
          to="/blogs"
          className="inline-flex items-center gap-2 rounded-xl bg-(--primary) px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-(--primary)/15 transition-all hover:brightness-110 active:scale-[0.98]"
        >
          View all articles
          <ArrowLeft size={14} className="rotate-180" />
        </Link>
      </div>
    </motion.div>
  );
}
