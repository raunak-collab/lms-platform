import { useEffect, useState } from 'react';
import {
  Award,
  Eye,
  X,
  Printer,
  HelpCircle,
  FileText,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  Download,
  ShieldCheck,
  BrainCircuit,
  LockKeyhole,
  BookOpen,
  Sparkles,
  ChevronRight,
  ClipboardCheck,
  CircleCheck,
  Clock3,
  GraduationCap,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { api, useStore } from '../store/useStore';
import { useTranslation } from '../utils/translations';
import html2pdf from 'html2pdf.js';

const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0 },
};

const modalVariants = {
  hidden: { opacity: 0, scale: 0.96, y: 12 },
  visible: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.97, y: 8 },
};

function ProgressBar({ completed, total }) {
  const percentage = total > 0
    ? Math.min(100, Math.round((completed / total) * 100))
    : 0;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[10px] font-semibold text-[var(--text-muted)]">
          Course completion
        </span>
        <span className="text-[11px] font-bold tabular-nums text-[var(--text-primary)]">
          {completed} / {total}
        </span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-muted)]">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="h-full rounded-full bg-[var(--primary)]"
        />
      </div>

      <p className="text-[10px] font-medium text-[var(--text-muted)]">
        {percentage}% completed
      </p>
    </div>
  );
}

function StatusBadge({ earned, status }) {
  if (earned) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-emerald-600">
        <CheckCircle size={12} />
        Earned
      </span>
    );
  }

  if (status === 'pending') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-amber-600">
        <Clock3 size={12} />
        Under review
      </span>
    );
  }

  if (status === 'failed') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/20 bg-red-500/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-red-500">
        <AlertCircle size={12} />
        Assessment failed
      </span>
    );
  }

  if (status === 'passed') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-emerald-600">
        <CheckCircle size={12} />
        Earned
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
      <LockKeyhole size={11} />
      Locked
    </span>
  );
}

function AssessmentButton({ category, status, onOpen, onView, t }) {
  const buttonBase =
    'inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-[10px] font-bold uppercase tracking-wider transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60';

  switch (status) {
    case 'no_test':
      return (
        <button
          type="button"
          disabled
          className={`${buttonBase} border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--text-muted)]`}
        >
          <HelpCircle size={14} />
          Assessment unavailable
        </button>
      );

    case 'not_taken':
      return (
        <button
          type="button"
          onClick={() => onOpen(category)}
          className={`${buttonBase} bg-[var(--primary)] text-white shadow-sm hover:opacity-90 hover:shadow-md`}
        >
          <ClipboardCheck size={14} />
          Take assessment
          <ChevronRight size={13} />
        </button>
      );

    case 'pending':
      return (
        <button
          type="button"
          disabled
          className={`${buttonBase} border border-amber-500/20 bg-amber-500/10 text-amber-600`}
        >
          <RefreshCw size={13} className="animate-spin" />
          Pending review
        </button>
      );

    case 'failed':
      return (
        <button
          type="button"
          onClick={() => onOpen(category)}
          className={`${buttonBase} bg-red-500 text-white hover:bg-red-600`}
        >
          <RefreshCw size={13} />
          Retry assessment
        </button>
      );

    case 'passed':
      return (
        <button
          type="button"
          onClick={() => onView(category === 'Artificial Intelligence' ? 'ai' : 'cyber')}
          className={`${buttonBase} bg-[var(--primary)] text-white hover:opacity-90`}
        >
          <Eye size={14} />
          {t('certificates.downloadPdf')}
        </button>
      );

    default:
      return null;
  }
}

