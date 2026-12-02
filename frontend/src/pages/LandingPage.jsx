import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, ArrowRight, X, Menu, Globe,
  PlayCircle, Award, FileText, Users, BookOpen,
  Monitor, Shield, Brain, Cloud, Database, BarChart2,
  CheckCircle, Star, ChevronRight, Phone, Mail, MapPin,
  TrendingUp, Cpu, Lock, Sparkles, GraduationCap,
  ArrowUpRight, Clock3
} from 'lucide-react';
import { api, useStore } from '../store/useStore';
import { useTranslation } from '../utils/translations';

/* ─────────────────────────────────────────────────────────────
   SECTORS
───────────────────────────────────────────────────────────── */

const SECTORS = [
  { icon: Monitor, label: 'IT & Software', key: 'it' },
  { icon: Brain, label: 'Artificial Intelligence', key: 'ai' },
  { icon: Shield, label: 'Cybersecurity', key: 'cyber' },
  { icon: Cloud, label: 'Cloud Computing', key: 'cloud' },
  { icon: Database, label: 'Data Science', key: 'data' },
  { icon: BarChart2, label: 'Management', key: 'management' },
  { icon: BookOpen, label: 'E-Governance', key: 'egov' },
  { icon: Cpu, label: 'Digital Literacy', key: 'digital' },
  { icon: TrendingUp, label: 'Finance & Accounts', key: 'finance' },
  { icon: Lock, label: 'Compliance & Law', key: 'compliance' },
  { icon: Users, label: 'Leadership', key: 'leadership' },
  { icon: Globe, label: 'Languages', key: 'languages' },
];

/* ─────────────────────────────────────────────────────────────
   STATIC FALLBACK COURSES
───────────────────────────────────────────────────────────── */

const STATIC_COURSES = [
  {
    id: 'ai-gov',
    title: 'Generative AI for Government Officers',
    instructor: 'Dr. Alok Sharma',
    category: 'Artificial Intelligence',
    rating: 4.8,
    students: 3200,
    duration: '6 weeks',
    thumbnail: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=80&w=600&auto=format&fit=crop',
    translationKey: 'aiGov',
  },
  {
    id: 'cyber-essentials',
    title: 'Cybersecurity Essentials for Civil Servants',
    instructor: 'Priya Verma, CISA',
    category: 'Cybersecurity',
    rating: 4.9,
    students: 5100,
    duration: '4 weeks',
    thumbnail: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=600&auto=format&fit=crop',
    translationKey: 'cyberEssentials',
  },
  {
    id: 'cloud-gov',
    title: 'Cloud Infrastructure for State Departments',
    instructor: 'Manish Singh',
    category: 'Cloud Computing',
    rating: 4.7,
    students: 2800,
    duration: '8 weeks',
    thumbnail: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=600&auto=format&fit=crop',
    translationKey: 'cloudGov',
  },
  {
    id: 'data-analysis',
    title: 'Data Analysis for Policy Making',
    instructor: 'Dr. Kavita Mehra',
    category: 'Data Science',
    rating: 4.6,
    students: 1900,
    duration: '5 weeks',
    thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=600&auto=format&fit=crop',
    translationKey: 'dataAnalysis',
  },
];

/* ─────────────────────────────────────────────────────────────
   SHARED ANIMATION
───────────────────────────────────────────────────────────── */

const reveal = {
  hidden: { opacity: 0, y: 22 },
  visible: { opacity: 1, y: 0 },
};

const revealTransition = {
  duration: 0.55,
  ease: [0.22, 1, 0.36, 1],
};

/* ─────────────────────────────────────────────────────────────
   STAR RATING
───────────────────────────────────────────────────────────── */

function Stars({ rating }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`w-3.5 h-3.5 ${star <= Math.round(rating)
            ? 'fill-(--accent) text-(--accent)'
            : 'text-(--border-strong)'
            }`}
        />
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   SECTION HEADING
───────────────────────────────────────────────────────────── */

