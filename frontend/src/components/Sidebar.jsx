
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LogOut,
  User,
  Shield,
  ChevronDown,
  LayoutDashboard,
  BookOpen,
  FileText,
  Award,
  UserCircle,
  BarChart3,
  Video,
  PenSquare,
  Rss,
  Globe,
  Phone,
  Mail,
  MapPin,
  Menu,
  X,
  Sun,
  Moon,
  Monitor,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronRight,
  GraduationCap,
  Sparkles,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useClerk } from '@clerk/react';
import { useStore } from '../store/useStore';
import { useTranslation } from '../utils/translations';

const themeOptions = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
];

const itemVariants = {
  hidden: { opacity: 0, x: -8 },
  visible: { opacity: 1, x: 0 },
};

export default function Sidebar({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, addToast, theme, setTheme, resolvedTheme } = useStore();
  const { signOut } = useClerk();
  const { t, language, setLanguage } = useTranslation();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [subscribeEmail, setSubscribeEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const dropdownRef = useRef(null);
  const themeRef = useRef(null);

  const isAdmin = user?.role === 'admin';

  const adminNavItems = [
    {
      name: t('nav.home'),
      path: '/dashboard',
      icon: LayoutDashboard,
      description: 'Your learning overview',
    },
    {
      name: t('nav.adminAnalytics'),
      path: '/admin/dashboard',
      icon: BarChart3,
      description: 'Platform overview',
    },
    {
      name: t('nav.manageVideos'),
      path: '/admin/videos',
      icon: Video,
      description: 'Learning resources',
    },
    {
      name: t('nav.manageBlogs'),
      path: '/admin/blogs',
      icon: PenSquare,
      description: 'Knowledge articles',
    },
    {
      name: t('nav.viewBlogsFeed'),
      path: '/blogs',
      icon: Rss,
      description: 'Latest updates',
    },
  ];

  const userNavItems = [
    {
      name: t('nav.home'),
      path: '/dashboard',
      icon: LayoutDashboard,
      description: 'Your learning overview',
    },
    {
      name: t('nav.courses'),
      path: '/library',
      icon: BookOpen,
      description: 'Explore courses',
    },
    {
      name: t('nav.blogs'),
      path: '/blogs',
      icon: FileText,
      description: 'Insights and articles',
    },
    {
      name: t('nav.certificates'),
      path: '/certificates',
      icon: Award,
      description: 'Your achievements',
    },
    {
      name: t('nav.profile'),
      path: '/profile',
      icon: UserCircle,
      description: 'Personal information',
    },
  ];

  const navItems = isAdmin ? adminNavItems : userNavItems;

  const isActive = (path) =>
    location.pathname === path ||
    (path !== '/dashboard' && location.pathname.startsWith(path));

  const displayName =
    user?.name ||
    user?.fullName ||
    user?.email?.split('@')[0] ||
    'Learner';

  const initials = displayName.trim().charAt(0).toUpperCase();

  const pageTitle = () => {
    const current = navItems.find((item) => isActive(item.path));
    if (current) return current.name;

    if (location.pathname.startsWith('/video/')) return 'Course Player';
    if (location.pathname.startsWith('/blogs/')) return 'Article';
    return isAdmin ? 'Administration' : t('common.aiCyberHub');
  };

  const handleSubscribe = (e) => {
    e.preventDefault();

    if (!subscribeEmail.trim() || !subscribeEmail.includes('@')) {
      addToast(t('common.emailValidError'), 'danger');
      return;
    }

    setSubscribed(true);
    addToast(t('common.subscribeSuccess'), 'success');
    setSubscribeEmail('');
  };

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

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }

      if (themeRef.current && !themeRef.current.contains(event.target)) {
        setThemeOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setDropdownOpen(false);
        setThemeOpen(false);
        setMobileOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setDropdownOpen(false);
    setThemeOpen(false);
  }, [location.pathname]);

  const changeFontSize = (size) => {
    document.documentElement.style.fontSize = `${size}px`;
  };

  const sidebarContent = (
    <>
      {/* Brand */}
      <div className="flex h-19 shrink-0 items-center gap-3 border-b border-(--border) px-5">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="group flex min-w-0 flex-1 items-center gap-3 rounded-xl outline-none transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-(--primary)"
          aria-label="Go to home dashboard"
        >
          <div className="relative grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-2xl bg-(--primary-soft) text-(--primary) ring-1 ring-(--border) transition-transform duration-300 group-hover:scale-105">
            <GraduationCap size={23} strokeWidth={2.2} />
            <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-(--surface) bg-(--accent)" />
          </div>

          <div className={`${collapsed ? 'lg:hidden' : 'block'} min-w-0 flex-1`}>
            <p className="truncate text-[9px] font-bold uppercase tracking-[0.18em] text-(--text-muted)">
              {t('common.govOfRaj')}
            </p>

            <p className="truncate text-[13px] font-extrabold leading-5 tracking-tight text-(--text-primary)">
              {t('common.hubTitle')}
            </p>

            <p className="mt-0.5 text-[9px] font-medium text-(--text-muted)">
              Learning & Development
            </p>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="ml-auto grid h-9 w-9 shrink-0 place-items-center rounded-xl text-(--text-secondary) transition-colors hover:bg-(--surface-hover) lg:hidden"
          aria-label="Close navigation"
        >
          <X size={18} />
        </button>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-6">
        <div className={`${collapsed ? 'lg:hidden' : 'block'} mb-3 flex items-center justify-between px-3`}>
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-(--text-muted)">
            {isAdmin ? 'Workspace' : 'Learning space'}
          </span>
          <span className="rounded-md bg-(--surface-muted) px-1.5 py-0.5 text-[9px] font-semibold text-(--text-muted)">
            {isAdmin ? 'ADMIN' : 'STUDENT'}
          </span>
        </div>

        <nav aria-label="Main navigation" className="space-y-1.5">
          {navItems.map((item, index) => {
            const Icon = item.icon;
            const active = isActive(item.path);

            return (
              <motion.div
                key={item.path}
                variants={itemVariants}
                initial="hidden"
                animate="visible"
                transition={{ delay: index * 0.045, duration: 0.2 }}
              >
                <Link
                  to={item.path}
                  title={collapsed ? item.name : undefined}
                  aria-current={active ? 'page' : undefined}
                  className={`
                    group relative flex min-h-[46px] items-center gap-3 overflow-hidden rounded-xl px-3
                    text-[12px] font-semibold transition-all duration-200
                    ${active
                      ? 'bg-[var(--primary-soft)] text-[var(--primary)] shadow-sm'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
                    }
                    ${collapsed ? 'lg:justify-center lg:px-0' : ''}
                  `}
                >
                  {active && (
                    <motion.span
                      layoutId="sidebar-active-indicator"
                      className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-[var(--primary)]"
                      transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                    />
                  )}

                  <span className={`
                    grid h-8 w-8 shrink-0 place-items-center rounded-lg transition-colors
                    ${active
                      ? 'bg-[var(--surface)] text-[var(--primary)] shadow-sm'
                      : 'text-[var(--text-muted)] group-hover:text-[var(--text-primary)]'
                    }
                  `}>
                    <Icon size={17} strokeWidth={active ? 2.3 : 1.9} />
                  </span>

                  <span className={`${collapsed ? 'lg:hidden' : 'block'} min-w-0 flex-1 truncate`}>
                    {item.name}
                  </span>

                  {active && !collapsed && (
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--primary)]" />
                  )}

                  {!active && !collapsed && (
                    <ChevronRight
                      size={14}
                      className="shrink-0 text-[var(--text-muted)] opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100"
                    />
                  )}
                </Link>
              </motion.div>
            );
          })}
        </nav>


        {!isAdmin && (
          <div className={`${collapsed ? 'lg:hidden' : 'block'} mt-8 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-4`}>
            <div className="mb-2 flex items-center gap-2 text-[var(--primary)]">
              <Sparkles size={15} />
              <span className="text-[11px] font-bold text-[var(--text-primary)]">
                Keep learning
              </span>
            </div>
            <p className="text-[10px] leading-5 text-[var(--text-muted)]">
              Build your knowledge in AI, cybersecurity and digital governance.
            </p>
            <Link
              to="/library"
              className="mt-3 inline-flex items-center gap-1 text-[10px] font-bold text-[var(--primary)] hover:gap-2"
            >
              Explore courses <ChevronRight size={13} />
            </Link>
          </div>
        )}
      </div>

      {/* Sidebar account section */}
      <div className="shrink-0 border-t border-[var(--border)] p-3">
        {user && (
          <Link
            to="/profile"
            className={`group flex w-full items-center gap-3 rounded-xl p-2 transition-colors hover:bg-[var(--surface-hover)] ${collapsed ? 'lg:justify-center' : ''}`}
            title={collapsed ? displayName : undefined}
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--primary)] text-sm font-bold text-white shadow-sm">
              {initials}
            </span>

            <span className={`${collapsed ? 'lg:hidden' : 'block'} min-w-0 flex-1`}>
              <span className="block truncate text-[11px] font-bold text-[var(--text-primary)]">
                {displayName}
              </span>
              <span className="mt-0.5 block truncate text-[9px] capitalize text-[var(--text-muted)]">
                {isAdmin ? t('profile.instructor') : t('profile.student')}
              </span>
            </span>

            <ChevronRight
              size={14}
              className={`${collapsed ? 'lg:hidden' : 'block'} text-[var(--text-muted)]`}
            />
          </Link>
        )}

        <button
          type="button"
          onClick={() => setShowLogoutConfirm(true)}
          className={`mt-1 flex min-h-10 w-full items-center gap-3 rounded-xl px-3 text-[11px] font-semibold text-(--text-secondary) transition-colors hover:bg-red-500/10 hover:text-red-500 ${collapsed ? 'lg:justify-center lg:px-0' : ''
            }`}
          title={collapsed ? t('nav.signOut') : undefined}
        >
          <LogOut size={16} className="shrink-0" />
          <span className={`${collapsed ? 'lg:hidden' : 'block'}`}>
            {t('nav.signOut')}
          </span>
        </button>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen bg-[var(--app-bg)] text-[var(--text-primary)]">
      {/* Desktop sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-[var(--border)]
          bg-[var(--surface)] transition-[width] duration-300 lg:flex
          ${collapsed ? 'w-[84px]' : 'w-[264px]'}
        `}
      >
        {sidebarContent}
      </aside>

      {/* Mobile backdrop */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.button
            type="button"
            aria-label="Close navigation overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-40 bg-black/55 backdrop-blur-[3px] lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Mobile drawer */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex w-[min(86vw,300px)] flex-col
          border-r border-[var(--border)] bg-[var(--surface)] shadow-2xl
          transition-transform duration-300 lg:hidden
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {sidebarContent}
      </aside>

      {/* Main application */}
      <div
        className={`
          flex min-h-screen min-w-0 flex-1 flex-col transition-[margin] duration-300
          ${collapsed ? 'lg:ml-[84px]' : 'lg:ml-[264px]'}
        `}
      >
        {/* Header */}
        <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--surface)]/90 backdrop-blur-xl">
          <div className="flex h-[76px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              {/* Mobile menu */}
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[var(--border)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] lg:hidden"
                aria-label="Open navigation"
              >
                <Menu size={19} />
              </button>

              {/* Desktop collapse */}
              <button
                type="button"
                onClick={() => setCollapsed((value) => !value)}
                className="hidden h-10 w-10 shrink-0 place-items-center rounded-xl border border-[var(--border)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] lg:grid"
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              >
                {collapsed
                  ? <PanelLeftOpen size={18} />
                  : <PanelLeftClose size={18} />
                }
              </button>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="truncate text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--text-muted)]">
                    {t('common.statePortal')}
                  </p>
                  <ChevronRight size={11} className="shrink-0 text-[var(--text-muted)]" />
                  <span className="truncate text-[10px] font-semibold text-[var(--primary)]">
                    {isAdmin ? 'Administration' : 'Learning Hub'}
                  </span>
                </div>

                <h1 className="mt-0.5 truncate text-[14px] font-bold tracking-tight text-[var(--text-primary)] sm:text-[15px]">
                  {pageTitle()}
                </h1>
              </div>
            </div>

            {/* Header actions */}
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              {/* Accessibility controls */}
              <div
                className="hidden items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-1 md:flex"
                aria-label="Text size controls"
              >
                <button
                  type="button"
                  onClick={() => changeFontSize(14)}
                  title="Decrease text size"
                  className="h-7 min-w-7 rounded-lg px-1.5 text-[11px] font-bold text-[var(--text-secondary)] hover:bg-[var(--surface)]"
                >
                  A-
                </button>
                <button
                  type="button"
                  onClick={() => changeFontSize(16)}
                  title="Reset text size"
                  className="h-7 min-w-7 rounded-lg px-1.5 text-[12px] font-bold text-[var(--text-secondary)] hover:bg-[var(--surface)]"
                >
                  A
                </button>
                <button
                  type="button"
                  onClick={() => changeFontSize(18)}
                  title="Increase text size"
                  className="h-7 min-w-7 rounded-lg px-1.5 text-[13px] font-bold text-[var(--text-secondary)] hover:bg-[var(--surface)]"
                >
                  A+
                </button>
              </div>

              {/* Language */}
              <button
                type="button"
                onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
                className="flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border)] px-2.5 text-[11px] font-bold text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] sm:px-3"
                title="Change language"
              >
                <Globe size={15} />
                <span className="hidden sm:inline">
                  {language === 'en' ? 'हिन्दी' : 'English'}
                </span>
              </button>

              {/* Theme */}
              <div className="relative" ref={themeRef}>
                <button
                  type="button"
                  onClick={() => setThemeOpen((open) => !open)}
                  className="grid h-10 w-10 place-items-center rounded-xl border border-[var(--border)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)]"
                  aria-label="Choose appearance theme"
                  aria-expanded={themeOpen}
                  title={`Theme: ${theme}`}
                >
                  {theme === 'system'
                    ? <Monitor size={17} />
                    : resolvedTheme === 'dark'
                      ? <Moon size={17} />
                      : <Sun size={17} />
                  }
                </button>

                <AnimatePresence>
                  {themeOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.97 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 top-12 z-50 w-48 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-[var(--shadow-elevated)]"
                    >
                      <p className="px-2.5 pb-2 pt-1 text-[9px] font-bold uppercase tracking-[0.16em] text-[var(--text-muted)]">
                        Appearance
                      </p>

                      {themeOptions.map((option) => {
                        const Icon = option.icon;
                        const selected = theme === option.value;

                        return (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() => {
                              setTheme(option.value);
                              setThemeOpen(false);
                            }}
                            className={`
                              flex w-full items-center gap-3 rounded-xl px-3 py-2.5
                              text-[11px] font-semibold transition-colors
                              ${selected
                                ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                                : 'text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]'
                              }
                            `}
                          >
                            <Icon size={15} />
                            {option.label}
                            {selected && (
                              <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[var(--primary)]" />
                            )}
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Account dropdown */}
              {user && (
                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setDropdownOpen((open) => !open)}
                    className="flex h-10 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-2 transition-colors hover:border-[var(--primary)] sm:px-2.5"
                    aria-expanded={dropdownOpen}
                    aria-label="Open account menu"
                  >
                    <span className="grid h-7 w-7 place-items-center rounded-lg bg-[var(--primary)] text-xs font-bold text-white">
                      {initials}
                    </span>

                    <span className="hidden max-w-[110px] text-left sm:block">
                      <span className="block truncate text-[11px] font-bold text-[var(--text-primary)]">
                        {displayName.split(' ')[0]}
                      </span>
                      <span className="block text-[9px] capitalize text-[var(--text-muted)]">
                        {user.role || 'learner'}
                      </span>
                    </span>

                    <ChevronDown
                      size={14}
                      className={`hidden text-[var(--text-muted)] transition-transform sm:block ${dropdownOpen ? 'rotate-180' : ''}`}
                    />
                  </button>

                  <AnimatePresence>
                    {dropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.97 }}
                        transition={{ duration: 0.16 }}
                        className="absolute right-0 top-12 z-50 w-60 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-elevated)]"
                      >
                        <div className="border-b border-[var(--border)] p-4">
                          <div className="flex items-center gap-3">
                            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--primary)] text-sm font-bold text-white">
                              {initials}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-[12px] font-bold text-[var(--text-primary)]">
                                {displayName}
                              </p>
                              <p className="mt-0.5 truncate text-[10px] text-[var(--text-muted)]">
                                {user.email || '—'}
                              </p>
                            </div>
                          </div>

                          <span className="mt-3 inline-flex rounded-full bg-[var(--primary-soft)] px-2.5 py-1 text-[9px] font-bold text-[var(--primary)]">
                            {isAdmin ? t('profile.instructor') : t('profile.student')}
                          </span>
                        </div>

                        <div className="p-1.5">
                          <Link
                            to="/profile"
                            onClick={() => setDropdownOpen(false)}
                            className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[11px] font-semibold text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
                          >
                            <User size={15} />
                            {t('nav.profile')}
                          </Link>

                          {isAdmin && (
                            <Link
                              to="/admin/dashboard"
                              onClick={() => setDropdownOpen(false)}
                              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[11px] font-semibold text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
                            >
                              <Shield size={15} />
                              {t('nav.adminConsole')}
                            </Link>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              setDropdownOpen(false);
                              setShowLogoutConfirm(true);
                            }}
                            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[11px] font-semibold text-red-500 transition-colors hover:bg-red-500/10"
                          >
                            <LogOut size={15} />
                            {t('nav.signOut')}
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main
          id="main-content"
          className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-9"
        >
          {children}
        </main>

        {/* Footer */}
        <footer className="mt-auto border-t border-[var(--border)] bg-[var(--surface)]">
          <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-8 px-5 py-9 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
                  <GraduationCap size={19} />
                </span>
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-widest text-[var(--text-muted)]">
                    {t('common.statePortal')}
                  </p>
                  <p className="text-[13px] font-extrabold text-[var(--text-primary)]">
                    {t('common.aiCyberHub')}
                  </p>
                </div>
              </div>
              <p className="max-w-xs text-[11px] leading-5 text-[var(--text-muted)]">
                {t('common.compliancedesc')}
              </p>
            </div>

            <div className="space-y-3">
              <h4 className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-[var(--text-muted)]">
                {t('common.adminLinks')}
              </h4>
              <ul className="space-y-2 text-[11px] text-[var(--text-secondary)]">
                {[
                  t('common.quickLinks.gazettes'),
                  t('common.quickLinks.rti'),
                  t('common.quickLinks.audit'),
                  t('common.quickLinks.accessibility'),
                ].map((link) => (
                  <li key={link}>
                    <a
                      href="#"
                      className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--primary)]"
                    >
                      <ChevronRight size={12} />
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-[var(--text-muted)]">
                {t('common.contacts')}
              </h4>
              <div className="space-y-2 text-[11px] text-[var(--text-secondary)]">
                <p className="flex items-center gap-2">
                  <Phone size={13} className="text-[var(--accent)]" />
                  {t('common.supportDesk')}
                </p>
                <p className="flex items-center gap-2">
                  <Mail size={13} className="text-[var(--accent)]" />
                  {t('common.emailDesk')}
                </p>
                <p className="flex items-start gap-2">
                  <MapPin size={13} className="mt-0.5 shrink-0 text-[var(--accent)]" />
                  {t('common.address')}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-[var(--text-muted)]">
                {t('common.bulletins')}
              </h4>
              <p className="text-[11px] leading-5 text-[var(--text-muted)]">
                {t('common.bulletinsDesc')}
              </p>

              {subscribed ? (
                <p className="flex items-center gap-2 text-[11px] font-semibold text-[var(--success)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--success)]" />
                  {t('common.subscribeBulletinsSuccess')}
                </p>
              ) : (
                <form onSubmit={handleSubscribe} className="flex gap-2">
                  <input
                    type="email"
                    placeholder={t('common.enterEmail')}
                    value={subscribeEmail}
                    onChange={(e) => setSubscribeEmail(e.target.value)}
                    className="min-w-0 flex-1 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-muted)] px-3 py-2 text-[11px] text-[var(--text-primary)] outline-none transition-colors placeholder:text-[var(--text-muted)] focus:border-[var(--primary)]"
                    required
                  />
                  <button
                    type="submit"
                    className="grid h-9 w-10 shrink-0 place-items-center rounded-xl bg-[var(--primary)] text-sm font-bold text-white transition-opacity hover:opacity-90"
                    aria-label="Subscribe"
                  >
                    →
                  </button>
                </form>
              )}
            </div>
          </div>

          <div className="border-t border-[var(--border)] px-5 py-4 sm:px-6 lg:px-8">
            <div className="mx-auto flex max-w-[1600px] flex-col items-center justify-between gap-3 text-center text-[10px] text-[var(--text-muted)] sm:flex-row sm:text-left">
              <span>{t('common.copyright')}</span>
              <div className="flex flex-wrap justify-center gap-x-4 gap-y-1">
                <a href="#" className="hover:text-[var(--text-primary)]">
                  {t('common.privacyPolicy')}
                </a>
                <a href="#" className="hover:text-[var(--text-primary)]">
                  {t('common.termsOfUse')}
                </a>
                <a href="#" className="hover:text-[var(--text-primary)]">
                  {t('common.stateDisclaimers')}
                </a>
              </div>
            </div>
          </div>
        </footer>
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

              {/* Account information */}
              <div className="mx-5 mb-5 flex items-center gap-3 rounded-xl border border-(--border) bg-(--surface-muted) p-3 sm:mx-6">
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-(--primary) text-xs font-bold text-white">
                  {initials}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-(--text-primary)">
                    {displayName}
                  </p>
                  <p className="truncate text-[11px] text-(--text-muted)">
                    {user?.email || 'Signed-in account'}
                  </p>
                </div>

                <span className="shrink-0 rounded-full bg-(--primary)/10 px-2.5 py-1 text-[9px] font-bold capitalize text-(--primary)">
                  {user?.role || 'Learner'}
                </span>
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