function CertificateCard({
  type,
  title,
  description,
  stats,
  isAdmin,
  earned,
  onOpenTest,
  onViewCertificate,
  t,
}) {
  const isAI = type === 'ai';
  const Icon = isAI ? BrainCircuit : ShieldCheck;
  const category = isAI ? 'Artificial Intelligence' : 'Cybersecurity';

  const completedAll = stats.total > 0 && stats.completed === stats.total;

  return (
    <motion.div
      variants={fadeUp}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-elevated)]"
    >
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[var(--primary)] via-[var(--accent)] to-transparent" />

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div
            className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl border ${earned
              ? 'border-amber-500/30 bg-amber-500/10 text-amber-500'
              : 'border-[var(--border)] bg-[var(--surface-muted)] text-[var(--text-muted)]'
              }`}
          >
            <Icon size={23} strokeWidth={1.8} />
          </div>

          <StatusBadge earned={earned} status={stats.testStatus} />
        </div>

        <div className="mt-5">
          <p className="mb-1 text-[9px] font-bold uppercase tracking-[0.18em] text-[var(--primary)]">
            {isAI ? 'AI learning track' : 'Cybersecurity track'}
          </p>

          <h3 className="text-base font-bold tracking-tight text-[var(--text-primary)]">
            {title}
          </h3>

          <p className="mt-2 min-h-[42px] text-[11px] leading-5 text-[var(--text-secondary)]">
            {description}
          </p>
        </div>

        <div className="my-5 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4">
          <ProgressBar
            completed={stats.completed}
            total={stats.total}
          />
        </div>

        {stats.testStatus === 'failed' && stats.submissionFeedback && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-[10px] leading-5 text-red-600">
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            <div className="min-w-0">
              <p className="font-bold">Review feedback</p>
              <p className="mt-0.5 break-words">
                {stats.submissionFeedback}
              </p>
            </div>
          </div>
        )}

        <div className="mt-auto flex flex-col gap-3 border-t border-[var(--border)] pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Certificate status
            </p>

            <p className={`mt-1 text-xs font-bold ${earned ? 'text-emerald-600' : 'text-[var(--text-primary)]'}`}>
              {earned ? t('certificates.earned') : t('certificates.locked')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(earned || isAdmin) && (
              <button
                type="button"
                onClick={() => onViewCertificate(isAI ? 'ai' : 'cyber')}
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[var(--primary)]/30 bg-[var(--primary-soft)] px-3.5 py-2 text-[10px] font-bold uppercase tracking-wider text-[var(--primary)] transition-all hover:bg-[var(--primary)] hover:text-white"
              >
                <Eye size={14} />
                Preview
              </button>
            )}

            {earned ? null : completedAll ? (
              <AssessmentButton
                category={category}
                status={stats.testStatus}
                onOpen={onOpenTest}
                onView={onViewCertificate}
                t={t}
              />
            ) : (
              <span className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-[10px] font-bold text-[var(--text-secondary)]">
                <BookOpen size={13} />
                {stats.completed} / {stats.total} completed
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function LoadingState() {
  return (
    <div className="space-y-6">
      <div className="h-24 animate-pulse rounded-2xl bg-[var(--surface-muted)]" />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {[1, 2].map((item) => (
          <div
            key={item}
            className="h-[330px] animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
          />
        ))}
      </div>
    </div>
  );
}

export default function CertificatesPage() {
  const { user, addToast } = useStore();

  const isAdmin = String(user?.role || '').toLowerCase() === 'admin';
  const { t } = useTranslation();

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [viewCertificate, setViewCertificate] = useState(null);

  const [testModalOpen, setTestModalOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState(null);
  const [activeTest, setActiveTest] = useState(null);
  const [loadingTest, setLoadingTest] = useState(false);
  const [answers, setAnswers] = useState({});
  const [submittingTest, setSubmittingTest] = useState(false);
  const [testResult, setTestResult] = useState(null);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await api.get('/analytics/stats');
      setStats(res.data.stats);
    } catch (err) {
      console.error(err);
      addToast('Failed to load certificates metrics', 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleDownloadPdf = () => {
    const element = document.querySelector('.certificate-print-container');
    if (!element) return;

    const opt = {
      margin: 0.3,
      filename: `${user?.name || 'Student'}_${viewCertificate === 'ai' ? 'AI_Specialist' : 'Security_Analyst'}_Certificate.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'in', format: 'letter', orientation: 'landscape' },
    };

    html2pdf().set(opt).from(element).save();
  };

  const handleOpenTest = async (category) => {
    try {
      setActiveCategory(category);
      setLoadingTest(true);
      setTestModalOpen(true);
      setAnswers({});
      setTestResult(null);

      const res = await api.get(`/tests/${encodeURIComponent(category)}`);

      if (res.data.test) {
        setActiveTest(res.data.test);

        if (res.data.submission && res.data.submission.answers) {
          try {
            setAnswers(JSON.parse(res.data.submission.answers));
          } catch (e) {
            console.error('Failed to parse answers', e);
          }
        }
      } else {
        setActiveTest(null);
        addToast('No test has been configured for this module yet.', 'warning');
      }
    } catch (err) {
      console.error(err);
      addToast('Failed to load module test questions', 'danger');
    } finally {
      setLoadingTest(false);
    }
  };

  const handleSubmitTest = async (e) => {
    e.preventDefault();
    if (!activeTest) return;

    const unanswered = activeTest.questions.filter(
      (q) => answers[q.id] === undefined || answers[q.id] === ''
    );

    if (unanswered.length > 0) {
      addToast(`Please answer all questions. (${unanswered.length} remaining)`, 'warning');
      return;
    }

    try {
      setSubmittingTest(true);

      const res = await api.post(
        `/tests/${encodeURIComponent(activeCategory)}/submit`,
        { answers }
      );

      addToast(
        res.data.hasShortAnswer
          ? 'Assessment submitted successfully! Pending grading by admin.'
          : 'Assessment submitted! Auto-graded successfully.',
        'success'
      );

      setTestResult(res.data);
      fetchStats();
    } catch (err) {
      console.error(err);
      const errorMsg = err.response?.data?.error || 'Failed to submit assessment';
      addToast(errorMsg, 'danger');
    } finally {
      setSubmittingTest(false);
    }
  };

  const closeTestModal = () => {
    setTestModalOpen(false);
    setTestResult(null);
  };

  const aiStats = stats?.categoryStats?.['Artificial Intelligence'] || {
    total: 0,
    completed: 0,
    testStatus: 'no_test',
  };

  const cyberStats = stats?.categoryStats?.['Cybersecurity'] || {
    total: 0,
    completed: 0,
    testStatus: 'no_test',
  };

  const hasAI =
    aiStats.total > 0 &&
    aiStats.completed === aiStats.total &&
    aiStats.testStatus === 'passed';

  const hasCyber =
    cyberStats.total > 0 &&
    cyberStats.completed === cyberStats.total &&
    cyberStats.testStatus === 'passed';

  const earnedCount = Number(hasAI) + Number(hasCyber);

  if (loading) {
    return <LoadingState />;
  }

  const previewEarned =
    viewCertificate === 'ai' ? hasAI : hasCyber;

  return (
    <div className="space-y-7 pb-12">
      {/* Page heading */}
      <motion.section
        initial="hidden"
        animate="visible"
        variants={fadeUp}
        transition={{ duration: 0.35 }}
        className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)] sm:p-7"
      >
        <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-[var(--primary)]/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 right-32 h-40 w-40 rounded-full bg-[var(--accent)]/10 blur-3xl" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--primary)]/20 bg-[var(--primary-soft)] px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-[var(--primary)]">
              <Sparkles size={12} />
              Learning achievements
            </div>

            <h1 className="text-xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-2xl">
              {t('certificates.title')}
            </h1>

            <p className="mt-2 max-w-xl text-xs leading-6 text-[var(--text-secondary)] sm:text-[13px]">
              {t('certificates.subtitle')}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-4">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
              <GraduationCap size={23} />
            </div>

            <div>
              <p className="text-[9px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Certificates earned
              </p>
              <p className="mt-0.5 text-2xl font-extrabold tabular-nums text-[var(--text-primary)]">
                {earnedCount}
                <span className="ml-1 text-sm font-semibold text-[var(--text-muted)]">
                  / 2
                </span>
              </p>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Certificate overview */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              Your credentials
            </h2>
            <p className="mt-1 text-[10px] text-[var(--text-muted)]">
              Complete your learning tracks and assessments to unlock certificates.
            </p>
          </div>

          <span className="text-[10px] font-semibold text-[var(--text-muted)]">
            2 learning tracks available
          </span>
        </div>

        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: {
              transition: { staggerChildren: 0.1 },
            },
          }}
          className="grid grid-cols-1 gap-5 xl:grid-cols-2"
        >
          <CertificateCard
            type="ai"
            title={t('certificates.aiTitle')}
            description={t('certificates.aiDesc')}
            stats={aiStats}
            earned={hasAI}
            isAdmin={isAdmin}
            onOpenTest={handleOpenTest}
            onViewCertificate={setViewCertificate}
            t={t}
          />

          <CertificateCard
            type="cyber"
            title={t('certificates.cyberTitle')}
            description={t('certificates.cyberDesc')}
            stats={cyberStats}
            earned={hasCyber}
            isAdmin={isAdmin}
            onOpenTest={handleOpenTest}
            onViewCertificate={setViewCertificate}
            t={t}
          />
        </motion.div>
      </section>

      {/* Helpful information */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="flex flex-col gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-5 sm:flex-row sm:items-center sm:p-6"
      >
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
          <Award size={21} />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-xs font-bold text-[var(--text-primary)]">
            How to earn your certificate
          </h3>
          <p className="mt-1 text-[10px] leading-5 text-[var(--text-secondary)]">
            Complete all courses in a learning track, then take its assessment.
            Short-answer responses may require manual review by an administrator.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2 text-[10px] font-bold text-[var(--primary)]">
          <CircleCheck size={14} />
          Track your progress
        </div>
      </motion.section>


      {/* Official certificate preview modal */}
      <AnimatePresence>
        {viewCertificate && (
          <motion.div
            className="fixed inset-0 z-70 flex items-center justify-center overflow-y-auto bg-black/65 p-3 backdrop-blur-sm sm:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setViewCertificate(null)}
          >
            <motion.div
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="relative my-auto w-full max-w-3xl overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-elevated)] sm:p-6"
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[var(--primary)]">
                    Certificate design preview
                  </p>
                  <h2 className="mt-1 text-sm font-bold text-[var(--text-primary)]">
                    Certificate preview
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setViewCertificate(null)}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[var(--border)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)]"
                  aria-label="Close certificate preview"
                >
                  <X size={17} />
                </button>
              </div>

              {/* Official certificate print document */}
              <div className="certificate-print-container relative space-y-5 border-[5px] border-[#0A2540] bg-white p-5 text-center text-[#0A2540] sm:space-y-6 sm:p-9">
                <div className="pointer-events-none absolute inset-2 border border-[#D4AF37]/60" />

                <div className="pointer-events-none absolute left-3 top-3 h-5 w-5 border-l-2 border-t-2 border-[#D4AF37]" />
                <div className="pointer-events-none absolute right-3 top-3 h-5 w-5 border-r-2 border-t-2 border-[#D4AF37]" />
                <div className="pointer-events-none absolute bottom-3 left-3 h-5 w-5 border-b-2 border-l-2 border-[#D4AF37]" />
                <div className="pointer-events-none absolute bottom-3 right-3 h-5 w-5 border-b-2 border-r-2 border-[#D4AF37]" />

                <div className="relative">
                  <img
                    src="/rajasthan_logo.png"
                    alt="Government of Rajasthan Logo"
                    className="mx-auto h-14 w-14 object-contain sm:h-16 sm:w-16"
                  />
                </div>

                <div className="relative space-y-2">
                  <h2 className="font-serif text-sm text-black font-bold uppercase tracking-[0.16em] sm:text-lg">
                    {t('certificates.printTitle')}
                  </h2>

                  <p className="font-sans text-[8px] font-bold uppercase tracking-[0.2em] text-[#718096] sm:text-[9px]">
                    {t('certificates.printSub')}
                  </p>
                </div>

                <div className="mx-auto h-0.5 w-24 bg-[#D4AF37]" />

                <p className="font-sans text-[9px] font-bold uppercase tracking-[0.15em] text-[#718096]">
                  {t('certificates.printOfficial')}
                </p>

                <h1 className="break-words font-serif text-xl font-bold text-[#0A2540] underline decoration-2 decoration-[#D4AF37] underline-offset-4 sm:text-3xl">
                  {user?.name}
                </h1>

                <p className="mx-auto max-w-md font-sans text-[10px] leading-6 text-[#4a5568] sm:text-xs">
                  {t('certificates.printDesc')}
                </p>

                <div className="relative inline-block max-w-full border border-[#cbd5e0] bg-[#f0f4f8] px-3 py-2.5 sm:px-5">
                  <span className="font-serif text-[9px] font-bold uppercase tracking-wide text-[#0A2540] sm:text-xs">
                    {viewCertificate === 'ai'
                      ? (
                        t('certificates.title') === 'Compliance Credentials Center'
                          ? 'Artificial Intelligence Core & Neural Systems'
                          : 'आर्टिफिशियल इंटेलिजेंस कोर और न्यूरल सिस्टम'
                      )
                      : (
                        t('certificates.title') === 'Compliance Credentials Center'
                          ? 'Cybersecurity Defense Penetration Frameworks'
                          : 'साइबर सुरक्षा रक्षा प्रवेश ढांचा'
                      )}
                  </span>
                </div>

                <div className="mx-auto grid max-w-sm grid-cols-2 gap-5 pt-5 font-mono text-[8px] font-bold uppercase tracking-wider text-[#718096] sm:pt-7 sm:text-[9px]">
                  <div className="border-t border-[#cbd5e0] pt-2">
                    {t('certificates.director')}
                  </div>
                  <div className="border-t border-[#cbd5e0] pt-2">
                    {t('certificates.coordinator')}
                  </div>
                </div>
              </div>

              {previewEarned && (
                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-hover)]"
                  >
                    <Printer size={15} />
                    {t('certificates.printCredential')}
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadPdf}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-white transition-all hover:opacity-90"
                  >
                    <Download size={15} />
                    Download PDF
                  </button>
                </div>)}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Assessment modal */}
      <AnimatePresence>
        {testModalOpen && (
          <motion.div
            className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-black/65 p-3 backdrop-blur-sm sm:p-5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeTestModal}
          >
            <motion.div
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="relative my-auto flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-elevated)]"
            >
              {/* Modal heading */}
              <div className="relative shrink-0 border-b border-[var(--border)] bg-[var(--surface-muted)] px-5 py-5 sm:px-7">
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[var(--primary)] via-[var(--accent)] to-transparent" />

                <div className="flex items-start justify-between gap-4">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
                      <ClipboardCheck size={20} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[var(--primary)]">
                        Learning assessment
                      </p>

                      <h2 className="mt-1 text-base font-bold text-[var(--text-primary)] sm:text-lg">
                        {activeCategory} Assessment
                      </h2>

                      <p className="mt-1 text-[10px] leading-5 text-[var(--text-muted)]">
                        Demonstrate your understanding of this learning track.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={closeTestModal}
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[var(--border)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)]"
                    aria-label="Close assessment"
                  >
                    <X size={17} />
                  </button>
                </div>
              </div>

              {/* Modal content */}
              <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-7">
                {loadingTest ? (
                  <div className="flex min-h-64 flex-col items-center justify-center gap-4 text-center">
                    <div className="grid h-14 w-14 place-items-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)]">
                      <RefreshCw size={23} className="animate-spin" />
                    </div>

                    <div>
                      <p className="text-xs font-bold text-[var(--text-primary)]">
                        Loading assessment
                      </p>
                      <p className="mt-1 text-[10px] text-[var(--text-muted)]">
                        Preparing your questions...
                      </p>
                    </div>
                  </div>
                ) : !activeTest ? (
                  <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-center">
                    <div className="grid h-14 w-14 place-items-center rounded-2xl bg-amber-500/10 text-amber-500">
                      <AlertCircle size={25} />
                    </div>

                    <h3 className="text-sm font-bold text-[var(--text-primary)]">
                      Assessment unavailable
                    </h3>

                    <p className="max-w-sm text-[10px] leading-5 text-[var(--text-muted)]">
                      No assessment has been configured for this module yet.
                    </p>
                  </div>
                ) : testResult ? (
                  <div className="py-5">
                    {testResult.hasShortAnswer ? (
                      <div className="mx-auto max-w-md space-y-5 text-center">
                        <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl border border-blue-500/20 bg-blue-500/10 text-blue-500">
                          <FileText size={29} />
                        </div>

                        <div className="space-y-2">
                          <h3 className="text-lg font-bold text-[var(--text-primary)]">
                            Assessment submitted
                          </h3>

                          <p className="text-xs leading-6 text-[var(--text-secondary)]">
                            Your answers have been submitted. Since this assessment includes short-answer questions, a course administrator will grade it manually. Your dashboard status will update once grading is complete.
                          </p>
                        </div>

                        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-left">
                          <div className="flex items-center gap-2 text-amber-600">
                            <Clock3 size={15} />
                            <span className="text-[10px] font-bold uppercase tracking-wider">
                              Awaiting administrator review
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={closeTestModal}
                          className="min-h-11 w-full rounded-xl bg-[var(--primary)] px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-white hover:opacity-90"
                        >
                          Close window
                        </button>
                      </div>
                    ) : (
                      <div className="mx-auto max-w-md space-y-6 text-center">
                        {testResult.submission.passed ? (
                          <>
                            <div className="mx-auto grid h-20 w-20 place-items-center rounded-3xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-500">
                              <CheckCircle size={38} />
                            </div>

                            <div className="space-y-3">
                              <h3 className="text-xl font-extrabold text-emerald-600">
                                Assessment passed!
                              </h3>

                              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-2 text-sm font-extrabold tabular-nums text-emerald-600">
                                <Award size={16} />
                                Score: {testResult.submission.score}%
                              </div>

                              <p className="text-xs leading-6 text-[var(--text-secondary)]">
                                Excellent work! You answered all questions correctly and have officially earned your certificate of completion for the {activeCategory} track.
                              </p>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setTestModalOpen(false);
                                  setViewCertificate(activeCategory === 'Artificial Intelligence' ? 'ai' : 'cyber');
                                  setTestResult(null);
                                }}
                                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-white hover:opacity-90"
                              >
                                <Award size={15} />
                                View certificate
                              </button>

                              <button
                                type="button"
                                onClick={closeTestModal}
                                className="min-h-11 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-[var(--text-primary)] hover:bg-[var(--surface-hover)]"
                              >
                                Close
                              </button>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="mx-auto grid h-20 w-20 place-items-center rounded-3xl border border-red-500/20 bg-red-500/10 text-red-500">
                              <AlertCircle size={38} />
                            </div>

                            <div className="space-y-3">
                              <h3 className="text-xl font-extrabold text-red-500">
                                Assessment not passed
                              </h3>

                              <div className="inline-flex items-center gap-2 rounded-full border border-red-500/20 bg-red-500/10 px-4 py-2 text-sm font-extrabold tabular-nums text-red-500">
                                Score: {testResult.submission.score}%
                              </div>

                              <p className="text-xs leading-6 text-[var(--text-secondary)]">
                                You scored {testResult.submission.score}%. A score of 100% is required to pass the assessment and receive the certificate.
                              </p>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                              <button
                                type="button"
                                onClick={() => setTestResult(null)}
                                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-white hover:opacity-90"
                              >
                                <RefreshCw size={14} />
                                Retake assessment
                              </button>

                              <button
                                type="button"
                                onClick={closeTestModal}
                                className="min-h-11 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-[var(--text-primary)] hover:bg-[var(--surface-hover)]"
                              >
                                Close
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <form onSubmit={handleSubmitTest} className="space-y-6">
                    {/* Assessment information */}
                    <div className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
                      <AlertCircle size={17} className="mt-0.5 shrink-0 text-amber-500" />

                      <div>
                        <p className="text-[10px] font-bold text-[var(--text-primary)]">
                          Passing criteria
                        </p>

                        <p className="text-xs leading-6 text-[var(--text-secondary)]">
                          You scored {testResult.submission.score}%.
                          A minimum score of 70% is required to pass
                          the assessment. If your assessment includes
                          short-answer questions, the final result will
                          depend on administrator grading.
                        </p>
                      </div>
                    </div>

                    {/* Questions */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="text-xs font-bold text-[var(--text-primary)]">
                          Assessment questions
                        </h3>

                        <span className="rounded-lg bg-[var(--surface-muted)] px-2.5 py-1 text-[9px] font-bold text-[var(--text-muted)]">
                          {activeTest.questions.length} questions
                        </span>
                      </div>

                      {activeTest.questions.map((q, idx) => {
                        const answered =
                          answers[q.id] !== undefined && answers[q.id] !== '';

                        return (
                          <motion.div
                            key={q.id}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.035 }}
                            className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-4 sm:p-5"
                          >
                            <div className="flex items-start gap-3">
                              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[var(--primary)] text-[10px] font-bold text-white">
                                {idx + 1}
                              </span>

                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-[8px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                                    Question {idx + 1}
                                  </span>

                                  <span className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-[8px] font-bold text-[var(--text-muted)]">
                                    {q.type === 'MCQ' ? 'Multiple choice' : 'Short answer'}
                                  </span>

                                  {answered && (
                                    <span className="ml-auto inline-flex items-center gap-1 text-[8px] font-bold text-emerald-600">
                                      <CheckCircle size={11} />
                                      Answered
                                    </span>
                                  )}
                                </div>

                                <p className="mt-2 text-xs font-semibold leading-6 text-[var(--text-primary)]">
                                  {q.questionText}
                                </p>
                              </div>
                            </div>

                            {q.type === 'MCQ' ? (
                              <div className="mt-4 grid grid-cols-1 gap-2 pl-0 sm:pl-10">
                                {q.options.split('|').map((opt, optIdx) => {
                                  const selected =
                                    String(answers[q.id]) === String(optIdx);

                                  return (
                                    <label
                                      key={optIdx}
                                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-[11px] transition-all duration-200 ${selected
                                        ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]'
                                        : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--primary)]/50 hover:bg-[var(--surface-hover)]'
                                        }`}
                                    >
                                      <input
                                        type="radio"
                                        name={`question-${q.id}`}
                                        checked={selected}
                                        onChange={() =>
                                          setAnswers((prev) => ({
                                            ...prev,
                                            [q.id]: String(optIdx),
                                          }))
                                        }
                                        className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[var(--primary)]"
                                      />

                                      <span className="min-w-0 flex-1 leading-5">
                                        {opt}
                                      </span>

                                      {selected && (
                                        <CheckCircle
                                          size={14}
                                          className="shrink-0"
                                        />
                                      )}
                                    </label>
                                  );
                                })}
                              </div>
                            ) : (
                              <div className="mt-4 sm:pl-10">
                                <textarea
                                  value={answers[q.id] || ''}
                                  onChange={(e) =>
                                    setAnswers((prev) => ({
                                      ...prev,
                                      [q.id]: e.target.value,
                                    }))
                                  }
                                  rows={4}
                                  placeholder="Write your answer clearly and concisely..."
                                  className="w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 text-xs leading-6 text-[var(--text-primary)] outline-none transition-colors placeholder:text-[var(--text-muted)] focus:border-[var(--primary)]"
                                  required
                                />
                              </div>
                            )}
                          </motion.div>
                        );
                      })}
                    </div>

                    {/* Submit */}
                    <div className="border-t border-[var(--border)] pt-5">
                      <div className="mb-3 flex items-center justify-between text-[10px]">
                        <span className="font-semibold text-[var(--text-secondary)]">
                          Questions answered
                        </span>

                        <span className="font-bold tabular-nums text-[var(--text-primary)]">
                          {activeTest.questions.filter(
                            (q) =>
                              answers[q.id] !== undefined &&
                              answers[q.id] !== ''
                          ).length}
                          {' / '}
                          {activeTest.questions.length}
                        </span>
                      </div>

                      <button
                        type="submit"
                        disabled={submittingTest}
                        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-5 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-white shadow-sm transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {submittingTest ? (
                          <>
                            <RefreshCw size={15} className="animate-spin" />
                            Submitting assessment...
                          </>
                        ) : (
                          <>
                            <FileText size={15} />
                            Submit assessment
                            <ChevronRight size={14} />
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