function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  actionLabel,
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5 mb-9">
      <div className="max-w-2xl">
        <div className="inline-flex items-center gap-2 mb-3">
          <span className="w-6 h-[2px] rounded-full bg-(--accent)" />
          <p className="text-xs font-bold tracking-[0.16em] uppercase text-(--accent)">
            {eyebrow}
          </p>
        </div>

        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-(--text-primary)">
          {title}
        </h2>

        {description && (
          <p className="text-sm sm:text-[15px] text-(--text-secondary) mt-2 leading-relaxed">
            {description}
          </p>
        )}
      </div>

      {action && (
        <Link
          to={action}
          className="inline-flex items-center gap-2 text-sm font-semibold text-(--primary) hover:text-(--accent) transition-colors group shrink-0"
        >
          {actionLabel}
          <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   COURSE CARD
───────────────────────────────────────────────────────────── */

function CourseCard({ course, to }) {
  const { t } = useTranslation();

  const title = course.translationKey
    ? t(`landing.coursesData.${course.translationKey}.title`, course.title)
    : course.title;

  const instructor = course.translationKey
    ? t(`landing.coursesData.${course.translationKey}.instructor`, course.instructor)
    : course.instructor || course.author || 'DoIT&C Instructor';

  const category = course.translationKey
    ? t(`landing.coursesData.${course.translationKey}.category`, course.category)
    : course.category || 'Technology';

  const duration = course.translationKey
    ? t(`landing.coursesData.${course.translationKey}.duration`, course.duration)
    : course.duration || '4 weeks';

  const isComingSoon = course.comingSoon;

  const cardContent = (
    <div className="lms-card h-full flex flex-col overflow-hidden group">
      <div className="relative aspect-[16/9] overflow-hidden bg-(--surface-muted)">
        <img
          src={course.thumbnail || course.thumbnailUrl || course.thumbnail_url}
          alt={title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />

        <div className="absolute top-3 left-3">
          <span className="badge text-[10px] font-bold backdrop-blur-md">
            {category}
          </span>
        </div>

        {isComingSoon && (
          <div className="absolute top-3 right-3">
            <span className="inline-flex items-center gap-1 rounded-full bg-black/65 text-white px-3 py-1.5 text-[10px] font-bold backdrop-blur-md">
              <Clock3 className="w-3 h-3" />
              Coming Soon
            </span>
          </div>
        )}

        <div className="absolute bottom-3 left-4 flex items-center gap-2 text-white">
          <PlayCircle className="w-4 h-4" />
          <span className="text-xs font-semibold">{duration}</span>
        </div>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-center gap-2 mb-3">
          <span className="w-1.5 h-1.5 rounded-full bg-(--success)" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-(--text-muted)">
            {isComingSoon ? 'Upcoming Course' : 'Featured Course'}
          </span>
        </div>

        <h3 className="text-[15px] font-bold text-(--text-primary) leading-snug mb-2 line-clamp-2 flex-1">
          {title}
        </h3>

        <p className="text-xs text-(--text-secondary) mb-4">
          {instructor}
        </p>

        <div className="flex items-center gap-2 mb-4">
          <span className="text-sm font-bold text-(--accent)">
            {course.rating || '4.7'}
          </span>

          <Stars rating={course.rating || 4.7} />

          <span className="text-[11px] text-(--text-muted)">
            ({(course.students || 0).toLocaleString?.() || course.students || '1,200'})
          </span>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-(--border)">
          <span className="text-xs text-(--text-secondary) flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" />
            Self-paced learning
          </span>

          <span className={`text-xs font-bold ${isComingSoon ? 'text-(--warning)' : 'text-(--success)'
            }`}>
            {isComingSoon ? 'Coming Soon' : t('landing.free', 'Free')}
          </span>
        </div>
      </div>
    </div>
  );

  if (isComingSoon) {
    return (
      <div className="h-full cursor-not-allowed opacity-85">
        {cardContent}
      </div>
    );
  }

  return (
    <Link to={to} className="block h-full">
      {cardContent}
    </Link>
  );
}

/* ─────────────────────────────────────────────────────────────
   LANDING PAGE
───────────────────────────────────────────────────────────── */

export default function LandingPage() {
  const { isAuthenticated, user } = useStore();

  const [courses, setCourses] = useState([]);
  const [articles, setArticles] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  const [showAnnouncement, setShowAnnouncement] = useState(false);

  const { t, language, setLanguage } = useTranslation();

  /* ── Existing API functionality ── */

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [artRes] = await Promise.all([
          api.get('/articles'),
        ]);

        setArticles(artRes.data.slice(0, 3));
      } catch {
        // Silent fallback
      }

      if (isAuthenticated) {
        try {
          const vidRes = await api.get('/videos');
          setCourses(vidRes.data.slice(0, 4));
        } catch {
          // Silent fallback
        }
      }
    };

    fetchData();
  }, [isAuthenticated]);

  /* ── Bilingual announcement popup ── */

  useEffect(() => {
    const dismissed = sessionStorage.getItem('brab_announcement_dismissed');

    if (!dismissed) {
      const timer = setTimeout(() => {
        setShowAnnouncement(true);
      }, 700);

      return () => clearTimeout(timer);
    }
  }, []);

  const closeAnnouncement = () => {
    setShowAnnouncement(false);
    sessionStorage.setItem('brab_announcement_dismissed', 'true');
  };

  /* ── Existing course logic ── */

  const displayedCourses = (
    courses.length > 0 ? courses : STATIC_COURSES
  ).map((course) => {
    const isAiOrCyber =
      course.category?.toLowerCase().includes('artificial intelligence') ||
      course.category?.toLowerCase().includes('cybersecurity');

    return {
      ...course,
      comingSoon: !isAiOrCyber,
    };
  });

  /* ── Search navigation ── */

  const searchUrl = `/dashboard${searchQuery ? `?q=${encodeURIComponent(searchQuery)}` : ''
    }`;

  const closeMenu = () => setMenuOpen(false);

  /* ─────────────────────────────────────────────────────────
     RENDER
  ───────────────────────────────────────────────────────── */

  return (
    <div className="min-h-screen bg-(--app-bg) text-(--text-primary)">


      {/* ANNOUNCEMENT POPUP */}

      <AnimatePresence>
        {showAnnouncement && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeAnnouncement}
            className="fixed inset-0 z-100 flex items-center justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-5"
            role="presentation"
          >
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              transition={{
                duration: 0.4,
                ease: [0.22, 1, 0.36, 1],
              }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="announcement-title"
              className="relative w-full max-w-145 max-h-[82dvh] overflow-y-auto overscroll-contain rounded-3xl bg-(--surface) border border-(--border) shadow-2xl"
            >
              {/* HEADER */}

              <div className="relative overflow-hidden bg-linear-to-br from-[#211a30] via-[#39264f] to-[#594078] px-5 sm:px-8 pt-5 pb-5">

                <div className="absolute -top-20 -right-16 w-64 h-64 rounded-full border border-white/10 pointer-events-none" />

                <div className="absolute -bottom-28 -left-16 w-64 h-64 rounded-full bg-white/5 blur-2xl pointer-events-none" />

                <button
                  onClick={closeAnnouncement}
                  aria-label={language === 'hi' ? 'बंद करें' : 'Close announcement'}
                  className="absolute top-4 right-4 z-10 w-9 h-9 rounded-xl flex items-center justify-center text-white/75 bg-white/10 hover:bg-white/20 hover:text-white transition-all"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="relative z-10 text-center">

                  <div className="inline-flex items-center gap-2 rounded-full border border-[#d7bd8e]/30 bg-[#d7bd8e]/10 px-4 py-2 mb-5">
                    <Sparkles className="w-4 h-4 text-[#e4c993]" />

                    <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.13em] text-[#e4c993]">
                      {language === 'hi'
                        ? 'विशेष घोषणा'
                        : 'SPECIAL ANNOUNCEMENT'}
                    </span>
                  </div>

                  <h2
                    id="announcement-title"
                    className="text-lg sm:text-xl font-extrabold text-white leading-snug"
                  >
                    {language === 'hi'
                      ? 'राजस्थान पुलिस के सहयोग एवं तत्वावधान में'
                      : 'With the Support and Under the Aegis of Rajasthan Police'}
                  </h2>

                  <div className="w-14 h-1 rounded-full bg-[#d7bd8e] mx-auto mt-3" />

                  <p className="text-xs text-white/70 mt-3">
                    {language === 'hi'
                      ? 'एक विशेष सामाजिक एवं शैक्षणिक पहल'
                      : 'A Special Social and Educational Initiative'}
                  </p>

                </div>
              </div>

              {/* MAIN CONTENT */}

              <div className="px-4 sm:px-6 py-4">

                {/* BRAB FOUNDATION */}

                <div className="rounded-2xl border border-(--border) bg-(--surface-muted)/60 p-4">

                  <div className="flex items-start gap-3">

                    <div className="w-11 h-11 shrink-0 rounded-xl bg-(--primary-soft) flex items-center justify-center">
                      <Award className="w-5 h-5 text-(--primary)" />
                    </div>

                    <div className="min-w-0 flex-1">

                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-(--accent) mb-2">
                        {language === 'hi'
                          ? 'सामाजिक संस्था'
                          : 'SOCIAL ORGANIZATION'}
                      </p>

                      <h3 className="text-base sm:text-lg font-extrabold text-(--text-primary) leading-snug">
                        {language === 'hi'
                          ? 'डॉ. बी.आर. अंबेडकर ब्लड फाउंडेशन'
                          : 'Dr. B.R. Ambedkar Blood Foundation'}
                      </h3>

                      <p className="text-sm font-bold text-(--primary) mt-1">
                        (BRAB FOUNDATION)
                      </p>

                      <p className="text-xs text-(--text-secondary) mt-3">
                        {language === 'hi'
                          ? 'पंजीकृत — भारत सरकार'
                          : 'Registered — Government of India'}
                      </p>

                      <div className="mt-3 pt-3 border-t border-(--border)">

                        <p className="text-xs text-(--text-muted)">
                          {language === 'hi' ? 'संस्थापक' : 'Founder'}
                        </p>

                        <p className="text-sm font-bold text-(--text-primary) mt-1">
                          {language === 'hi'
                            ? 'मनोज कुमार बेरवा'
                            : 'Manoj Kumar Berwa'}
                        </p>

                      </div>
                    </div>
                  </div>
                </div>

                {/* COLLABORATION */}

                <div className="flex items-center gap-3 my-3">

                  <div className="flex-1 h-px bg-(--border)" />

                  <span className="text-[10px] font-bold tracking-widest text-(--text-muted)">
                    {language === 'hi'
                      ? 'एवं'
                      : 'IN COLLABORATION WITH'}
                  </span>

                  <div className="flex-1 h-px bg-(--border)" />

                </div>

                {/* GENMATRIXO */}

                <div className="rounded-2xl border border-(--border) bg-(--surface-muted)/60 p-5 sm:p-6">

                  <div className="flex items-start gap-3">

                    <div className="w-11 h-11 shrink-0 rounded-xl bg-(--primary-soft) flex items-center justify-center">
                      <Cpu className="w-5 h-5 text-(--primary)" />
                    </div>

                    <div className="flex-1">

                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-(--accent) mb-2">
                        {language === 'hi'
                          ? 'तकनीकी सहयोगी'
                          : 'TECHNOLOGY PARTNER'}
                      </p>

                      <h3 className="text-xl font-extrabold text-(--text-primary)">
                        Genmatrixo
                      </h3>

                      <div className="mt-3 pt-3 border-t border-(--border)">

                        <p className="text-xs text-(--text-muted)">
                          {language === 'hi' ? 'संस्थापक' : 'Founder'}
                        </p>

                        <p className="text-sm font-bold text-(--text-primary) mt-1">
                          {language === 'hi'
                            ? 'आशुतोष मिश्रा'
                            : 'Ashutosh Mishra'}
                        </p>

                      </div>
                    </div>
                  </div>
                </div>

                {/* INITIATIVE LOCATION */}

                <div className="flex items-start gap-3 p-3 mt-3 rounded-xl bg-(--primary-soft)/60 border border-(--primary)/15">

                  <MapPin className="w-5 h-5 shrink-0 text-(--primary) mt-0.5" />

                  <div>
                    <p className="text-sm font-bold text-(--text-primary) leading-relaxed">
                      {language === 'hi'
                        ? 'चित्तौड़गढ़ जिले के विद्यालयों तथा ग्रामीण एवं शहरी क्षेत्रों में'
                        : 'Across schools and rural and urban areas of Chittorgarh district'}
                    </p>
                  </div>

                </div>

                {/* CONTINUE BUTTON */}

                <button
                  onClick={closeAnnouncement}
                  className="w-full mt-4 flex items-center justify-center gap-2 rounded-xl bg-(--primary) hover:bg-(--primary-hover) text-white font-bold text-sm py-3 px-5 shadow-lg shadow-(--primary)/20 transition-all duration-300 hover:-translate-y-0.5"
                >
                  {language === 'hi' ? 'आगे बढ़ें' : 'Continue'}

                  <ArrowRight className="w-4 h-4" />
                </button>

                <p className="text-center text-[10px] text-(--text-muted) mt-4">
                  {language === 'hi'
                    ? 'साथ मिलकर एक बेहतर भविष्य की ओर'
                    : 'Working Together Towards a Better Future'}
                </p>

              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>


      {/* YOUR EXISTING LANDING PAGE CONTENT STARTS HERE */}

      {/* ══════════════════════════════════════════════════════
          ACCESSIBILITY BAR
      ══════════════════════════════════════════════════════ */}

      <div className="border-b border-(--border) bg-(--surface)">
        <div className="max-w-330 mx-auto px-4 sm:px-6 py-2 flex justify-between items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 text-xs text-(--text-muted)">
            <Shield className="w-3.5 h-3.5 text-(--success)" />
            <span>Official Government Learning Portal</span>
          </div>

          <div className="flex items-center gap-3 ml-auto">
            <div className="flex items-center gap-2 text-xs text-(--text-secondary)">
              <button
                onClick={() => {
                  document.documentElement.style.fontSize = '14px';
                }}
                className="hover:text-(--primary) font-semibold transition-colors"
                title="Decrease Text Size"
                aria-label="Decrease text size"
              >
                A-
              </button>

              <button
                onClick={() => {
                  document.documentElement.style.fontSize = '16px';
                }}
                className="hover:text-(--primary) font-semibold transition-colors"
                title="Reset Text Size"
                aria-label="Reset text size"
              >
                A
              </button>

              <button
                onClick={() => {
                  document.documentElement.style.fontSize = '18px';
                }}
                className="hover:text-(--primary) font-semibold transition-colors"
                title="Increase Text Size"
                aria-label="Increase text size"
              >
                A+
              </button>
            </div>

            <span className="w-px h-4 bg-(--border-strong)" />

            <button
              onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-(--text-secondary) hover:text-(--primary) transition-colors"
            >
              <Globe className="w-3.5 h-3.5" />
              {language === 'en' ? 'हिन्दी' : 'English'}
            </button>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════
          NAVIGATION
      ══════════════════════════════════════════════════════ */}

      <nav className="sticky top-0 z-50 bg-(--surface)/95 backdrop-blur-xl border-b border-(--border)">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 h-[76px] flex items-center justify-between gap-5">

          {/* Logo */}

          <Link
            to="/"
            className="flex items-center gap-3 shrink-0"
            onClick={closeMenu}
          >
            <div className="w-11 h-11 rounded-xl bg-(--primary) flex items-center justify-center shadow-lg shadow-(--primary)/20">
              <span className="text-white font-bold text-xl">सु</span>
            </div>

            <div className="leading-tight">
              <div className="text-[16px] font-extrabold tracking-tight text-(--text-primary)">
                {t('common.aiCyberHub', 'Suraksha.AI')}
              </div>

              <div className="text-[10px] font-medium tracking-wide text-(--text-muted)">
                {t('common.govOfRaj', 'Government of Rajasthan')}
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}

          <div className="hidden lg:flex items-center gap-1">
            {[
              { label: t('nav.home', 'Home'), to: '/' },
              { label: t('nav.courses', 'Courses'), to: '/library' },
              { label: t('nav.blogsNav', 'Blogs'), to: '/blogs' },
              { label: t('nav.certificates', 'Certifications'), to: '/certificates' },
              ...(isAuthenticated && user?.role === 'admin'
                ? [{ label: t('nav.adminConsole', 'Admin'), to: '/admin/dashboard' }]
                : []),
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="px-4 py-2.5 rounded-lg text-sm font-semibold text-(--text-secondary) hover:text-(--primary) hover:bg-(--primary-soft) transition-all"
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* Desktop CTA */}

          <div className="hidden lg:flex items-center gap-3 shrink-0">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="btn-primary"
              >
                {t('landing.goDashboard', 'My Dashboard')}
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3 py-2 text-sm font-semibold text-(--text-secondary) hover:text-(--primary) transition-colors"
                >
                  {t('landing.signIn', 'Log in')}
                </Link>

                <Link to="/register" className="btn-primary">
                  {t('landing.register', 'Register Free')}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>

          {/* Mobile Toggle */}

          <button
            className="lg:hidden w-10 h-10 rounded-xl flex items-center justify-center text-(--text-primary) bg-(--surface-muted) hover:bg-(--primary-soft) transition-colors"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen
              ? <X className="w-5 h-5" />
              : <Menu className="w-5 h-5" />
            }
          </button>
        </div>

        {/* Mobile Navigation */}

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="lg:hidden overflow-hidden bg-(--surface) border-t border-(--border)"
            >
              <div className="max-w-[1320px] mx-auto px-5 py-5 flex flex-col gap-1">
                {[
                  { label: t('nav.home', 'Home'), to: '/' },
                  { label: t('nav.courses', 'Courses'), to: '/dashboard' },
                  { label: t('nav.blogsNav', 'Blogs'), to: '/blogs' },
                  { label: t('nav.certificates', 'Certifications'), to: '/certificates' },
                  ...(isAuthenticated && user?.role === 'admin'
                    ? [{ label: t('nav.adminConsole', 'Admin Panel'), to: '/admin/dashboard' }]
                    : []),
                ].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={closeMenu}
                    className="px-4 py-3 rounded-lg text-sm font-semibold text-(--text-secondary) hover:bg-(--primary-soft) hover:text-(--primary) transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}

                <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-(--border)">
                  {isAuthenticated ? (
                    <Link
                      to="/dashboard"
                      onClick={closeMenu}
                      className="btn-primary col-span-2"
                    >
                      {t('landing.goDashboard', 'My Dashboard')}
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  ) : (
                    <>
                      <Link
                        to="/login"
                        onClick={closeMenu}
                        className="btn-outline"
                      >
                        {t('landing.signIn', 'Log in')}
                      </Link>

                      <Link
                        to="/register"
                        onClick={closeMenu}
                        className="btn-primary"
                      >
                        {t('landing.register', 'Register')}
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* ══════════════════════════════════════════════════════
          HERO SECTION
      ══════════════════════════════════════════════════════ */}

      <section
        id="main"
        className="relative isolate overflow-hidden min-h-[590px] lg:min-h-[660px] flex items-center"
      >
        {/* Background */}

        <div
          className="absolute inset-0 -z-20 bg-cover bg-center"
          style={{ backgroundImage: "url('/hero_banner.png')" }}
        />

        {/* Theme-aware overlay */}

        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#171122]/95 via-[#302344]/85 to-[#302344]/45" />

        <div className="absolute -top-36 -right-28 w-[480px] h-[480px] rounded-full border border-white/10 pointer-events-none" />
        <div className="absolute -top-20 -right-12 w-[340px] h-[340px] rounded-full border border-white/10 pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-(--primary)/15 blur-[120px] rounded-full pointer-events-none" />

        <div className="max-w-[1320px] w-full mx-auto px-5 sm:px-6 py-20 lg:py-24">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{
              hidden: {},
              visible: {
                transition: {
                  staggerChildren: 0.12,
                },
              },
            }}
            className="max-w-3xl"
          >
            {/* Badge */}

            <motion.div variants={reveal} transition={revealTransition}>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 backdrop-blur-md px-4 py-2 mb-7">
                <Sparkles className="w-4 h-4 text-(--accent)" />

                <span className="text-[11px] sm:text-xs font-semibold text-white tracking-wide">
                  {t(
                    'landing.officialPortalBanner',
                    'Official E-Learning Portal · DoIT&C Rajasthan'
                  )}
                </span>
              </div>
            </motion.div>

            {/* Heading */}

            <motion.h1
              variants={reveal}
              transition={revealTransition}
              className="text-[clamp(34px,5.5vw,64px)] font-extrabold text-white leading-[1.13] tracking-tight mb-6"
            >
              {t('landing.heroTitleMain', 'Skill Up. Serve Better.')}
              <br />

              <span className="text-[#d2b6f5]">
                {t('landing.heroTitleSub', 'Lead the Digital India.')}
              </span>
            </motion.h1>

            {/* Description */}

            <motion.p
              variants={reveal}
              transition={revealTransition}
              className="text-base sm:text-lg text-white/75 leading-relaxed max-w-2xl mb-9"
            >
              {t(
                'landing.heroDesc',
                'Free professional courses for government officers and citizens. Earn verified credentials from the Department of IT & Communication.'
              )}
            </motion.p>

            {/* Search */}

            <motion.div
              variants={reveal}
              transition={revealTransition}
              className="max-w-2xl"
            >
              <div className="flex flex-col sm:flex-row gap-2 p-2 rounded-2xl bg-white shadow-2xl shadow-black/20">
                <div className="flex-1 flex items-center gap-3 px-3 min-w-0">
                  <Search className="w-5 h-5 text-(--primary) shrink-0" />

                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        window.location.href = searchUrl;
                      }
                    }}
                    placeholder={t(
                      'landing.searchPlaceholder',
                      'Search courses, topics, skills...'
                    )}
                    className="w-full py-3 outline-none bg-transparent text-sm sm:text-[15px] text-[#211c2b] placeholder:text-[#9891a2]"
                  />
                </div>

                <Link
                  to={searchUrl}
                  className="btn-primary rounded-xl px-7 py-3"
                >
                  {t('landing.searchBtn', 'Search')}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>

            {/* Quick links */}

            <motion.div
              variants={reveal}
              transition={revealTransition}
              className="flex flex-wrap items-center gap-2.5 mt-6"
            >
              <span className="text-xs text-white/55 font-medium mr-1">
                Popular:
              </span>

              {[
                t('landing.tagCyber', 'Cybersecurity'),
                t('landing.tagAI', 'AI & ML'),
                t('landing.tagCloud', 'Cloud'),
                t('landing.tagData', 'Data Analytics'),
                t('landing.tagGov', 'E-Governance'),
              ].map((tag) => (
                <Link
                  key={tag}
                  to="/dashboard"
                  className="text-xs text-white/80 hover:text-white border border-white/20 hover:border-white/50 bg-white/5 hover:bg-white/10 rounded-full px-3.5 py-1.5 transition-all"
                >
                  {tag}
                </Link>
              ))}
            </motion.div>
          </motion.div>
        </div>

        {/* Bottom decorative strip */}

        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-(--accent)/60 to-transparent" />
      </section>

      {/* ══════════════════════════════════════════════════════
          STATS SECTION
      ══════════════════════════════════════════════════════ */}

      <section className="relative z-10 -mt-1">
        <div className="max-w-330 mx-auto px-5 sm:px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              {
                value: '15,000+',
                label: t('landing.statLearners', 'Registered Learners'),
                icon: Users,
              },
              {
                value: '120+',
                label: t('landing.statCourses', 'Expert-Led Courses'),
                icon: BookOpen,
              },
              {
                value: '8,500+',
                label: t('landing.statCertificates', 'Certificates Issued'),
                icon: Award,
              },
              {
                value: '98%',
                label: t('landing.statSatisfaction', 'Learner Satisfaction'),
                icon: Star,
              },
            ].map(({ value, label, icon: Icon }, index) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ ...revealTransition, delay: index * 0.08 }}
                className="bg-(--surface) border border-(--border) rounded-2xl p-5 sm:p-6 shadow-(--shadow-card) flex items-center gap-4"
              >
                <div className="w-11 h-11 sm:w-12 sm:h-12 shrink-0 rounded-xl bg-(--primary-soft) flex items-center justify-center">
                  <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-(--primary)" />
                </div>

                <div className="min-w-0">
                  <div className="text-xl sm:text-2xl font-extrabold text-(--text-primary) tracking-tight">
                    {value}
                  </div>

                  <div className="text-[11px] sm:text-xs text-(--text-muted) font-medium mt-1">
                    {label}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          EXPLORE SECTORS
      ══════════════════════════════════════════════════════ */}

      <section className="py-20 sm:py-24">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-6">
          <SectionHeading
            eyebrow={t('landing.browseSector', 'Browse by Sector')}
            title={t('landing.exploreSectors', 'Explore Learning Sectors')}
            description={t(
              'landing.sectorsDesc',
              'Choose from 12 professional learning tracks'
            )}
            action="/dashboard"
            actionLabel={t('landing.viewAll', 'View all sectors')}
          />

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {SECTORS.map(({ icon: Icon, label, key }, index) => (
              <motion.div
                key={key}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ ...revealTransition, delay: index * 0.035 }}
              >
                <Link
                  to="/dashboard"
                  className="sector-tile group h-full min-h-[150px] justify-center"
                >
                  <div className="w-12 h-12 rounded-2xl bg-(--primary-soft) flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:bg-(--primary)">
                    <Icon className="w-6 h-6 text-(--primary) group-hover:text-white transition-colors" />
                  </div>

                  <span className="text-xs sm:text-[13px] font-semibold text-(--text-primary) text-center leading-snug">
                    {t(`landing.sectors.${key}`, label)}
                  </span>

                  <ArrowUpRight className="w-4 h-4 text-(--text-muted) opacity-0 group-hover:opacity-100 transition-all" />
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          FEATURED COURSES
      ══════════════════════════════════════════════════════ */}

      <section className="py-20 sm:py-24 bg-(--surface-muted)/60 border-y border-(--border)">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-6">
          <SectionHeading
            eyebrow={t('landing.featuredCourses', 'Featured Courses')}
            title={t('landing.startLearningToday', 'Start Learning Today')}
            description={t(
              'landing.featuredCoursesDesc',
              'All courses are free and certified by DoIT&C'
            )}
            action="/library"
            actionLabel={t('landing.allCourses', 'Explore all courses')}
          />

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {displayedCourses.map((course, index) => (
              <motion.div
                key={course.id || course._id}
                variants={reveal}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                transition={{ ...revealTransition, delay: index * 0.07 }}
                className="h-full"
              >
                <CourseCard
                  course={course}
                  to={isAuthenticated ? '/dashboard' : '/login'}
                />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          WHY CHOOSE US
      ══════════════════════════════════════════════════════ */}

      <section className="py-20 sm:py-24">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-6">
          <div className="max-w-2xl mx-auto text-center mb-12">
            <div className="inline-flex items-center gap-2 mb-3">
              <span className="w-6 h-[2px] rounded-full bg-(--accent)" />
              <p className="text-xs font-bold tracking-[0.16em] uppercase text-(--accent)">
                {t('landing.whyChooseUs', 'Why Choose Us')}
              </p>
              <span className="w-6 h-[2px] rounded-full bg-(--accent)" />
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold text-(--text-primary)">
              {t('landing.builtForGov', 'Built for Government Professionals')}
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                icon: Award,
                title: t(
                  'landing.featuresList.certTitle',
                  'Government-Verified Certificates'
                ),
                body: t(
                  'landing.featuresList.certDesc',
                  'All certificates are officially issued by DoIT&C, Government of Rajasthan — recognised across all state departments.'
                ),
              },
              {
                icon: PlayCircle,
                title: t(
                  'landing.featuresList.videoTitle',
                  'On-Demand Video Learning'
                ),
                body: t(
                  'landing.featuresList.videoDesc',
                  'Learn at your own pace with high-quality video lectures recorded by domain experts from leading institutions.'
                ),
              },
              {
                icon: Shield,
                title: t(
                  'landing.featuresList.secureTitle',
                  'Secure & Accessible'
                ),
                body: t(
                  'landing.featuresList.secureDesc',
                  'Built on government-grade infrastructure. Accessible from any device, with full support for assistive technologies.'
                ),
              },
              {
                icon: Globe,
                title: t(
                  'landing.featuresList.bilingualTitle',
                  'Bilingual Content'
                ),
                body: t(
                  'landing.featuresList.bilingualDesc',
                  'Courses available in both English and Hindi. Switch languages instantly from the navigation bar.'
                ),
              },
              {
                icon: Users,
                title: t(
                  'landing.featuresList.communityTitle',
                  'Community of Learners'
                ),
                body: t(
                  'landing.featuresList.communityDesc',
                  'Join 15,000+ government officers and citizens already upgrading their skills on this platform.'
                ),
              },
              {
                icon: TrendingUp,
                title: t(
                  'landing.featuresList.freeTitle',
                  '100% Free Access'
                ),
                body: t(
                  'landing.featuresList.freeDesc',
                  'Every course, every certificate — completely free. No subscription, no hidden fees, ever.'
                ),
              },
            ].map(({ icon: Icon, title, body }, index) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ ...revealTransition, delay: index * 0.06 }}
                className="group flex gap-4 p-6 rounded-2xl bg-(--surface) border border-(--border) hover:border-(--primary) hover:shadow-(--shadow-elevated) transition-all duration-300"
              >
                <div className="w-12 h-12 shrink-0 rounded-xl bg-(--primary-soft) flex items-center justify-center group-hover:bg-(--primary) transition-colors">
                  <Icon className="w-6 h-6 text-(--primary) group-hover:text-white transition-colors" />
                </div>

                <div>
                  <h3 className="text-[15px] font-bold text-(--text-primary) mb-2">
                    {title}
                  </h3>

                  <p className="text-[13px] text-(--text-secondary) leading-relaxed">
                    {body}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          LATEST ARTICLES
      ══════════════════════════════════════════════════════ */}

      <section className="py-20 sm:py-24 bg-(--surface-muted)/60 border-y border-(--border)">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-6">
          <SectionHeading
            eyebrow={t('landing.knowledgeHub', 'Knowledge Hub')}
            title={t('landing.latestArticles', 'Latest Articles & Blogs')}
            description="Stay informed with insights, updates and expert perspectives."
            action="/blogs"
            actionLabel={t('landing.allArticles', 'View all articles')}
          />

          <div className="grid md:grid-cols-3 gap-5">
            {(articles.length > 0 ? articles : [
              {
                title: t(
                  'landing.blogsData.cyber.title',
                  'Best Practices for Cybersecurity in Government Systems'
                ),
                category: t('landing.blogsData.cyber.category', 'Security'),
                author: { name: 'Priya Verma' },
                createdAt: '2026-06-10',
              },
              {
                title: t(
                  'landing.blogsData.ai.title',
                  'How AI is Transforming Public Service Delivery in India'
                ),
                category: t('landing.blogsData.ai.category', 'AI & Innovation'),
                author: { name: 'Dr. A. Sharma' },
                createdAt: '2026-06-08',
              },
              {
                title: t(
                  'landing.blogsData.cloud.title',
                  'Introduction to Cloud Computing for State Government Officers'
                ),
                category: t('landing.blogsData.cloud.category', 'Cloud'),
                author: { name: 'Manish Singh' },
                createdAt: '2026-06-05',
              },
            ]).map((article, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ ...revealTransition, delay: index * 0.08 }}
              >
                <Link to="/blogs" className="block h-full group">
                  <article className="lms-card h-full overflow-hidden flex flex-col">
                    <div className="h-1.5 bg-gradient-to-r from-(--primary) via-(--accent) to-(--primary)" />

                    <div className="p-6 sm:p-7 flex flex-col flex-1">
                      <div className="flex items-center justify-between gap-3 mb-5">
                        <span className="badge">
                          <FileText className="w-3 h-3" />
                          {article.category || t(
                            'landing.blogsData.defaultCategory',
                            'Government'
                          )}
                        </span>

                        <ArrowUpRight className="w-4 h-4 text-(--text-muted) group-hover:text-(--primary) transition-colors" />
                      </div>

                      <h3 className="text-base font-bold text-(--text-primary) leading-snug mb-5 line-clamp-3 flex-1 group-hover:text-(--primary) transition-colors">
                        {article.title}
                      </h3>

                      <div className="flex items-center justify-between gap-3 pt-4 border-t border-(--border) mt-auto">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-8 h-8 rounded-full bg-(--primary-soft) flex items-center justify-center text-xs font-bold text-(--primary) shrink-0">
                            {(article.author?.name || 'DA')
                              .slice(0, 2)
                              .toUpperCase()}
                          </div>

                          <span className="text-xs text-(--text-secondary) font-medium truncate">
                            {article.author?.name || t(
                              'landing.blogsData.defaultAuthor',
                              'DoIT&C'
                            )}
                          </span>
                        </div>

                        <span className="text-[11px] text-(--text-muted) shrink-0">
                          {article.createdAt
                            ? new Date(article.createdAt).toLocaleDateString(
                              'en-IN',
                              {
                                day: 'numeric',
                                month: 'short',
                              }
                            )
                            : 'Jun 2026'}
                        </span>
                      </div>
                    </div>
                  </article>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          CERTIFICATE CTA
      ══════════════════════════════════════════════════════ */}

      <section className="py-20 sm:py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-[#211a30]" />

        <div className="absolute -top-40 -right-20 w-[500px] h-[500px] rounded-full bg-[#735ba0]/25 blur-[120px]" />
        <div className="absolute -bottom-48 -left-20 w-[450px] h-[450px] rounded-full bg-[#c6a76b]/10 blur-[110px]" />

        <div className="relative max-w-[1320px] mx-auto px-5 sm:px-6 flex flex-col lg:flex-row items-center justify-between gap-12">
          <div className="max-w-2xl text-center lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#c6a76b]/30 bg-[#c6a76b]/10 px-4 py-2 mb-6">
              <Award className="w-4 h-4 text-[#c6a76b]" />
              <span className="text-xs font-bold tracking-wider uppercase text-[#d7bd8e]">
                {t('landing.certifications', 'Certifications')}
              </span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-tight mb-5">
              {t(
                'landing.earnCertificatesTitle',
                'Earn Certificates That Matter'
              )}
            </h2>

            <p className="text-sm sm:text-base text-white/65 leading-relaxed max-w-xl mx-auto lg:mx-0">
              {t(
                'landing.earnCertificatesDesc',
                'Complete any course and earn a government-verified digital certificate. Share it on professional networks or download as PDF. Your achievement, officially recognised.'
              )}
            </p>

            <div className="flex flex-wrap gap-3 mt-8 justify-center lg:justify-start">
              <Link
                to={isAuthenticated ? '/certificates' : '/register'}
                className="btn-primary"
              >
                {t('landing.getCertified', 'Get Certified')}
                <Award className="w-4 h-4" />
              </Link>

              <Link to="/dashboard" className="btn-outline-white">
                {t('landing.browseCourses', 'Browse Courses')}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Certificate Preview */}

          <motion.div
            initial={{ opacity: 0, y: 25, rotate: 2 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={{ once: true }}
            transition={revealTransition}
            className="w-full max-w-[370px] shrink-0"
          >
            <div className="relative bg-white rounded-2xl p-5 sm:p-7 shadow-2xl border border-[#c6a76b]/40">
              <div className="absolute inset-2 border border-[#c6a76b]/35 rounded-xl pointer-events-none" />

              <div className="relative">
                <div className="flex items-center gap-3 pb-4 border-b border-[#e7e1ef]">
                  <div className="w-11 h-11 rounded-xl bg-[#735ba0] flex items-center justify-center shrink-0">
                    <span className="text-white font-bold text-xl">सु</span>
                  </div>

                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#a9894d]">
                      {t(
                        'landing.certMockup.title',
                        'Certificate of Completion'
                      )}
                    </div>

                    <div className="text-sm font-extrabold text-[#211c2b]">
                      {t(
                        'landing.certMockup.platform',
                        'Suraksha.AI Platform'
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-center py-7">
                  <GraduationCap className="w-8 h-8 text-[#a9894d] mx-auto mb-3" />

                  <p className="text-[10px] text-[#898294] mb-2">
                    {t(
                      'landing.certMockup.certifiesThat',
                      'This certifies that'
                    )}
                  </p>

                  <h3 className="text-lg font-extrabold text-[#735ba0] mb-4">
                    {t(
                      'landing.certMockup.name',
                      'Rajesh Kumar Sharma'
                    )}
                  </h3>

                  <p className="text-[10px] text-[#898294] mb-2">
                    {t(
                      'landing.certMockup.completed',
                      'has successfully completed'
                    )}
                  </p>

                  <h4 className="text-sm font-bold text-[#211c2b] mb-5">
                    {t(
                      'landing.certMockup.course',
                      'Cybersecurity Fundamentals'
                    )}
                  </h4>

                  <div className="inline-flex items-center gap-2 text-[#23866b] bg-[#23866b]/10 rounded-full px-3 py-2">
                    <CheckCircle className="w-4 h-4" />

                    <span className="text-[10px] font-bold">
                      {t(
                        'landing.certMockup.verified',
                        'Verified by Government of Rajasthan'
                      )}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#e7e1ef] flex justify-between items-center">
                  <span className="text-[9px] text-[#898294]">
                    Department of IT & Communication
                  </span>

                  <Award className="w-6 h-6 text-[#a9894d]" />
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          FOOTER
      ══════════════════════════════════════════════════════ */}

      <footer className="relative bg-[#171322] text-white overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-[0.10] pointer-events-none"
          style={{ backgroundImage: "url('/students_studying.png')" }}
        />

        <div className="absolute inset-0 bg-gradient-to-b from-[#171322]/85 to-[#171322]/95 pointer-events-none" />

        <div className="relative z-10 max-w-[1320px] mx-auto px-5 sm:px-6 pt-16 pb-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-14">

            {/* Brand */}

            <div>
              <Link to="/" className="flex items-center gap-3 mb-5">
                <div className="w-11 h-11 rounded-xl bg-[#735ba0] flex items-center justify-center">
                  <span className="text-white font-bold text-xl">सु</span>
                </div>

                <div>
                  <div className="text-base font-extrabold">
                    {t('common.aiCyberHub', 'Suraksha.AI')}
                  </div>

                  <div className="text-[10px] text-white/50">
                    {t('common.govOfRaj', 'Government of Rajasthan')}
                  </div>
                </div>
              </Link>

              <p className="text-[13px] text-white/55 leading-relaxed mb-5">
                {t(
                  'landing.footer.desc',
                  'Official e-learning portal of the Department of Information Technology & Communication, Government of Rajasthan.'
                )}
              </p>

              <div className="inline-flex items-center gap-2 text-xs text-white/50">
                <Globe className="w-4 h-4 text-[#c6a76b]" />
                {t('landing.footer.india', 'India')}
              </div>
            </div>

            {/* Platform Links */}

            <div>
              <h4 className="text-xs font-bold uppercase tracking-[0.15em] text-[#c6a76b] mb-5">
                {t('landing.footer.platform', 'Platform')}
              </h4>

              <ul className="space-y-3">
                {[
                  { label: t('nav.courses', 'Browse Courses'), to: '/dashboard' },
                  { label: t('landing.goDashboard', 'My Dashboard'), to: '/dashboard' },
                  { label: t('nav.blogsNav', 'Read Blogs'), to: '/blogs' },
                  { label: t('nav.certificates', 'My Certificates'), to: '/certificates' },
                  ...(isAuthenticated && user?.role === 'admin'
                    ? [{
                      label: t('nav.adminConsole', 'Admin Panel'),
                      to: '/admin/dashboard',
                    }]
                    : []),
                ].map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="inline-flex items-center gap-2 text-[13px] text-white/55 hover:text-white hover:translate-x-1 transition-all"
                    >
                      <ChevronRight className="w-3.5 h-3.5 text-[#c6a76b]" />
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Account */}

            <div>
              <h4 className="text-xs font-bold uppercase tracking-[0.15em] text-[#c6a76b] mb-5">
                {t('landing.footer.account', 'Account')}
              </h4>

              <ul className="space-y-3">
                {[
                  { label: t('landing.signIn', 'Login'), to: '/login' },
                  { label: t('landing.register', 'Register'), to: '/register' },
                  { label: t('nav.profile', 'My Profile'), to: '/profile' },
                  {
                    label: t('landing.footer.resetPassword', 'Reset Password'),
                    to: '/forgot-password',
                  },
                ].map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="inline-flex items-center gap-2 text-[13px] text-white/55 hover:text-white hover:translate-x-1 transition-all"
                    >
                      <ChevronRight className="w-3.5 h-3.5 text-[#c6a76b]" />
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}

            <div>
              <h4 className="text-xs font-bold uppercase tracking-[0.15em] text-[#c6a76b] mb-5">
                {t('landing.footer.contact', 'Contact')}
              </h4>

              <ul className="space-y-4">
                <li className="flex items-start gap-3 text-[13px] text-white/55 leading-relaxed">
                  <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[#c6a76b]" />

                  {t(
                    'landing.footer.address',
                    'DoIT&C, Yojana Bhawan, Tilak Marg, Jaipur – 302005'
                  )}
                </li>

                <li className="flex items-center gap-3 text-[13px] text-white/55">
                  <Phone className="w-4 h-4 shrink-0 text-[#c6a76b]" />
                  0141-2226073
                </li>

                <li className="flex items-center gap-3 text-[13px] text-white/55 break-all">
                  <Mail className="w-4 h-4 shrink-0 text-[#c6a76b]" />
                  support.doitc@rajasthan.gov.in
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Footer */}

          <div className="pt-7 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-5">
            <p className="text-[11px] text-white/40 text-center md:text-left">
              {t(
                'landing.footer.copyright',
                '© 2026 Department of IT & Communication, Government of Rajasthan. All rights reserved.'
              )}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
              {[
                t('landing.footer.terms', 'Terms of Use'),
                t('landing.footer.privacy', 'Privacy Policy'),
                t('landing.footer.accessibility', 'Accessibility'),
                t('landing.footer.sitemap', 'Sitemap'),
              ].map((label) => (
                <a
                  key={label}
                  href="#"
                  className="text-[11px] text-white/40 hover:text-white/80 transition-colors"
                >
                  {label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
