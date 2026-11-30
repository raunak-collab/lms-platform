
import { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Plus,
  Play,
  CheckCircle,
  Bookmark,
  MessageSquare,
  Award,
  Clock,
  Trash2,
  BookOpen,
  Sparkles,
  Send,
  StickyNote,
  ListVideo,
  Circle,
  ArrowUpRight,
  GraduationCap,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { api, useStore } from '../store/useStore';
import CustomPlayer from '../components/CustomPlayer';
import { useTranslation } from '../utils/translations';

const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: [0.25, 0.8, 0.25, 1] },
  },
};

// const stagger = {
//   hidden: {},
//   visible: { transition: { staggerChildren: 0.06 } },
// };

function TabButton({ tab, activeTab, onClick }) {
  const Icon = tab.icon;
  const active = activeTab === tab.id;

  return (
    <button
      type="button"
      onClick={() => onClick(tab.id)}
      className={`
        relative flex shrink-0 items-center gap-2 px-4 py-3.5
        text-xs font-semibold transition-colors
        ${active
          ? 'text-[var(--primary)]'
          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
        }
      `}
    >
      <Icon className="h-4 w-4" />
      {tab.label}

      {active && (
        <motion.span
          layoutId="video-active-tab"
          className="absolute bottom-0 left-3 right-3 h-0.5 rounded-full bg-[var(--primary)]"
        />
      )}
    </button>
  );
}

function SectionCard({ children, className = '' }) {
  return (
    <section
      className={`overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-card)] ${className}`}
    >
      {children}
    </section>
  );
}

