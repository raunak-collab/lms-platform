
import { useEffect, useState } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import {
  Users,
  Video,
  Clock,
  Activity,
  Award,
  HelpCircle,
  Plus,
  Trash2,
  CheckCircle,
  AlertCircle,
  Check,
  X,
  RefreshCw,
  ClipboardList,
  LayoutDashboard,
  ShieldCheck,
  TrendingUp,
  Eye,
  Save,
  RotateCcw,
  ChevronRight,
  UserCog,
  FileText,
  CircleHelp,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { api, useStore } from '../store/useStore';
import { useTranslation } from '../utils/translations';
import Dropdown  from '../components/common/Dropdown.jsx'

const cardClass =
  'rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-card)]';

const inputClass =
  'w-full rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none transition focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/15 placeholder:text-[var(--text-muted)]';

const primaryButton =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50';

const secondaryButton =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition hover:bg-[var(--surface-muted)] disabled:cursor-not-allowed disabled:opacity-50';

function SectionHeading({ eyebrow, title, description, action }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        {eyebrow && (
          <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--primary)]">
            {eyebrow}
          </p>
        )}
        <h2 className="text-lg font-bold tracking-tight text-[var(--text-primary)] sm:text-xl">
          {title}
        </h2>
        {description && (
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

function StatCard({ title, value, icon: Icon, detail, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.06 }}
      className={`${cardClass} group relative overflow-hidden p-5 transition duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-elevated)]`}
    >
      <div className="absolute -right-5 -top-5 h-24 w-24 rounded-full bg-[var(--primary)]/[0.06] transition-transform duration-500 group-hover:scale-125" />
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[var(--text-secondary)]">
            {title}
          </p>
          <h3 className="mt-3 text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {value}
          </h3>
          {detail && (
            <p className="mt-1.5 text-[11px] text-[var(--text-muted)]">
              {detail}
            </p>
          )}
        </div>
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] transition group-hover:scale-105">
          <Icon size={20} strokeWidth={1.8} />
        </div>
      </div>
    </motion.div>
  );
}

function LoadingPanel({ label = 'Loading data...' }) {
  return (
    <div className={`${cardClass} flex min-h-64 flex-col items-center justify-center p-8`}>
      <RefreshCw className="mb-3 h-7 w-7 animate-spin text-[var(--primary)]" />
      <p className="text-sm font-medium text-[var(--text-secondary)]">{label}</p>
    </div>
  );
}

function EmptyState({ icon: Icon = FileText, title, description }) {
  return (
    <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--surface-muted)] text-[var(--text-muted)]">
        <Icon size={25} strokeWidth={1.6} />
      </div>
      <h3 className="text-sm font-bold text-[var(--text-primary)]">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[var(--text-secondary)]">
          {description}
        </p>
      )}
    </div>
  );
}

function StatusBadge({ status, passed, score }) {
  if (status === 'pending') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-[10px] font-bold text-amber-600">
        <Clock size={11} /> Pending
      </span>
    );
  }

  return passed ? (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold text-emerald-600">
      <CheckCircle size={11} /> Passed ({score}%)
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/20 bg-red-500/10 px-2.5 py-1 text-[10px] font-bold text-red-500">
      <AlertCircle size={11} /> Failed ({score}%)
    </span>
  );
}

