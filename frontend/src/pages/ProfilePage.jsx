
import { useEffect, useState } from 'react';
import {
  Award,
  Shield,
  User,
  LogOut,
  Key,
  TrendingUp,
  BookOpen,
  CheckCircle,
  Mail,
  GraduationCap,
  Activity,
  ArrowUpRight,
  X 
} from 'lucide-react';
import { useClerk } from '@clerk/react';
import { motion, AnimatePresence } from 'framer-motion';
import { api, useStore } from '../store/useStore';
import { useTranslation } from '../utils/translations';

import { useNavigate } from 'react-router-dom';

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      delay: i * 0.08,
      ease: [0.25, 0.8, 0.25, 1]
    }
  })
};

const ProfileSkeleton = () => (
  <div className="w-full min-w-0 space-y-7 animate-pulse">
    <div className="space-y-3">
      <div className="h-3 w-28 rounded bg-(--surface-muted)" />
      <div className="h-8 w-48 rounded-lg bg-(--surface-muted)" />
      <div className="h-4 w-64 max-w-full rounded bg-(--surface-muted)" />
    </div>

    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="flex items-center gap-4 rounded-2xl border border-(--border) bg-(--surface) p-5"
        >
          <div className="h-12 w-12 shrink-0 rounded-xl bg-(--surface-muted)" />
          <div className="flex-1 space-y-2">
            <div className="h-6 w-12 rounded bg-(--surface-muted)" />
            <div className="h-3 w-28 max-w-full rounded bg-(--surface-muted)" />
          </div>
        </div>
      ))}
    </div>

    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-5 rounded-2xl border border-(--border) bg-(--surface) p-6 lg:col-span-2">
        <div className="h-5 w-40 rounded bg-(--surface-muted)" />
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-2xl bg-(--surface-muted)" />
          <div className="space-y-2">
            <div className="h-5 w-36 rounded bg-(--surface-muted)" />
            <div className="h-3 w-48 rounded bg-(--surface-muted)" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-5">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="space-y-2">
              <div className="h-3 w-20 rounded bg-(--surface-muted)" />
              <div className="h-4 w-32 max-w-full rounded bg-(--surface-muted)" />
            </div>
          ))}
        </div>
      </div>

      <div className="h-80 rounded-2xl border border-(--border) bg-(--surface)" />
    </div>
  </div>
);