export default function VideoPlayer() {
  const { id } = useParams();
  const { user, addToast } = useStore();
  const { t } = useTranslation();

  const [loading, setLoading] = useState(true);
  const [videoData, setVideoData] = useState(null);

  const [activeTab, setActiveTab] = useState('summary');
  const [newComment, setNewComment] = useState('');
  const [note, setNote] = useState('');
  // const [bookmarks, setBookmarks] = useState([]);
  // const [showCertificateModal, setShowCertificateModal] = useState(false);

  // const playerRef = useRef(null);

  useEffect(() => {
    const fetchVideoDetails = async () => {
      try {
        setLoading(true);

        const res = await api.get(`/videos/${id}`);

        setVideoData(res.data);
        setBookmarks(res.data.video.bookmarks || []);

        const savedNote = localStorage.getItem(`lms_note_${id}`) || '';
        setNote(savedNote);
      } catch (err) {
        console.error(err);
        addToast('Failed to load video details', 'danger');
      } finally {
        setLoading(false);
      }
    };

    fetchVideoDetails();
  }, [id]);

  const handleNoteChange = (e) => {
    const text = e.target.value;
    setNote(text);
    localStorage.setItem(`lms_note_${id}`, text);
  };

  const addBookmark = async () => {
    try {
      const activeSeconds = localStorage.getItem(`lms_last_sec_${id}`) || 0;
      const timestamp = parseFloat(activeSeconds);

      const res = await api.post('/videos/bookmarks', {
        videoId: id,
        timestamp,
      });

      setBookmarks([...bookmarks, res.data]);
      addToast('Bookmark saved successfully', 'success');
    } catch (err) {
      console.error(err);
      addToast('Failed to save bookmark', 'danger');
    }
  };

  const deleteBookmark = async (bId) => {
    try {
      await api.delete(`/videos/bookmarks/${bId}`);
      setBookmarks(bookmarks.filter(b => b.id !== bId));
      addToast('Bookmark removed', 'info');
    } catch (err) {
      console.error(err);
      addToast('Failed to remove bookmark', 'danger');
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      const res = await api.post('/videos/comments', {
        videoId: id,
        message: newComment,
      });

      setVideoData(prev => ({
        ...prev,
        video: {
          ...prev.video,
          comments: [res.data, ...prev.video.comments],
        },
      }));

      setNewComment('');
      addToast('Comment posted', 'success');
    } catch (err) {
      console.error(err);
      addToast('Failed to post comment', 'danger');
    }
  };

  const handleProgressUpdate = (progressData) => {
    localStorage.setItem(
      `lms_last_sec_${id}`,
      progressData.progress.currentTime
    );
  };

  const handleCompleted = () => {
    addToast(
      'Video lesson completed successfully! Head to the Certificates Center to take the assessment.',
      'success'
    );

    api.get(`/videos/${id}`).then(res => {
      setVideoData(prev => ({
        ...prev,
        video: {
          ...prev.video,
          progress: res.data.video.progress,
        },
      }));
    });
  };

  const formatTime = (seconds) => {
    const mm = Math.floor(seconds / 60);
    const ss = Math.floor(seconds % 60);
    return `${mm}:${ss.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-6 pb-12 animate-pulse xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          <div className="aspect-video rounded-2xl bg-[var(--surface-muted)]" />
          <div className="h-7 w-2/3 rounded-lg bg-[var(--surface-muted)]" />
          <div className="h-24 rounded-2xl bg-[var(--surface-muted)]" />
          <div className="h-48 rounded-2xl bg-[var(--surface-muted)]" />
        </div>
        <div className="h-[500px] rounded-2xl bg-[var(--surface-muted)]" />
      </div>
    );
  }

  const { video, relatedVideos = [] } = videoData || {};

  if (!video) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
        <BookOpen className="mb-4 h-10 w-10 text-[var(--text-muted)]" />
        <h2 className="text-lg font-bold text-[var(--text-primary)]">
          Video unavailable
        </h2>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          We could not find this learning resource.
        </p>
        <Link
          to="/library"
          className="mt-5 rounded-xl bg-[var(--primary)] px-5 py-2.5 text-xs font-bold text-white"
        >
          Back to Library
        </Link>
      </div>
    );
  }

  const lessons = [video, ...relatedVideos].sort((a, b) => a.id - b.id);
  const completedCount = lessons.filter(l => l.progress?.completed).length;
  const courseProgress = Math.round(
    (completedCount / lessons.length) * 100 || 0
  );

  const tabs = [
    { id: 'summary', label: t('video.aiSummaryTab'), icon: Sparkles },
    { id: 'notes', label: t('video.myNotesTab'), icon: StickyNote },
    { id: 'bookmarks', label: t('video.checkpointsTab'), icon: Bookmark },
    { id: 'comments', label: t('video.discussionTab'), icon: MessageSquare },
  ];

  const getAISummary = (title) => (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            {t('video.aiSummary')}
          </h3>
          <p className="text-[10px] text-[var(--text-muted)]">
            Learning overview and key takeaways
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {[
          [t('video.scope'), t('video.scopeDesc'), `"${title}"`],
          [t('video.techCore'), t('video.techCoreDesc')],
          [t('video.qualityNotice'), t('video.qualityNoticeDesc')],
          [t('video.milestone'), t('video.milestoneDesc')],
        ].map(([heading, description, extra], index) => (
          <div
            key={index}
            className="flex gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-3.5"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[var(--primary-soft)] text-[10px] font-bold text-[var(--primary)]">
              {index + 1}
            </span>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">{heading}</strong>{' '}
              {description} {extra && <em>{extra}</em>}
            </p>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-6 pb-12">

      {/* Breadcrumb */}
      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]"
      >
        <Link to="/library" className="transition-colors hover:text-[var(--primary)]">
          {t('nav.courses')}
        </Link>
        <span>/</span>
        <span className="max-w-[250px] truncate font-semibold text-[var(--text-primary)]">
          {video.title}
        </span>
      </motion.div>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">

        {/* Main learning area */}
        <div className="min-w-0 space-y-5 xl:col-span-2">

          {/* Player */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="overflow-hidden rounded-2xl border border-[var(--border)] bg-black shadow-[var(--shadow-elevated)]"
          >
            <CustomPlayer
              video={video}
              onProgressUpdate={handleProgressUpdate}
              onCompleted={handleCompleted}
            />
          </motion.div>

          {/* Video information */}
          <motion.section
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)] sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-[var(--primary)]/20 bg-[var(--primary-soft)] px-3 py-1 text-[10px] font-bold text-[var(--primary)]">
                  {video.category}
                </span>

                <span className="rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-1 text-[10px] font-bold text-[var(--text-secondary)]">
                  {video.difficulty}
                </span>

                {video.progress?.completed && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-[10px] font-bold text-emerald-500">
                    <CheckCircle className="h-3 w-3" />
                    Completed
                  </span>
                )}
              </div>

              {video.progress?.completed && (
                <Link
                  to="/certificates"
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-3.5 py-2.5 text-[10px] font-bold text-white transition-all hover:brightness-110"
                >
                  <Award className="h-3.5 w-3.5" />
                  Certificates Center
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              )}
            </div>

            <h1 className="mt-4 text-xl font-bold leading-tight tracking-tight text-[var(--text-primary)] sm:text-2xl">
              {video.title}
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
              {video.description}
            </p>
          </motion.section>

          {/* Learning tools */}
          <SectionCard>
            <div className="flex items-center gap-1 overflow-x-auto border-b border-[var(--border)] px-2 scrollbar-none sm:px-3">
              {tabs.map(tab => (
                <TabButton
                  key={tab.id}
                  tab={tab}
                  activeTab={activeTab}
                  onClick={setActiveTab}
                />
              ))}
            </div>

            <div className="min-h-[250px] p-5 sm:p-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 7 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.18 }}
                >
                  {activeTab === 'summary' && getAISummary(video.title)}

                  {activeTab === 'notes' && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
                            <StickyNote className="h-4 w-4" />
                          </div>
                          <div>
                            <h3 className="text-sm font-bold text-[var(--text-primary)]">
                              {t('video.myNotesTab')}
                            </h3>
                            <p className="text-[10px] text-[var(--text-muted)]">
                              {t('video.autoSaved')}
                            </p>
                          </div>
                        </div>
                        <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-500">
                          Auto-saved
                        </span>
                      </div>

                      <textarea
                        placeholder={t('video.notesPlaceholder')}
                        value={note}
                        onChange={handleNoteChange}
                        className="min-h-[180px] w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4 text-sm leading-relaxed text-[var(--text-primary)] outline-none transition-all placeholder:text-[var(--text-muted)] focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/15"
                      />
                    </div>
                  )}

                  {activeTab === 'bookmarks' && (
                    <div className="space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
                            <Bookmark className="h-4 w-4" />
                          </div>
                          <div>
                            <h3 className="text-sm font-bold text-[var(--text-primary)]">
                              {t('video.bookmarkDossier')}
                            </h3>
                            <p className="text-[10px] text-[var(--text-muted)]">
                              {bookmarks.length} saved checkpoints
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={addBookmark}
                          className="inline-flex items-center gap-2 rounded-xl bg-[var(--primary)] px-3.5 py-2.5 text-[10px] font-bold text-white transition-all hover:brightness-110 active:scale-95"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          {t('video.logCurrentTime')}
                        </button>
                      </div>

                      {bookmarks.length > 0 ? (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          {bookmarks.map(b => (
                            <div
                              key={b.id}
                              className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-3.5 transition-colors hover:border-[var(--primary)]/40"
                            >
                              <div className="flex items-center gap-2.5">
                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--primary-soft)] text-[var(--primary)]">
                                  <Play className="h-3.5 w-3.5" />
                                </div>
                                <div>
                                  <p className="text-[10px] text-[var(--text-muted)]">
                                    {t('video.timestamp')}
                                  </p>
                                  <p className="text-xs font-bold text-[var(--text-primary)]">
                                    {formatTime(b.timestamp)}
                                  </p>
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() => deleteBookmark(b.id)}
                                aria-label={t('video.delete')}
                                className="rounded-lg p-2 text-[var(--text-muted)] transition-colors hover:bg-rose-500/10 hover:text-rose-500"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="rounded-xl border border-dashed border-[var(--border)] py-10 text-center">
                          <Bookmark className="mx-auto mb-3 h-7 w-7 text-[var(--text-muted)]" />
                          <p className="text-xs text-[var(--text-secondary)]">
                            {t('video.noCheckpoints')}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === 'comments' && (
                    <div className="space-y-5">
                      <div className="flex items-center gap-2">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
                          <MessageSquare className="h-4 w-4" />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-[var(--text-primary)]">
                            {t('video.discussionTab')}
                          </h3>
                          <p className="text-[10px] text-[var(--text-muted)]">
                            {video.comments?.length || 0} contributions
                          </p>
                        </div>
                      </div>

                      <form onSubmit={handleCommentSubmit} className="flex flex-col gap-2 sm:flex-row">
                        <input
                          type="text"
                          placeholder={t('video.commentPlaceholder')}
                          value={newComment}
                          onChange={e => setNewComment(e.target.value)}
                          className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-3 text-xs text-[var(--text-primary)] outline-none transition-all placeholder:text-[var(--text-muted)] focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/15"
                        />
                        <button
                          type="submit"
                          disabled={!newComment.trim()}
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-5 py-3 text-xs font-bold text-white transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Send className="h-3.5 w-3.5" />
                          {t('video.submit')}
                        </button>
                      </form>

                      <div className="max-h-[320px] space-y-3 overflow-y-auto pr-1">
                        {video.comments?.length > 0 ? (
                          video.comments.map(comm => (
                            <div
                              key={comm.id}
                              className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-bold text-[var(--text-primary)]">
                                  {comm.user.name}
                                </span>
                                <span className="text-[10px] text-[var(--text-muted)]">
                                  {new Date(comm.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                              <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                                {comm.message}
                              </p>
                            </div>
                          ))
                        ) : (
                          <div className="rounded-xl border border-dashed border-[var(--border)] py-10 text-center">
                            <MessageSquare className="mx-auto mb-3 h-7 w-7 text-[var(--text-muted)]" />
                            <p className="text-xs text-[var(--text-secondary)]">
                              {t('video.noInquiries')}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </SectionCard>
        </div>

        {/* Curriculum sidebar */}
        <motion.aside
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="space-y-5 xl:sticky xl:top-6"
        >
          <SectionCard>
            {/* Curriculum heading */}
            <div className="border-b border-[var(--border)] p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
                  <ListVideo className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[var(--text-primary)]">
                    {t('video.curriculum')}
                  </h2>
                  <p className="text-[10px] text-[var(--text-muted)]">
                    {lessons.length} learning resources
                  </p>
                </div>
              </div>

              {/* Progress */}
              <div className="mt-5 space-y-2">
                <div className="flex items-center justify-between text-[10px] font-semibold">
                  <span className="text-[var(--text-secondary)]">
                    {t('video.completion')}
                  </span>
                  <span className="tabular-nums text-[var(--primary)]">
                    {courseProgress}%
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-muted)]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${courseProgress}%` }}
                    transition={{ duration: 0.8 }}
                    className="h-full rounded-full bg-[var(--primary)]"
                  />
                </div>

                <p className="text-[10px] text-[var(--text-muted)]">
                  {completedCount} of {lessons.length} lessons completed
                </p>
              </div>
            </div>

            {/* Lesson list */}
            <div className="max-h-[650px] space-y-2 overflow-y-auto p-3">
              {lessons.map((item, index) => {
                const isActive = item.id === video.id;
                const isCompleted = item.progress?.completed;

                return (
                  <Link
                    key={item.id}
                    to={`/video/${item.id}`}
                    className={`
                      group flex items-center gap-3 rounded-xl border p-3
                      transition-all duration-200
                      ${isActive
                        ? 'border-[var(--primary)]/40 bg-[var(--primary-soft)]'
                        : 'border-transparent hover:border-[var(--border)] hover:bg-[var(--surface-muted)]'
                      }
                    `}
                  >
                    <div className={`
                      flex h-9 w-9 shrink-0 items-center justify-center rounded-xl
                      ${isActive
                        ? 'bg-[var(--primary)] text-white'
                        : isCompleted
                          ? 'bg-emerald-500/10 text-emerald-500'
                          : 'bg-[var(--surface-muted)] text-[var(--text-muted)]'
                      }
                    `}>
                      {isActive ? (
                        <Play className="ml-0.5 h-4 w-4 fill-current" />
                      ) : isCompleted ? (
                        <CheckCircle className="h-4 w-4" />
                      ) : (
                        <Circle className="h-4 w-4" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className={`line-clamp-2 text-xs font-semibold leading-snug ${
                        isActive
                          ? 'text-[var(--primary)]'
                          : 'text-[var(--text-primary)]'
                      }`}>
                        {item.title}
                      </p>

                      <div className="mt-1 flex items-center gap-1.5 text-[10px] text-[var(--text-muted)]">
                        <span>Lesson {index + 1}</span>
                        <span>·</span>
                        <Clock className="h-3 w-3" />
                        {formatTime(item.duration)}
                      </div>
                    </div>

                    {isActive && (
                      <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--primary)]" />
                    )}
                  </Link>
                );
              })}
            </div>
          </SectionCard>

          {/* Learning tip */}
          <div className="rounded-2xl border border-[var(--primary)]/20 bg-[var(--primary-soft)] p-4">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-[var(--primary)]" />
              <h3 className="text-xs font-bold text-[var(--text-primary)]">
                Learning tip
              </h3>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-[var(--text-secondary)]">
              Use your notes and bookmarks to keep track of important concepts as you learn.
            </p>
          </div>
        </motion.aside>
      </div>
    </div>
  );
}