export default function AdminDashboard() {
  const { addToast, user } = useStore();
  const { t } = useTranslation();

  const [loading, setLoading] = useState(true);
  const [statsData, setStatsData] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  // Manage Users State
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // Manage Module Tests State
  const [tests, setTests] = useState([]);
  const [loadingTests, setLoadingTests] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('Artificial Intelligence');
  const [editingQuestions, setEditingQuestions] = useState([]);

  // Grade Submissions State
  const [submissions, setSubmissions] = useState([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [gradingSubmission, setGradingSubmission] = useState(null);
  const [gradeScore, setGradeScore] = useState('');
  const [gradePassed, setGradePassed] = useState(false);
  const [gradeFeedback, setGradeFeedback] = useState('');
  const [submittingGrade, setSubmittingGrade] = useState(false);

  // Initial analytics and submissions
  const fetchAdminStatsAndSubmissions = async () => {
    try {
      setLoading(true);

      const [statsRes, subRes] = await Promise.all([
        api.get('/analytics/admin-stats'),
        api.get('/tests/admin/submissions').catch(() => ({ data: [] })),
      ]);

      setStatsData(statsRes.data);
      setSubmissions(subRes.data);
    } catch (err) {
      console.error(err);
      addToast('Access denied or failed to retrieve admin metrics', 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminStatsAndSubmissions();
  }, []);

  // Fetch test configurations
  const fetchTests = async () => {
    try {
      setLoadingTests(true);
      const res = await api.get('/tests/admin/config');
      setTests(res.data);

      const currentTest = res.data.find(
        test => test.category === selectedCategory
      );

      setEditingQuestions(currentTest?.questions || []);
    } catch (err) {
      console.error(err);
      addToast('Failed to load test configurations', 'danger');
    } finally {
      setLoadingTests(false);
    }
  };

  // Refresh submissions
  const fetchSubmissions = async () => {
    try {
      setLoadingSubmissions(true);
      const res = await api.get('/tests/admin/submissions');
      setSubmissions(res.data);
    } catch (err) {
      console.error(err);
      addToast('Failed to load student submissions', 'danger');
    } finally {
      setLoadingSubmissions(false);
    }
  };

  // Fetch users
  const fetchUsers = async () => {
    try {
      setLoadingUsers(true);
      const res = await api.get('/analytics/admin/users');
      setUsers(res.data);
    } catch (err) {
      console.error(err);
      addToast('Failed to load registered users', 'danger');
    } finally {
      setLoadingUsers(false);
    }
  };

  // Toggle user role
  const handleToggleRole = async (userId, currentRole) => {
    if (userId === user?.id && currentRole === 'admin') {
      addToast('You cannot remove your own admin privileges.', 'warning');
      return;
    }

    try {
      const newRole = currentRole === 'admin' ? 'user' : 'admin';

      await api.put(`/analytics/admin/users/${userId}/role`, {
        role: newRole,
      });

      addToast(`User role updated to ${newRole} successfully`, 'success');

      setUsers(prev =>
        prev.map(u => u.id === userId ? { ...u, role: newRole } : u)
      );
    } catch (err) {
      console.error(err);
      addToast(err.response?.data?.error || 'Failed to update user role', 'danger');
    }
  };

  // Delete user
  const handleDeleteUser = async (userId) => {
    if (userId === user?.id) {
      addToast('You cannot delete your own account from the dashboard.', 'warning');
      return;
    }

    if (!window.confirm(
      'Are you sure you want to delete this user? All their course watch progress, comments, and test submissions will be permanently deleted.'
    )) {
      return;
    }

    try {
      await api.delete(`/analytics/admin/users/${userId}`);
      addToast('User deleted successfully', 'success');
      setUsers(prev => prev.filter(u => u.id !== userId));
    } catch (err) {
      console.error(err);
      addToast(err.response?.data?.error || 'Failed to delete user', 'danger');
    }
  };

  // Load tab-specific data
  useEffect(() => {
    if (activeTab === 'manage_tests') {
      fetchTests();
    } else if (activeTab === 'grade_submissions') {
      fetchSubmissions();
    } else if (activeTab === 'users') {
      fetchUsers();
    }
  }, [activeTab]);

  // Update questions when category changes
  useEffect(() => {
    const currentTest = tests.find(
      test => test.category === selectedCategory
    );

    setEditingQuestions(currentTest?.questions || []);
  }, [selectedCategory, tests]);

  // Question handlers
  const handleAddQuestion = (type) => {
    const newQuestion = {
      id: Date.now() * -1,
      type,
      questionText: '',
      options: type === 'MCQ' ? 'Option 1|Option 2' : '',
      correctOption: type === 'MCQ' ? '0' : '',
    };

    setEditingQuestions(prev => [...prev, newQuestion]);
  };

  const handleDeleteQuestion = (id) => {
    setEditingQuestions(prev => prev.filter(q => q.id !== id));
  };

  const handleUpdateQuestion = (id, field, value) => {
    setEditingQuestions(prev =>
      prev.map(q => q.id === id ? { ...q, [field]: value } : q)
    );
  };

  const handleUpdateOption = (qId, optIdx, newValue) => {
    setEditingQuestions(prev =>
      prev.map(q => {
        if (q.id !== qId) return q;

        const optsArray = q.options.split('|');
        optsArray[optIdx] = newValue.replace(/\|/g, '');

        return { ...q, options: optsArray.join('|') };
      })
    );
  };

  const handleAddOptionField = (qId) => {
    setEditingQuestions(prev =>
      prev.map(q => {
        if (q.id !== qId) return q;

        const optsArray = q.options ? q.options.split('|') : [];

        if (optsArray.length >= 6) {
          addToast('Maximum 6 options allowed', 'warning');
          return q;
        }

        optsArray.push(`Option ${optsArray.length + 1}`);
        return { ...q, options: optsArray.join('|') };
      })
    );
  };

  const handleRemoveOptionField = (qId, optIdx) => {
    setEditingQuestions(prev =>
      prev.map(q => {
        if (q.id !== qId) return q;

        const optsArray = q.options.split('|');

        if (optsArray.length <= 2) {
          addToast('An MCQ must have at least 2 options', 'warning');
          return q;
        }

        optsArray.splice(optIdx, 1);

        let newCorrect = q.correctOption;
        const correctIndex = parseInt(q.correctOption);

        if (correctIndex === optIdx) {
          newCorrect = '0';
        } else if (correctIndex > optIdx) {
          newCorrect = String(correctIndex - 1);
        }

        return {
          ...q,
          options: optsArray.join('|'),
          correctOption: newCorrect,
        };
      })
    );
  };

  // Save test configuration
  const handleSaveTest = async () => {
    if (editingQuestions.length === 0) {
      addToast('Please add at least one question before saving', 'warning');
      return;
    }

    for (let i = 0; i < editingQuestions.length; i++) {
      const q = editingQuestions[i];

      if (!q.questionText.trim()) {
        addToast(`Question ${i + 1} statement cannot be empty`, 'warning');
        return;
      }

      if (q.type === 'MCQ') {
        const opts = q.options.split('|');

        if (opts.length < 2) {
          addToast(`Question ${i + 1} (MCQ) must have at least 2 options`, 'warning');
          return;
        }

        if (opts.some(o => !o.trim())) {
          addToast(`Options for Question ${i + 1} cannot be blank`, 'warning');
          return;
        }

        const correctIdx = parseInt(q.correctOption);

        if (isNaN(correctIdx) || correctIdx < 0 || correctIdx >= opts.length) {
          addToast(`Please select a valid correct option for Question ${i + 1}`, 'warning');
          return;
        }
      } else if (q.type === 'SHORT') {
        if (!q.correctOption.trim()) {
          addToast(
            `Question ${i + 1} (Short Answer) requires a model answer reference`,
            'warning'
          );
          return;
        }
      }
    }

    try {
      setLoadingTests(true);

      const cleanedQuestions = editingQuestions.map(({ id, ...q }) => ({
        ...q,
        options: q.options || '',
        correctOption: String(q.correctOption),
      }));

      const res = await api.post('/tests/admin/config', {
        category: selectedCategory,
        questions: cleanedQuestions,
      });

      addToast(
        `Test configuration for "${selectedCategory}" saved successfully!`,
        'success'
      );

      const updatedTests = tests.map(test =>
        test.category === selectedCategory ? res.data : test
      );

      if (!tests.some(test => test.category === selectedCategory)) {
        updatedTests.push(res.data);
      }

      setTests(updatedTests);
    } catch (err) {
      console.error(err);
      addToast(
        err.response?.data?.error || 'Failed to save test configuration',
        'danger'
      );
    } finally {
      setLoadingTests(false);
    }
  };

  // Grading handlers
  const handleOpenGradingModal = (sub) => {
    setGradingSubmission(sub);
    setGradeScore(sub.score !== null ? String(sub.score) : '');
    setGradePassed(sub.passed || false);
    setGradeFeedback(sub.feedback || '');
  };

  const handleScoreChange = (val) => {
    setGradeScore(val);
    const num = parseInt(val);

    if (!isNaN(num)) {
      setGradePassed(num >= 70);
    }
  };

  const handleSubmitGrade = async (e) => {
    e.preventDefault();

    if (!gradingSubmission) return;

    const scoreNum = parseInt(gradeScore);

    if (isNaN(scoreNum) || scoreNum < 0 || scoreNum > 100) {
      addToast('Please enter a valid score between 0 and 100', 'warning');
      return;
    }

    try {
      setSubmittingGrade(true);

      await api.post(
        `/tests/admin/submissions/${gradingSubmission.id}/grade`,
        {
          score: scoreNum,
          passed: gradePassed,
          feedback: gradeFeedback,
        }
      );

      addToast('Student submission graded successfully!', 'success');

      setSubmissions(prev =>
        prev.map(sub =>
          sub.id === gradingSubmission.id
            ? {
              ...sub,
              score: scoreNum,
              passed: gradePassed,
              feedback: gradeFeedback,
              status: 'graded',
              gradedAt: new Date().toISOString(),
            }
            : sub
        )
      );

      setGradingSubmission(null);
    } catch (err) {
      console.error(err);
      addToast(
        err.response?.data?.error || 'Failed to grade submission',
        'danger'
      );
    } finally {
      setSubmittingGrade(false);
    }
  };

  const getMCQScoreText = (sub) => {
    if (!sub.test || !sub.test.questions) return 'N/A';

    const mcqs = sub.test.questions.filter(q => q.type === 'MCQ');
    if (mcqs.length === 0) return 'No MCQs';

    let studentAnswers = {};

    try {
      studentAnswers = JSON.parse(sub.answers || '{}');
    } catch (e) {
      // Invalid stored answer JSON
    }

    let correctCount = 0;

    mcqs.forEach(q => {
      const ans = studentAnswers[q.id];

      if (
        ans !== undefined &&
        String(ans).trim() === String(q.correctOption).trim()
      ) {
        correctCount++;
      }
    });

    return `${correctCount} / ${mcqs.length}`;
  };

  const { stats, charts } = statsData || {};
  const isSuperAdmin = stats?.isSuperAdmin || false;

  const filteredSubmissions = submissions.filter(sub => {
    if (filterStatus === 'all') return true;
    return sub.status === filterStatus;
  });

  const pendingCount = submissions.filter(
    sub => sub.status === 'pending'
  ).length;

  const tabs = [
    { id: 'overview', label: t('admin.overview', 'Overview'), icon: LayoutDashboard },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'manage_tests', label: t('admin.manageTests', 'Manage Tests'), icon: ClipboardList },
    { id: 'grade_submissions', label: t('admin.gradeSubmissions', 'Grade Submissions'), icon: Award },
  ];

  if (loading) {
    return (
      <div className="space-y-6 pb-10">
        <div className="animate-pulse space-y-3">
          <div className="h-8 w-48 rounded-lg bg-[var(--surface-muted)]" />
          <div className="h-4 w-72 max-w-full rounded bg-[var(--surface-muted)]" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className={`${cardClass} h-32 animate-pulse bg-[var(--surface-muted)]`} />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {[1, 2].map(i => (
            <div key={i} className={`${cardClass} h-80 animate-pulse bg-[var(--surface-muted)]`} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 text-[var(--text-primary)] sm:space-y-8">
      {/* Page Header */}
      <div className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)] sm:p-7">
        <div className="absolute -right-12 -top-20 h-56 w-56 rounded-full bg-[var(--primary)]/[0.07] blur-2xl" />
        <div className="absolute -bottom-20 right-1/3 h-40 w-40 rounded-full bg-[var(--accent)]/[0.07] blur-2xl" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--primary)]/20 bg-[var(--primary)]/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--primary)]">
              <ShieldCheck size={13} />
              Administration Center
            </div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {t('admin.title')}
            </h1>
            <p className="mt-2 max-w-xl text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              {t('admin.subtitle')}
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-3 sm:min-w-48">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--primary)]/10 text-[var(--primary)]">
              <UserCog size={19} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-medium text-[var(--text-muted)]">Signed in as</p>
              <p className="truncate text-sm font-bold text-[var(--text-primary)]">
                {user?.name || 'Administrator'}
              </p>
              <p className="text-[10px] font-semibold capitalize text-[var(--primary)]">
                {user?.role || 'Admin'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="sticky top-2 z-20 -mx-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/95 p-1.5 shadow-sm backdrop-blur-xl sm:mx-0 sm:p-2">
        <div className="flex gap-1 overflow-x-auto scrollbar-none">
          {tabs.map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition sm:px-4 ${active
                  ? 'bg-[var(--primary)] text-white shadow-sm'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]'
                  }`}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
                {tab.id === 'grade_submissions' && pendingCount > 0 && (
                  <span className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[9px] font-bold ${active
                    ? 'bg-white/20 text-white'
                    : 'bg-red-500 text-white'
                    }`}>
                    {pendingCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {/* OVERVIEW */}
        {activeTab === 'overview' && (
          <motion.div
            key="overview"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            <SectionHeading
              eyebrow="Platform insights"
              title={t('admin.overview', 'Overview')}
              description="Monitor platform activity, learner engagement and content performance."
              action={
                <button
                  onClick={fetchAdminStatsAndSubmissions}
                  className={secondaryButton}
                >
                  <RefreshCw size={14} />
                  Refresh
                </button>
              }
            />

            {/* Metrics */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                title={t('admin.totalUsers')}
                value={stats?.totalUsers || 0}
                icon={Users}
                detail="Registered platform users"
                index={0}
              />
              <StatCard
                title={t('admin.videosCatalog')}
                value={stats?.totalVideos || 0}
                icon={Video}
                detail="Learning modules available"
                index={1}
              />
              <StatCard
                title={t('admin.activeWatchers')}
                value={stats?.activeUsers || 0}
                icon={Activity}
                detail="Active learners"
                index={2}
              />
              <StatCard
                title={t('admin.watchDuration')}
                value={`${stats?.watchHours || 0} ${t('admin.hours')}`}
                icon={Clock}
                detail="Total learning time"
                index={3}
              />
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
              <div className={`${cardClass} min-w-0 p-5 sm:p-6`}>
                <div className="mb-5 flex items-start justify-between gap-3">
                  <div>
                    <div className="mb-1 flex items-center gap-2 text-[var(--primary)]">
                      <TrendingUp size={16} />
                      <span className="text-[10px] font-bold uppercase tracking-wider">
                        Growth analytics
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-[var(--text-primary)] sm:text-base">
                      {t('admin.registrations')}
                    </h3>
                    <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                      {t('admin.monthlyRegistry')}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[var(--primary)]/10 p-2.5 text-[var(--primary)]">
                    <Users size={18} />
                  </div>
                </div>

                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={charts?.userGrowth || []}
                      margin={{ top: 10, right: 8, left: -22, bottom: 0 }}
                    >
                      <CartesianGrid
                        stroke="var(--border)"
                        strokeDasharray="4 4"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="month"
                        tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--surface)',
                          border: '1px solid var(--border)',
                          borderRadius: '12px',
                          color: 'var(--text-primary)',
                          fontSize: '12px',
                        }}
                        labelStyle={{ color: 'var(--text-secondary)' }}
                      />
                      <Line
                        type="monotone"
                        dataKey="users"
                        stroke="var(--primary)"
                        strokeWidth={3}
                        dot={{ r: 3, fill: 'var(--primary)', strokeWidth: 0 }}
                        activeDot={{ r: 6, strokeWidth: 2, stroke: 'var(--surface)' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className={`${cardClass} min-w-0 p-5 sm:p-6`}>
                <div className="mb-5 flex items-start justify-between gap-3">
                  <div>
                    <div className="mb-1 flex items-center gap-2 text-[var(--accent)]">
                      <Activity size={16} />
                      <span className="text-[10px] font-bold uppercase tracking-wider">
                        Engagement analytics
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-[var(--text-primary)] sm:text-base">
                      {t('admin.engagement')}
                    </h3>
                    <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                      {t('admin.viewsDomain')}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[var(--accent)]/10 p-2.5 text-[var(--accent)]">
                    <Activity size={18} />
                  </div>
                </div>

                <div className="h-64 w-full">
                  {charts?.categoryPopularity?.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={charts.categoryPopularity}
                        margin={{ top: 10, right: 8, left: -22, bottom: 0 }}
                      >
                        <CartesianGrid
                          stroke="var(--border)"
                          strokeDasharray="4 4"
                          vertical={false}
                        />
                        <XAxis
                          dataKey="name"
                          tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'var(--surface)',
                            border: '1px solid var(--border)',
                            borderRadius: '12px',
                            color: 'var(--text-primary)',
                            fontSize: '12px',
                          }}
                        />
                        <Bar
                          dataKey="value"
                          fill="var(--primary)"
                          radius={[7, 7, 0, 0]}
                          barSize={30}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <EmptyState
                        icon={Activity}
                        title={t('admin.noRecords')}
                        description="Category engagement data will appear here."
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Popular Modules */}
            <div className={`${cardClass} overflow-hidden`}>
              <div className="flex flex-col gap-2 border-b border-[var(--border)] p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <div>
                  <div className="mb-1 flex items-center gap-2 text-[var(--primary)]">
                    <Award size={15} />
                    <span className="text-[10px] font-bold uppercase tracking-wider">
                      Content performance
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-[var(--text-primary)] sm:text-base">
                    {t('admin.popularModules')}
                  </h3>
                </div>
                <span className="text-[10px] text-[var(--text-muted)]">
                  Most viewed learning modules
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-xs">
                  <thead>
                    <tr className="bg-[var(--surface-muted)] text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      <th className="px-5 py-3.5">{t('admin.table.title')}</th>
                      <th className="px-4 py-3.5">{t('admin.table.category')}</th>
                      <th className="px-4 py-3.5">{t('admin.table.viewsCount')}</th>
                      <th className="px-4 py-3.5">{t('admin.table.completionRate')}</th>
                      <th className="px-4 py-3.5">{t('admin.table.uploadDate')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {charts?.mostViewedVideos?.length > 0 ? (
                      charts.mostViewedVideos.map(video => (
                        <tr
                          key={video.id}
                          className="transition hover:bg-[var(--surface-muted)]/70"
                        >
                          <td className="max-w-xs px-5 py-4">
                            <p className="truncate font-semibold text-[var(--text-primary)]">
                              {video.title}
                            </p>
                          </td>
                          <td className="px-4 py-4 text-[var(--text-secondary)]">
                            {video.category}
                          </td>
                          <td className="px-4 py-4 font-semibold tabular-nums text-[var(--text-primary)]">
                            {video.views} {t('admin.table.enrollees')}
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-2.5">
                              <span className="w-9 font-semibold tabular-nums text-[var(--text-primary)]">
                                {video.completionRate}%
                              </span>
                              <div className="h-1.5 w-20 overflow-hidden rounded-full bg-[var(--surface-muted)]">
                                <div
                                  className="h-full rounded-full bg-[var(--primary)] transition-all"
                                  style={{ width: `${video.completionRate}%` }}
                                />
                              </div>
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-4 py-4 text-[var(--text-secondary)]">
                            {video.uploadDate}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5">
                          <EmptyState
                            icon={Video}
                            title={t('admin.table.noTelemetry')}
                            description="Popular module statistics will appear here."
                          />
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* USERS */}
        {activeTab === 'users' && (
          <motion.div
            key="users"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="space-y-5"
          >
            <SectionHeading
              eyebrow="People & permissions"
              title="Registered User Directory"
              description="View student and administrator profiles and manage account permissions."
              action={
                <button onClick={fetchUsers} className={secondaryButton}>
                  <RefreshCw size={14} /> Refresh
                </button>
              }
            />

            {!isSuperAdmin && (
              <div className="flex items-start gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/10 p-4 text-amber-600">
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-bold">Read-only access</p>
                  <p className="mt-1 text-[11px] leading-relaxed opacity-90">
                    You are viewing the User Directory in Read-Only mode. Only Super Admins can promote, demote, or delete accounts.
                  </p>
                </div>
              </div>
            )}

            {loadingUsers ? (
              <LoadingPanel label="Loading user registry..." />
            ) : (
              <div className={cardClass}>
                <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] p-5">
                  <div>
                    <h3 className="text-sm font-bold text-[var(--text-primary)]">
                      All registered users
                    </h3>
                    <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                      {users.length} accounts in directory
                    </p>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--primary)]/10 text-[var(--primary)]">
                    <Users size={18} />
                  </div>
                </div>

                {users.length === 0 ? (
                  <EmptyState
                    icon={Users}
                    title="No users found"
                    description="Registered accounts will appear here."
                  />
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[760px] text-left text-xs">
                      <thead>
                        <tr className="bg-[var(--surface-muted)] text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                          <th className="px-5 py-3.5">User</th>
                          <th className="px-4 py-3.5">Email Address</th>
                          <th className="px-4 py-3.5">Role</th>
                          <th className="px-4 py-3.5">Joined Date</th>
                          <th className="px-5 py-3.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border)]">
                        {users.map(u => {
                          const isSelf = u.id === user?.id;

                          return (
                            <tr
                              key={u.id}
                              className="transition hover:bg-[var(--surface-muted)]/70"
                            >
                              <td className="px-5 py-4">
                                <div className="flex items-center gap-3">
                                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--primary)]/10 text-xs font-bold text-[var(--primary)]">
                                    {u.name?.charAt(0)?.toUpperCase() || 'U'}
                                  </div>
                                  <div className="min-w-0">
                                    <p className="font-bold text-[var(--text-primary)]">
                                      {u.name}
                                    </p>
                                    {isSelf && (
                                      <span className="text-[10px] font-medium text-[var(--primary)]">
                                        Current account
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-4 text-[var(--text-secondary)]">
                                {u.email}
                              </td>
                              <td className="px-4 py-4">
                                <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold capitalize ${u.role === 'admin'
                                  ? 'border-[var(--primary)]/20 bg-[var(--primary)]/10 text-[var(--primary)]'
                                  : 'border-[var(--border)] bg-[var(--surface-muted)] text-[var(--text-secondary)]'
                                  }`}>
                                  {u.role === 'admin' ? <ShieldCheck size={11} /> : <Users size={11} />}
                                  {u.role}
                                </span>
                              </td>
                              <td className="whitespace-nowrap px-4 py-4 text-[var(--text-secondary)]">
                                {new Date(u.createdAt).toLocaleDateString()}
                              </td>
                              <td className="px-5 py-4">
                                <div className="flex items-center justify-end gap-2">
                                  {isSuperAdmin && !isSelf ? (
                                    <>
                                      <button
                                        onClick={() => handleToggleRole(u.id, u.role)}
                                        className="rounded-lg border border-[var(--border)] px-3 py-2 text-[10px] font-bold text-[var(--text-secondary)] transition hover:border-[var(--primary)] hover:text-[var(--primary)]"
                                      >
                                        {u.role === 'admin' ? 'Demote' : 'Make Admin'}
                                      </button>
                                      <button
                                        onClick={() => handleDeleteUser(u.id)}
                                        className="rounded-lg border border-red-500/20 bg-red-500/5 p-2 text-red-500 transition hover:bg-red-500/10"
                                        title="Delete user"
                                      >
                                        <Trash2 size={14} />
                                      </button>
                                    </>
                                  ) : (
                                    <span className="text-[10px] text-[var(--text-muted)]">
                                      {isSelf ? 'Current session' : 'Read-only'}
                                    </span>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}

        {/* MANAGE TESTS */}
        {activeTab === 'manage_tests' && (
          <motion.div
            key="manage_tests"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="space-y-5"
          >
            <SectionHeading
              eyebrow="Assessment management"
              title="Assessment Configuration"
              description="Create and manage module assessments for student certification."
              action={
                <div className="flex items-center gap-2">
                  <span className="hidden text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] sm:block">
                    Module
                  </span>
                  <Dropdown
                    value={selectedCategory}
                    onChange={setSelectedCategory}
                    placeholder="Select category"
                    options={[
                      {
                        value: 'Artificial Intelligence',
                        label: 'Artificial Intelligence',
                      },
                      {
                        value: 'Cybersecurity',
                        label: 'Cybersecurity',
                      },
                    ]}
                    className="w-auto min-w-0 max-w-52"
                  />
                </div>
              }
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className={`${cardClass} flex items-center gap-3 p-4`}>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--primary)]/10 text-[var(--primary)]">
                  <ClipboardList size={18} />
                </div>
                <div>
                  <p className="text-[10px] text-[var(--text-muted)]">Current module</p>
                  <p className="text-xs font-bold text-[var(--text-primary)]">
                    {selectedCategory}
                  </p>
                </div>
              </div>
              <div className={`${cardClass} flex items-center gap-3 p-4`}>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)]/10 text-[var(--accent)]">
                  <HelpCircle size={18} />
                </div>
                <div>
                  <p className="text-[10px] text-[var(--text-muted)]">Total questions</p>
                  <p className="text-lg font-bold text-[var(--text-primary)]">
                    {editingQuestions.length}
                  </p>
                </div>
              </div>
              <div className={`${cardClass} flex items-center gap-3 p-4`}>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500">
                  <CheckCircle size={18} />
                </div>
                <div>
                  <p className="text-[10px] text-[var(--text-muted)]">Question types</p>
                  <p className="text-xs font-bold text-[var(--text-primary)]">
                    MCQ & Short Answer
                  </p>
                </div>
              </div>
            </div>

            {loadingTests ? (
              <LoadingPanel label="Loading category test configuration..." />
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => handleAddQuestion('MCQ')}
                    className={primaryButton}
                  >
                    <Plus size={15} /> Add MCQ Question
                  </button>
                </div>

                {editingQuestions.length === 0 ? (
                  <div className={cardClass}>
                    <EmptyState
                      icon={CircleHelp}
                      title="No assessment configured"
                      description="Start building this module's assessment by adding questions."
                    />
                  </div>
                ) : (
                  <div className="space-y-4">
                    {editingQuestions.map((q, idx) => (
                      <motion.div
                        key={q.id}
                        layout
                        className={`${cardClass} overflow-hidden`}
                      >
                        <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface-muted)]/60 px-4 py-3 sm:px-5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--primary)] text-[10px] font-bold text-white">
                              {idx + 1}
                            </span>
                            <span className="text-xs font-bold text-[var(--text-primary)]">
                              Question {idx + 1}
                            </span>
                            <span className={`rounded-full px-2.5 py-1 text-[9px] font-bold ${q.type === 'MCQ'
                              ? 'bg-emerald-500/10 text-emerald-600'
                              : 'bg-[var(--primary)]/10 text-[var(--primary)]'
                              }`}>
                              {q.type === 'MCQ' ? 'MULTIPLE CHOICE' : 'SHORT ANSWER'}
                            </span>
                          </div>

                          <button
                            onClick={() => handleDeleteQuestion(q.id)}
                            className="rounded-lg p-2 text-[var(--text-muted)] transition hover:bg-red-500/10 hover:text-red-500"
                            title="Delete question"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>

                        <div className="space-y-5 p-4 sm:p-5">
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                              Question statement
                            </label>
                            <input
                              type="text"
                              value={q.questionText}
                              onChange={e => handleUpdateQuestion(q.id, 'questionText', e.target.value)}
                              placeholder="Enter your question..."
                              className={inputClass}
                            />
                          </div>

                          {q.type === 'MCQ' ? (
                            <div className="space-y-3">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                  <p className="text-xs font-bold text-[var(--text-primary)]">
                                    Answer choices
                                  </p>
                                  <p className="mt-0.5 text-[10px] text-[var(--text-muted)]">
                                    Select the radio button to mark the correct answer.
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleAddOptionField(q.id)}
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--primary)]/20 bg-[var(--primary)]/5 px-3 py-2 text-[10px] font-bold text-[var(--primary)] transition hover:bg-[var(--primary)]/10"
                                >
                                  <Plus size={13} /> Add choice
                                </button>
                              </div>

                              <div className="space-y-2">
                                {q.options.split('|').map((opt, optIdx) => {
                                  const isCorrect = String(q.correctOption) === String(optIdx);

                                  return (
                                    <div
                                      key={optIdx}
                                      className={`flex items-center gap-2 rounded-xl border p-2 transition ${isCorrect
                                        ? 'border-emerald-500/40 bg-emerald-500/5'
                                        : 'border-[var(--border)] bg-[var(--surface-muted)]/50'
                                        }`}
                                    >
                                      <label className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center">
                                        <input
                                          type="radio"
                                          name={`correct-${q.id}`}
                                          checked={isCorrect}
                                          onChange={() => handleUpdateQuestion(q.id, 'correctOption', String(optIdx))}
                                          className="h-4 w-4 accent-emerald-600"
                                          title="Mark as correct answer"
                                        />
                                      </label>

                                      <input
                                        type="text"
                                        value={opt}
                                        onChange={e => handleUpdateOption(q.id, optIdx, e.target.value)}
                                        placeholder={`Choice ${optIdx + 1}`}
                                        className="min-w-0 flex-1 bg-transparent px-1 py-2 text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
                                      />

                                      {isCorrect && (
                                        <span className="hidden items-center gap-1 text-[9px] font-bold text-emerald-600 sm:inline-flex">
                                          <CheckCircle size={12} /> Correct
                                        </span>
                                      )}

                                      <button
                                        type="button"
                                        onClick={() => handleRemoveOptionField(q.id, optIdx)}
                                        className="rounded-lg p-2 text-[var(--text-muted)] transition hover:bg-red-500/10 hover:text-red-500"
                                        title="Remove choice"
                                      >
                                        <X size={14} />
                                      </button>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-2">
                              <label className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                                Model reference answer / grading key
                              </label>
                              <textarea
                                value={q.correctOption}
                                onChange={e => handleUpdateQuestion(q.id, 'correctOption', e.target.value)}
                                placeholder="Enter the expected answer or grading reference..."
                                rows={4}
                                className={`${inputClass} resize-y`}
                              />
                            </div>
                          )}
                        </div>
                      </motion.div>
                    ))}

                    <div className={`${cardClass} flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5`}>
                      <div className="flex items-start gap-2 text-[var(--text-secondary)]">
                        <AlertCircle size={15} className="mt-0.5 shrink-0 text-[var(--accent)]" />
                        <p className="text-[10px] leading-relaxed">
                          Saving will replace all existing questions for this category test track.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={fetchTests}
                          className={secondaryButton}
                        >
                          <RotateCcw size={14} /> Reset Draft
                        </button>
                        <button
                          onClick={handleSaveTest}
                          disabled={loadingTests}
                          className={primaryButton}
                        >
                          <Save size={14} /> Save Configuration
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </motion.div>
        )}

        {/* GRADE SUBMISSIONS */}
        {activeTab === 'grade_submissions' && (
          <motion.div
            key="grade_submissions"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="space-y-5"
          >
            <SectionHeading
              eyebrow="Evaluation center"
              title="Student Submissions"
              description="Review assessment attempts, inspect answers and manage grading."
              action={
                <button onClick={fetchSubmissions} className={secondaryButton}>
                  <RefreshCw size={14} /> Refresh
                </button>
              }
            />

            {/* Submission counters */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                {
                  label: 'All submissions',
                  count: submissions.length,
                  icon: FileText,
                  tone: 'primary',
                },
                {
                  label: 'Awaiting review',
                  count: pendingCount,
                  icon: Clock,
                  tone: 'amber',
                },
                {
                  label: 'Graded submissions',
                  count: submissions.filter(s => s.status === 'graded').length,
                  icon: CheckCircle,
                  tone: 'emerald',
                },
              ].map(item => {
                const Icon = item.icon;

                return (
                  <div key={item.label} className={`${cardClass} flex items-center gap-3 p-4`}>
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.tone === 'amber'
                      ? 'bg-amber-500/10 text-amber-600'
                      : item.tone === 'emerald'
                        ? 'bg-emerald-500/10 text-emerald-600'
                        : 'bg-[var(--primary)]/10 text-[var(--primary)]'
                      }`}>
                      <Icon size={18} />
                    </div>
                    <div>
                      <p className="text-[10px] text-[var(--text-muted)]">{item.label}</p>
                      <p className="text-lg font-bold text-[var(--text-primary)]">{item.count}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className={cardClass}>
              <div className="flex flex-col gap-4 border-b border-[var(--border)] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <div>
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">
                    Submission records
                  </h3>
                  <p className="mt-1 text-[10px] text-[var(--text-muted)]">
                    Filter submissions by their current status.
                  </p>
                </div>

                <div className="flex w-full rounded-xl bg-[var(--surface-muted)] p-1 sm:w-auto">
                  {[
                    { id: 'all', label: 'All', count: submissions.length },
                    { id: 'pending', label: 'Pending', count: pendingCount },
                    {
                      id: 'graded',
                      label: 'Graded',
                      count: submissions.filter(s => s.status === 'graded').length,
                    },
                  ].map(filter => (
                    <button
                      key={filter.id}
                      onClick={() => setFilterStatus(filter.id)}
                      className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-[10px] font-bold transition sm:flex-none ${filterStatus === filter.id
                        ? 'bg-[var(--surface)] text-[var(--primary)] shadow-sm'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                    >
                      {filter.label}
                      <span className="opacity-70">{filter.count}</span>
                    </button>
                  ))}
                </div>
              </div>

              {loadingSubmissions ? (
                <div className="p-5">
                  <LoadingPanel label="Loading student submissions..." />
                </div>
              ) : filteredSubmissions.length === 0 ? (
                <EmptyState
                  icon={ClipboardList}
                  title="No submissions found"
                  description="No submissions match the selected filter."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[820px] text-left text-xs">
                    <thead>
                      <tr className="bg-[var(--surface-muted)] text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                        <th className="px-5 py-3.5">Student</th>
                        <th className="px-4 py-3.5">Module</th>
                        <th className="px-4 py-3.5">MCQ Result</th>
                        <th className="px-4 py-3.5">Submitted</th>
                        <th className="px-4 py-3.5">Status</th>
                        <th className="px-5 py-3.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]">
                      {filteredSubmissions.map(sub => (
                        <tr
                          key={sub.id}
                          className="transition hover:bg-[var(--surface-muted)]/70"
                        >
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--primary)]/10 text-xs font-bold text-[var(--primary)]">
                                {sub.user?.name?.charAt(0)?.toUpperCase() || 'S'}
                              </div>
                              <div className="min-w-0">
                                <p className="font-bold text-[var(--text-primary)]">
                                  {sub.user?.name}
                                </p>
                                <p className="mt-0.5 truncate text-[10px] text-[var(--text-muted)]">
                                  {sub.user?.email}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <span className="font-semibold text-[var(--text-secondary)]">
                              {sub.test?.category}
                            </span>
                          </td>
                          <td className="px-4 py-4 font-semibold tabular-nums text-[var(--text-primary)]">
                            {getMCQScoreText(sub)}
                          </td>
                          <td className="whitespace-nowrap px-4 py-4 text-[var(--text-secondary)]">
                            {new Date(sub.updatedAt).toLocaleString()}
                          </td>
                          <td className="px-4 py-4">
                            <StatusBadge
                              status={sub.status}
                              passed={sub.passed}
                              score={sub.score}
                            />
                          </td>
                          <td className="px-5 py-4 text-right">
                            <button
                              onClick={() => handleOpenGradingModal(sub)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-2 text-[10px] font-bold text-[var(--text-secondary)] transition hover:border-[var(--primary)] hover:text-[var(--primary)]"
                            >
                              <Eye size={13} /> View details
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* GRADING DETAIL MODAL */}
      <AnimatePresence>
        {gradingSubmission && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-3 backdrop-blur-sm sm:p-5"
            onClick={e => {
              if (e.target === e.currentTarget) {
                setGradingSubmission(null);
              }
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="relative my-auto flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] p-5 sm:p-6">
                <div className="min-w-0">
                  <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[var(--primary)]/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-[var(--primary)]">
                    <ClipboardList size={11} /> Assessment review
                  </div>
                  <h2 className="text-lg font-bold text-[var(--text-primary)] sm:text-xl">
                    Submission Details
                  </h2>
                  <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-[var(--text-secondary)]">
                    <span>{gradingSubmission.user?.name}</span>
                    <span>{gradingSubmission.user?.email}</span>
                    <span>{gradingSubmission.test?.category}</span>
                  </div>
                  <p className="mt-1 text-[10px] text-[var(--text-muted)]">
                    Submitted: {new Date(gradingSubmission.updatedAt).toLocaleString()}
                  </p>
                </div>

                <button
                  onClick={() => setGradingSubmission(null)}
                  className="shrink-0 rounded-xl border border-[var(--border)] p-2 text-[var(--text-secondary)] transition hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]"
                >
                  <X size={17} />
                </button>
              </div>

              {/* Modal Content */}
              <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
                {(() => {
                  let studentAnswers = {};

                  try {
                    studentAnswers = JSON.parse(gradingSubmission.answers || '{}');
                  } catch (e) {
                    // Invalid stored answer JSON
                  }

                  return gradingSubmission.test?.questions.map((q, idx) => {
                    const studentAns = studentAnswers[q.id];
                    const isMcqCorrect =
                      q.type === 'MCQ' &&
                      String(studentAns).trim() === String(q.correctOption).trim();

                    return (
                      <div
                        key={q.id}
                        className="overflow-hidden rounded-2xl border border-[var(--border)]"
                      >
                        <div className="flex items-start gap-3 bg-[var(--surface-muted)]/70 p-4">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--primary)] text-[10px] font-bold text-white">
                            {idx + 1}
                          </span>
                          <p className="pt-1 text-xs font-bold leading-relaxed text-[var(--text-primary)]">
                            {q.questionText}
                          </p>
                        </div>

                        <div className="space-y-3 p-4">
                          {q.type === 'MCQ' ? (
                            <>
                              <div className="space-y-2">
                                {q.options.split('|').map((opt, optIdx) => {
                                  const isSelected = String(studentAns) === String(optIdx);
                                  const isCorrect = String(q.correctOption) === String(optIdx);

                                  let classes =
                                    'border-[var(--border)] bg-[var(--surface-muted)] text-[var(--text-secondary)]';

                                  if (isSelected) {
                                    classes = isCorrect
                                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600'
                                      : 'border-red-500/40 bg-red-500/10 text-red-500';
                                  } else if (isCorrect) {
                                    classes = 'border-emerald-500/40 bg-emerald-500/5 text-emerald-600';
                                  }

                                  return (
                                    <div
                                      key={optIdx}
                                      className={`flex items-center justify-between gap-3 rounded-xl border p-3 text-xs ${classes}`}
                                    >
                                      <span className="flex min-w-0 items-center gap-2.5">
                                        <input
                                          type="radio"
                                          disabled
                                          checked={isSelected}
                                          readOnly
                                          className="h-3.5 w-3.5 accent-emerald-600"
                                        />
                                        <span>{opt}</span>
                                      </span>
                                      {isSelected && (
                                        isCorrect
                                          ? <Check size={15} className="shrink-0" />
                                          : <X size={15} className="shrink-0" />
                                      )}
                                      {!isSelected && isCorrect && (
                                        <CheckCircle size={15} className="shrink-0" />
                                      )}
                                    </div>
                                  );
                                })}
                              </div>

                              <div className={`flex items-center gap-2 text-[10px] font-bold ${isMcqCorrect ? 'text-emerald-600' : 'text-red-500'
                                }`}>
                                {isMcqCorrect
                                  ? <CheckCircle size={14} />
                                  : <AlertCircle size={14} />
                                }
                                {isMcqCorrect
                                  ? 'Autograded Correct (+1)'
                                  : 'Autograded Incorrect (+0)'
                                }
                              </div>
                            </>
                          ) : (
                            <div className="space-y-3">
                              <div>
                                <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                                  Student response
                                </p>
                                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-3 text-xs leading-relaxed text-[var(--text-primary)]">
                                  {studentAns || (
                                    <em className="text-[var(--text-muted)]">
                                      No answer submitted
                                    </em>
                                  )}
                                </div>
                              </div>

                              <div className="rounded-xl border border-[var(--primary)]/15 bg-[var(--primary)]/5 p-3">
                                <p className="mb-1 text-[10px] font-bold text-[var(--primary)]">
                                  Grading reference guideline
                                </p>
                                <p className="whitespace-pre-wrap text-xs leading-relaxed text-[var(--text-secondary)]">
                                  {q.correctOption || 'No reference set.'}
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  });
                })()}

                {/* Result Summary */}
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-4 sm:p-5">
                  <div className="mb-4 flex items-center gap-2">
                    <Award size={16} className="text-[var(--primary)]" />
                    <h3 className="text-xs font-bold text-[var(--text-primary)]">
                      Result Summary
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
                      <p className="text-[10px] text-[var(--text-muted)]">Score achieved</p>
                      <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
                        {gradingSubmission.score}%
                      </p>
                    </div>
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
                      <p className="text-[10px] text-[var(--text-muted)]">Assessment status</p>
                      <div className="mt-2">
                        <StatusBadge
                          status={gradingSubmission.status}
                          passed={gradingSubmission.passed}
                          score={gradingSubmission.score}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex justify-end border-t border-[var(--border)] p-4 sm:px-6">
                <button
                  type="button"
                  onClick={() => setGradingSubmission(null)}
                  className={primaryButton}
                >
                  Close Details <ChevronRight size={14} />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
