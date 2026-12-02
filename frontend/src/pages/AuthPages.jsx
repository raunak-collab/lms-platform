
import { SignIn, SignUp } from '@clerk/react';
import {
  Shield,
  Award,
  BookOpen,
  Globe,
  ArrowLeft,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from '../utils/translations';

export default function AuthPages({ isRegisterInitial = false }) {
  const { t, language, setLanguage } = useTranslation();

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'hi' : 'en');
  };

  const clerkAppearance = {
    variables: {
      colorPrimary: '#8f72c7',
      colorText: 'var(--text-primary)',
      colorTextSecondary: 'var(--text-secondary)',
      colorBackground: 'var(--surface)',
      colorInputBackground: 'var(--surface-muted)',
      colorInputText: 'var(--text-primary)',
      colorNeutral: 'var(--text-secondary)',
      fontFamily: '"Inter", "Noto Sans Devanagari", system-ui, sans-serif',
      borderRadius: '12px',
      fontSize: '14px',
    },

    elements: {
      rootBox: 'w-full',
      card: 'shadow-none border-0 bg-transparent p-0 m-0 w-full',

      headerTitle:
        'font-bold text-(--text-primary) text-xl tracking-tight',

      headerSubtitle:
        'text-sm text-(--text-secondary) font-medium mt-1',

      formButtonPrimary:
        'bg-(--primary) hover:bg-(--primary-hover) text-white text-sm font-bold py-3 transition-all cursor-pointer w-full rounded-xl shadow-sm',

      socialButtonsBlockButton:
        'border border-(--border) hover:border-(--border-strong) hover:bg-(--surface-hover) text-(--text-primary) text-sm font-semibold py-3 rounded-xl transition-all cursor-pointer w-full',

      socialButtonsBlockButtonText:
        'text-(--text-primary) font-semibold text-sm',

      formFieldInput:
        'bg-(--surface-muted) border border-(--border) text-(--text-primary) focus:border-(--primary) focus:ring-2 focus:ring-(--primary)/15 text-sm rounded-xl py-3 px-4 transition-all outline-none w-full',

      formFieldLabel:
        'text-xs font-bold tracking-wide text-(--text-secondary) mb-1.5',

      footerActionLink:
        'text-(--primary) hover:text-(--accent) font-bold transition-colors',

      footerActionText:
        'text-xs text-(--text-secondary)',

      identityPreviewText:
        'text-sm font-bold text-(--text-primary)',

      identityPreviewEditButton:
        'text-(--primary) hover:text-(--accent) font-bold',

      formFieldInputShowPasswordButton:
        'text-(--text-secondary) hover:text-(--primary)',

      dividerText:
        'text-(--text-muted) text-xs',

      dividerLine:
        'bg-(--border)',

      otpCodeFieldInput:
        'border border-(--border) bg-(--surface-muted) text-(--text-primary) rounded-xl',

      formResendCodeLink:
        'text-(--primary) hover:text-(--accent) font-bold',

      alertText:
        'text-xs',

      formFieldErrorText:
        'text-xs text-(--danger)',

      footer:
        'bg-transparent',

      formFieldHintText:
        'text-xs text-(--text-muted)',
    },
  };

  const features = [
    {
      icon: Award,
      title: t('auth.certTitle'),
      desc: t('auth.certDesc'),
    },
    {
      icon: BookOpen,
      title: t('auth.syllabusTitle'),
      desc: t('auth.syllabusDesc'),
    },
    {
      icon: Shield,
      title: t('auth.threatTitle'),
      desc: t('auth.threatDesc'),
    },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row font-sans bg-(--app-bg)">

      {/* LEFT: BRANDING PANEL */}
      <div className="relative md:w-[52%] bg-gradient-to-br from-[#211c2b] via-[#352746] to-[#51416b] dark:from-[#100e15] dark:via-[#1b1723] dark:to-[#30243e] text-white p-8 md:p-12 lg:p-14 flex flex-col justify-between overflow-hidden min-h-[300px]">

        {/* Decorative Background */}
        <div className="absolute -right-16 -top-16 w-72 h-72 bg-(--primary)/15 rounded-full blur-2xl pointer-events-none" />

        <div className="absolute -left-16 -bottom-24 w-80 h-80 bg-(--accent)/10 rounded-full blur-2xl pointer-events-none" />

        <div className="absolute right-0 bottom-0 w-72 h-72 opacity-[0.06] pointer-events-none">
          <div className="absolute inset-0 border border-white rounded-full scale-75" />
          <div className="absolute inset-0 border border-white rounded-full scale-50" />
          <div className="absolute inset-0 border border-white rounded-full scale-25" />
        </div>

        {/* Branding */}
        <div className="relative z-10">

          <div className="flex items-center gap-3 mb-8">

            <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center flex-shrink-0 shadow-lg">
              <span className="text-white font-bold text-xl">
                सु
              </span>
            </div>

            <div>
              <div className="text-[10px] font-semibold text-white/50 uppercase tracking-[0.2em]">
                {t('common.govOfRaj')}
              </div>

              <div className="font-bold text-base text-white tracking-tight">
                Suraksha.AI Platform
              </div>
            </div>

          </div>

          {/* Language Toggle */}
          <button
            type="button"
            onClick={toggleLanguage}
            className="inline-flex items-center gap-2 bg-white/10 border border-white/15 rounded-full px-4 py-2 text-xs font-semibold text-white/80 hover:bg-white/15 hover:border-white/30 transition-all mb-9"
          >
            <Globe className="w-3.5 h-3.5" />

            {language === 'en'
              ? 'हिन्दी में देखें'
              : 'View in English'}
          </button>

          <h1 className="text-[30px] text-white md:text-[36px] lg:text-[40px] font-bold leading-[1.2] mb-4 tracking-tight">
            {t('auth.cyberSecurityHub')}
          </h1>

          <p className="text-sm text-white/65 leading-relaxed max-w-md">
            {t('auth.authSubtitle')}
          </p>

          {/* Gold Accent */}
          <div className="w-16 h-1 rounded-full bg-(--accent) mt-6" />

        </div>

        {/* Features */}
        <div className="relative z-10 space-y-5 mt-10">

          {features.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="flex gap-4 items-start group"
            >

              <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center flex-shrink-0 group-hover:bg-white/15 group-hover:border-white/20 transition-all">
                <Icon className="w-[18px] h-[18px] text-[#c6a76b]" />
              </div>

              <div className="pt-0.5">
                <p className="text-sm font-bold text-white">
                  {title}
                </p>

                <p className="text-xs text-white/55 leading-relaxed mt-1">
                  {desc}
                </p>
              </div>

            </div>
          ))}

        </div>

        {/* Branding Footer */}
        <div className="relative z-10 mt-10 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">

          <div className="flex items-center gap-2 text-[11px] text-white/45">

            <svg
              className="w-5 h-3 flex-shrink-0 rounded-sm"
              viewBox="0 0 30 20"
              aria-label="Indian flag"
            >
              <rect width="30" height="20" fill="#138808" />
              <rect width="30" height="13.333" fill="#ffffff" />
              <rect width="30" height="6.667" fill="#FF9933" />

              <circle
                cx="15"
                cy="10"
                r="2"
                fill="none"
                stroke="#000080"
                strokeWidth="0.3"
              />

              <circle cx="15" cy="10" r="0.4" fill="#000080" />

              <line x1="15" y1="8" x2="15" y2="12" stroke="#000080" strokeWidth="0.15" />
              <line x1="13" y1="10" x2="17" y2="10" stroke="#000080" strokeWidth="0.15" />
              <line x1="13.6" y1="8.6" x2="16.4" y2="11.4" stroke="#000080" strokeWidth="0.15" />
              <line x1="13.6" y1="11.4" x2="16.4" y2="8.6" stroke="#000080" strokeWidth="0.15" />
            </svg>

            {t('auth.copyright')} {t('auth.officialConsole')}

          </div>

          <Link
            to="/"
            className="text-[11px] text-white/50 hover:text-white flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {t('auth.returnHome')}
          </Link>

        </div>

      </div>

      {/* RIGHT: AUTHENTICATION PANEL */}
      <div className="flex-1 flex flex-col items-center justify-center px-5 py-10 sm:p-8 md:p-10 lg:p-14 bg-(--app-bg) min-h-screen">

        {/* Accessibility Bar */}
        <div className="w-full max-w-md mb-7">

          <div className="flex items-center justify-between gap-3 pb-4 border-b border-(--border)">

            <div className="flex items-center gap-2.5">

              <div className="w-8 h-8 rounded-lg bg-(--primary-soft) flex items-center justify-center">
                <Shield className="w-4 h-4 text-(--primary)" />
              </div>

              <span className="text-xs font-bold text-(--text-secondary)">
                {isRegisterInitial
                  ? 'Secure Registration'
                  : 'Secure Login'}
              </span>

            </div>

            <button
              type="button"
              onClick={toggleLanguage}
              className="flex items-center gap-1.5 text-xs font-semibold text-(--text-muted) hover:text-(--primary) transition-colors"
            >
              <Globe className="w-3.5 h-3.5" />

              {language === 'en'
                ? 'हिन्दी'
                : 'English'}
            </button>

          </div>

        </div>


        {/* Clerk Authentication Card */}
        <div className="w-full max-w-md rounded-2xl p-5 sm:p-7 md:p-8">

          {isRegisterInitial ? (
            <SignUp
              appearance={clerkAppearance}
              forceRedirectUrl="/dashboard"
            />
          ) : (
            <SignIn
              appearance={clerkAppearance}
              forceRedirectUrl="/dashboard"
            />
          )}

        </div>


        {/* Footer */}
        <p className="mt-8 text-[11px] text-(--text-muted) text-center max-w-xs leading-relaxed">
          {t('auth.copyright')} {t('common.privacyPolicy')} · {t('common.termsOfUse')}
        </p>

      </div>

    </div>
  );
}