export default function ProfilePage() {
  const { user, logout } = useStore();
  const navigate = useNavigate()
  const { signOut } = useClerk();
  const { t } = useTranslation();

  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] = useState(null);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchProfile = async () => {
      try {
        setLoading(true);

        const res = await api.get('/analytics/stats');

        if (isMounted) {
          setProfileData(res.data);
        }
      } catch {
        // Keep profile page usable even if analytics are unavailable.
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleLogout = async () => {
    if (isSigningOut) return;

    try {
      setIsSigningOut(true);

      try {
        await signOut();
      } catch (err) {
        console.error('Clerk sign out error:', err);
      }

      logout();
      navigate('/login');
    } finally {
      setIsSigningOut(false);
      setShowLogoutConfirm(false);
    }
  };

  if (loading) {
    return <ProfileSkeleton />;
  }

  const { stats } = profileData || {};

  const statCards = [
    {
      icon: BookOpen,
      label: t('profile.completedCurriculum'),
      value: stats?.videosCompleted || 0,
      sub: t('profile.modulesCompleted'),
      accent: 'primary'
    },
    {
      icon: TrendingUp,
      label: 'Completion Rate',
      value: `${stats?.completionRate || 0}%`,
      sub: 'of enrolled courses',
      accent: 'accent'
    },
    {
      icon: Award,
      label: 'Certificates Earned',
      value: stats?.certificatesEarned || 0,
      sub: 'official certifications',
      accent: 'success'
    }
  ];

  const roleLabel =
    user?.role === 'admin'
      ? t('profile.instructor')
      : t('profile.student');

  const initial = user?.name?.trim()?.charAt(0)?.toUpperCase() || 'U';

  const profileFields = [
    {
      label: t('profile.fullName'),
      value: user?.name || '—',
      icon: User
    },
    {
      label: t('profile.emailAddress'),
      value: user?.email || '—',
      icon: Mail
    },
    {
      label: t('profile.deptRole'),
      value: roleLabel,
      icon: GraduationCap
    },
    {
      label: t('profile.completedCurriculum'),
      value: `${stats?.videosCompleted || 0} ${t('profile.modulesCompleted')}`,
      icon: BookOpen
    }
  ];

  return (
    <div className="w-full min-w-0 space-y-7 pb-12 sm:space-y-8">

      {/* Page heading */}
      <motion.section
        initial="hidden"
        animate="visible"
        variants={fadeUp}
        className="space-y-2"
      >
        <div className="flex items-center gap-2">
          <span className="h-5 w-1 rounded-full bg-(--primary)" />
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-(--primary)">
            Account Management
          </p>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-(--text-primary) sm:text-3xl">
          {t('profile.title')}
        </h1>

        <p className="max-w-2xl text-sm leading-6 text-(--text-secondary)">
          {t('profile.subtitle')}
        </p>
      </motion.section>

      {/* Profile banner */}
      <motion.section
        custom={1}
        initial="hidden"
        animate="visible"
        variants={fadeUp}
        className="relative overflow-hidden rounded-3xl border border-(--border) bg-(--surface) shadow-(--shadow-card)"
      >
        <div className="absolute inset-0 bg-linear-to-br from-(--primary)/10 via-transparent to-(--accent)/10" />
        <div className="absolute -right-16 -top-24 h-64 w-64 rounded-full bg-(--primary)/10 blur-3xl" />
        <div className="absolute -bottom-24 right-1/3 h-48 w-48 rounded-full bg-(--accent)/10 blur-3xl" />

        <div className="relative flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div className="flex min-w-0 items-center gap-4 sm:gap-5">
            <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-(--primary)/20 bg-(--primary)/10 text-2xl font-bold text-(--primary) shadow-sm sm:h-20 sm:w-20 sm:text-3xl">
              {initial}
              <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-(--surface) bg-(--success) text-white">
                <CheckCircle size={13} />
              </span>
            </div>

            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="break-words text-lg font-bold text-(--text-primary) sm:text-xl">
                  {user?.name || 'User'}
                </h2>

                <span className="rounded-lg border border-(--primary)/20 bg-(--primary)/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-(--primary)">
                  {roleLabel}
                </span>
              </div>

              <p className="break-all text-xs text-(--text-secondary) sm:text-sm">
                {user?.email}
              </p>

              <div className="inline-flex items-center gap-1.5 pt-1 text-[10px] font-semibold text-(--success)">
                <span className="h-1.5 w-1.5 rounded-full bg-(--success)" />
                Account information
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 self-start rounded-xl border border-(--border) bg-(--surface)/80 px-3.5 py-2.5 sm:self-center">
            <Shield size={15} className="text-(--primary)" />
            <span className="text-[11px] font-semibold text-(--text-secondary)">
              Secure Account
            </span>
          </div>
        </div>
      </motion.section>

      {/* Statistics */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-(--text-primary)">
              Learning Overview
            </h2>
            <p className="mt-1 text-xs text-(--text-muted)">
              Your learning progress and achievements
            </p>
          </div>

          <Activity size={18} className="text-(--primary)" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {statCards.map(({ icon: Icon, label, value, sub, accent }, i) => (
            <motion.div
              key={label}
              custom={i + 2}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="group flex min-w-0 items-center gap-4 rounded-2xl border border-(--border) bg-(--surface) p-5 shadow-(--shadow-card) transition-all duration-300 hover:-translate-y-1 hover:shadow-(--shadow-elevated)"
            >
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${accent === 'primary'
                  ? 'border-(--primary)/20 bg-(--primary)/10 text-(--primary)'
                  : accent === 'accent'
                    ? 'border-(--accent)/20 bg-(--accent)/10 text-(--accent)'
                    : 'border-(--success)/20 bg-(--success)/10 text-(--success)'
                  }`}
              >
                <Icon size={21} />
              </div>

              <div className="min-w-0">
                <p className="text-2xl font-bold tracking-tight text-(--text-primary)">
                  {value}
                </p>
                <p className="mt-0.5 text-xs font-bold text-(--text-secondary)">
                  {label}
                </p>
                <p className="mt-1 text-[10px] text-(--text-muted)">
                  {sub}
                </p>
              </div>

              <ArrowUpRight
                size={16}
                className="ml-auto shrink-0 self-start text-(--text-muted) opacity-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
              />
            </motion.div>
          ))}
        </div>
      </section>

      {/* Main profile layout */}
      <div className="grid min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-3">

        {/* General profile */}
        <motion.section
          custom={3}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="min-w-0 space-y-6 rounded-2xl border border-(--border) bg-(--surface) p-5 shadow-(--shadow-card) sm:p-6 lg:col-span-2"
        >
          <div className="flex items-center gap-3 border-b border-(--border) pb-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-(--primary)/10 text-(--primary)">
              <User size={18} />
            </div>

            <div>
              <h3 className="text-sm font-bold text-(--text-primary)">
                {t('profile.generalDossier')}
              </h3>
              <p className="mt-0.5 text-[10px] text-(--text-muted)">
                Personal and account information
              </p>
            </div>
          </div>

          {/* User identity */}
          <div className="flex min-w-0 items-center gap-4 rounded-2xl border border-(--border) bg-(--surface-muted)/60 p-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-(--primary) text-xl font-bold uppercase text-white shadow-md shadow-(--primary)/20">
              {initial}
            </div>

            <div className="min-w-0">
              <h4 className="break-words text-base font-bold text-(--text-primary)">
                {user?.name || '—'}
              </h4>
              <p className="mt-1 break-all text-xs text-(--text-muted)">
                {user?.email || '—'}
              </p>
            </div>
          </div>

          {/* Profile details */}
          <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
            {profileFields.map(({ label, value, icon: Icon }) => (
              <div
                key={label}
                className="flex min-w-0 items-start gap-3 border-b border-(--border)/70 pb-4 last:border-0 sm:[&:nth-last-child(-n+2)]:border-0"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-(--surface-muted) text-(--text-muted)">
                  <Icon size={16} />
                </div>

                <div className="min-w-0 flex-1">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-(--text-muted)">
                    {label}
                  </span>
                  <p className="mt-1 break-words text-sm font-semibold text-(--text-primary)">
                    {value}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.section>

        {/* Session and security */}
        <motion.aside
          custom={4}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="min-w-0 space-y-5"
        >
          <div className="overflow-hidden rounded-2xl border border-(--border) bg-(--surface) shadow-(--shadow-card)">
            <div className="flex items-center gap-3 border-b border-(--border) p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-(--primary)/10 text-(--primary)">
                <Shield size={18} />
              </div>

              <div>
                <h3 className="text-sm font-bold text-(--text-primary)">
                  {t('profile.sessionDossier')}
                </h3>
                <p className="mt-0.5 text-[10px] text-(--text-muted)">
                  Account session controls
                </p>
              </div>
            </div>

            <div className="space-y-5 p-5">
              <div className="flex flex-col items-center gap-3 py-2 text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-(--primary)/20 bg-(--primary)/10 text-3xl font-bold uppercase text-(--primary)">
                  {initial}
                </div>

                <div className="min-w-0 max-w-full">
                  <h4 className="break-words text-sm font-bold text-(--text-primary)">
                    {user?.name || 'User'}
                  </h4>
                  <p className="mt-1 break-all text-[11px] text-(--text-muted)">
                    {user?.email}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl border border-(--success)/20 bg-(--success)/5 p-3">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-(--success) opacity-40" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-(--success)" />
                  </span>

                  <span className="text-xs font-semibold text-(--text-primary)">
                    Session Active
                  </span>
                </div>

                <CheckCircle size={15} className="text-(--success)" />
              </div>

              <div className="space-y-2 rounded-xl border border-(--border) bg-(--surface-muted)/60 p-3">
                <div className="flex items-center gap-2">
                  <Key size={14} className="text-(--primary)" />
                  <span className="text-xs font-bold text-(--text-primary)">
                    {t('profile.securityNotice')}
                  </span>
                </div>

                <p className="text-[11px] leading-5 text-(--text-muted)">
                  {t('profile.clerkNotice')}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowLogoutConfirm(true)}
                disabled={isSigningOut}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-xs font-bold text-red-500 transition-all hover:border-red-500/40 hover:bg-red-500/10 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LogOut size={16} />
                {t('nav.signOut')}
              </button>
            </div>
          </div>
        </motion.aside>
      </div>

      {/* Logout Confirmation Dialog */}
      <AnimatePresence>
        {showLogoutConfirm && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget && !isSigningOut) {
                setShowLogoutConfirm(false);
              }
            }}
          >
            <motion.div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="logout-dialog-title"
              aria-describedby="logout-dialog-description"
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="w-full max-w-[420px] overflow-hidden rounded-2xl border border-(--border) bg-(--surface) shadow-2xl"
            >
              {/* Dialog header */}
              <div className="flex items-start gap-4 p-5 sm:p-6">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-red-500/15 bg-red-500/10 text-red-500">
                  <LogOut size={22} strokeWidth={2} />
                </div>

                <div className="min-w-0 flex-1 pt-0.5">
                  <h2
                    id="logout-dialog-title"
                    className="text-base font-bold text-(--text-primary)"
                  >
                    Sign out of your account?
                  </h2>

                  <p
                    id="logout-dialog-description"
                    className="mt-2 text-sm leading-6 text-(--text-secondary)"
                  >
                    Are you sure you want to sign out? You will need to sign in
                    again to access your learning dashboard and account.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isSigningOut}
                  onClick={() => setShowLogoutConfirm(false)}
                  aria-label="Close confirmation dialog"
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-(--text-muted) transition-colors hover:bg-(--surface-muted) hover:text-(--text-primary) disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <X size={17} />
                </button>
              </div>

              {/* Actions */}
              <div className="flex flex-col-reverse gap-2 border-t border-(--border) bg-(--surface-muted)/50 p-4 sm:flex-row sm:justify-end sm:px-6">
                <button
                  type="button"
                  disabled={isSigningOut}
                  onClick={() => setShowLogoutConfirm(false)}
                  className="min-h-10 rounded-xl border border-(--border) bg-(--surface) px-5 text-xs font-semibold text-(--text-secondary) transition-colors hover:bg-(--surface-muted) disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={isSigningOut}
                  onClick={handleLogout}
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 text-xs font-bold text-white shadow-sm shadow-red-600/20 transition-all hover:bg-red-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isSigningOut ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Signing out...
                    </>
                  ) : (
                    <>
                      <LogOut size={15} />
                      Yes, Sign Out
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
