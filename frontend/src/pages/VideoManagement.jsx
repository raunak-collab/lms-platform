import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Database, Plus, Edit2, Trash2, Eye, UploadCloud, Film,
  ImageIcon, Check, X, Search, BookOpen, Clock3, Layers3,
  AlertCircle, Loader2, FileVideo2,
  CheckSquare, Sparkles
} from 'lucide-react';
import { api, useStore } from '../store/useStore';
import Dropdown from '../components/common/Dropdown.jsx';

const inputClass =
  'w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none transition focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/15';

const labelClass =
  'mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]';

const cardClass =
  'rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-card)]';

const getDifficultyStyle = (difficulty) => {
  const value = difficulty?.toLowerCase();

  if (value === 'beginner') {
    return 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20';
  }

  if (value === 'intermediate') {
    return 'bg-amber-500/10 text-amber-600 border-amber-500/20';
  }

  return 'bg-violet-500/10 text-violet-600 border-violet-500/20';
};

const getCategoryName = (category) => {
  if (typeof category === 'string') return category;
  return category?.name || '';
};

const StatCard = ({ icon: Icon, label, value, description }) => (
  <div className={`${cardClass} p-4 sm:p-5`}>
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs font-medium text-[var(--text-secondary)]">{label}</p>
        <p className="mt-2 text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          {value}
        </p>
        <p className="mt-1 text-[11px] text-[var(--text-muted)]">{description}</p>
      </div>
      <div className="rounded-xl bg-[var(--primary)]/10 p-2.5 text-[var(--primary)]">
        <Icon size={19} />
      </div>
    </div>
  </div>
);

export default function VideoManagement() {
  const { addToast } = useStore();

  const [videos, setVideos] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showUploadForm, setShowUploadForm] = useState(false);
  const [editingVideo, setEditingVideo] = useState(null);

  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkCategory, setBulkCategory] = useState('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [difficulty, setDifficulty] = useState('Beginner');
  const [videoUrl, setVideoUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [duration, setDuration] = useState('600');
  const [tags, setTags] = useState('');
  const [estimatedTime, setEstimatedTime] = useState('10 mins');

  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterDifficulty, setFilterDifficulty] = useState('all');

  const [saving, setSaving] = useState(false);

  const fileInputRef = useRef(null);

  const fetchVideos = async () => {
    try {
      setLoading(true);
      const res = await api.get('/videos');
      setVideos(res.data);

      const resCat = await api.get('/videos/categories');
      setCategories(
        Array.isArray(resCat.data) ? resCat.data : []
      );
    } catch (err) {
      console.error(err);
      addToast('Failed to load courses inventory', 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setCategory('');
    setDifficulty('Beginner');
    setVideoUrl('');
    setThumbnailUrl('');
    setDuration('600');
    setTags('');
    setEstimatedTime('10 mins');
    setUploadProgress(0);
    setUploading(false);
    setEditingVideo(null);
  };

  const handleEditClick = (video) => {
    setEditingVideo(video);
    setTitle(video.title);
    setDescription(video.description);
    setCategory(video.category);
    setDifficulty(video.difficulty);
    setVideoUrl(video.videoUrl);
    setThumbnailUrl(video.thumbnailUrl);
    setDuration(video.duration.toString());
    setTags(video.tags || '');
    setEstimatedTime(video.estimatedTime || '');
    setShowUploadForm(true);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleRealUpload(e.dataTransfer.files[0]);
    }
  };

  const handleZoneClick = () => {
    if (uploading) return;
    fileInputRef.current?.click();
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleRealUpload(e.target.files[0]);
    }
  };

  const handleRealUpload = async (file) => {
    setUploading(true);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append('video', file);

    try {
      const res = await api.post('/videos/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setUploadProgress(percentCompleted);
        },
      });

      const { videoUrl, thumbnailUrl, duration } = res.data;

      setVideoUrl(videoUrl);
      setThumbnailUrl(thumbnailUrl);
      setDuration(duration.toString());
      setEstimatedTime(`${Math.ceil(duration / 60)} mins`);

      addToast('Video uploaded to Cloudinary successfully', 'success');
    } catch (err) {
      console.error(err);
      const errorMsg =
        err.response?.data?.error || 'Failed to upload video to Cloudinary';
      addToast(errorMsg, 'danger');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (uploading || saving) return;

    if (!title || !description || !category || !videoUrl || !thumbnailUrl) {
      addToast('Please fill in all mandatory fields', 'danger');
      return;
    }

    try {
      setSaving(true);

      const payload = {
        title,
        description,
        category,
        videoUrl,
        thumbnailUrl,
        duration: parseInt(duration),
        difficulty,
        tags,
        estimatedTime:
          estimatedTime || `${Math.ceil(parseInt(duration) / 60)} mins`,
      };

      if (editingVideo) {
        await api.put(`/videos/${editingVideo.id}`, payload);
        addToast('Video updated successfully', 'success');
      } else {
        await api.post('/videos', payload);
        addToast('Video uploaded successfully', 'success');
      }

      resetForm();
      setShowUploadForm(false);
      fetchVideos();
    } catch (err) {
      console.error(err);
      addToast('Operation failed', 'danger');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (videoId) => {
    if (!window.confirm('Are you sure you want to delete this course?')) return;

    try {
      await api.delete(`/videos/${videoId}`);
      addToast('Video deleted successfully', 'info');
      fetchVideos();
    } catch (err) {
      console.error(err);
      addToast('Failed to delete video', 'danger');
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === videos.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(videos.map((v) => v.id));
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;

    if (
      !window.confirm(
        `Are you sure you want to delete the ${selectedIds.length} selected videos?`
      )
    ) return;

    try {
      for (const id of selectedIds) {
        await api.delete(`/videos/${id}`);
      }

      addToast('Bulk delete successfully processed', 'info');
      setSelectedIds([]);
      fetchVideos();
    } catch (err) {
      console.error(err);
      addToast('Bulk operation failed', 'danger');
    }
  };

  const handleBulkCategoryChange = async () => {
    if (selectedIds.length === 0 || !bulkCategory) return;

    try {
      for (const id of selectedIds) {
        await api.put(`/videos/${id}`, { category: bulkCategory });
      }

      addToast('Categories updated successfully', 'success');
      setSelectedIds([]);
      setBulkCategory('');
      fetchVideos();
    } catch (err) {
      console.error(err);
      addToast('Bulk category update failed', 'danger');
    }
  };

  const filteredVideos = videos.filter((video) => {
    const matchesSearch =
      video.title?.toLowerCase().includes(search.toLowerCase()) ||
      video.description?.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      filterCategory === 'all' || getCategoryName(video.category) === filterCategory;

    const matchesDifficulty =
      filterDifficulty === 'all' || video.difficulty === filterDifficulty;

    return matchesSearch && matchesCategory && matchesDifficulty;
  });

  const totalVideos = videos.length;
  const aiVideos = videos.filter(
    (v) => v.category === 'Artificial Intelligence'
  ).length;
  const cyberVideos = videos.filter(
    (v) => v.category === 'Cybersecurity'
  ).length;

  const allVisibleSelected =
    filteredVideos.length > 0 &&
    filteredVideos.every((v) => selectedIds.includes(v.id));

  const formatDuration = (seconds) => {
    if (!seconds || Number.isNaN(Number(seconds))) return '--';
    const mins = Math.floor(Number(seconds) / 60);
    const secs = Number(seconds) % 60;
    return `${mins}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-[var(--text-muted)]">
            <Database size={14} />
            <span>Administration</span>
            <span>/</span>
            <span className="text-[var(--primary)]">Course Management</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Course Management
          </h1>

          <p className="mt-1.5 max-w-2xl text-sm text-[var(--text-secondary)]">
            Manage learning content, organize course categories and maintain
            your video library.
          </p>
        </div>

        <button
          onClick={() => {
            resetForm();
            setShowUploadForm(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-[var(--primary)]/20 transition hover:brightness-110 active:scale-[0.98]"
        >
          <Plus size={17} />
          Add New Course
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          icon={Film}
          label="Total Courses"
          value={totalVideos}
          description="All registered video lessons"
        />
        <StatCard
          icon={Sparkles}
          label="Artificial Intelligence"
          value={aiVideos}
          description="AI learning content"
        />
        <StatCard
          icon={Database}
          label="Cybersecurity"
          value={cyberVideos}
          description="Security learning content"
        />
      </div>

      {/* Bulk actions */}
      <AnimatePresence>
        {selectedIds.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex flex-col gap-3 rounded-2xl border border-[var(--primary)]/25 bg-[var(--primary)]/5 p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-[var(--primary)]/10 p-2 text-[var(--primary)]">
                <CheckSquare size={17} />
              </div>
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {selectedIds.length} courses selected
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Choose a bulk action to manage selected courses.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="flex gap-2">
                <Dropdown
                  value={bulkCategory}
                  onChange={setBulkCategory}
                  placeholder="Move to category..."
                  options={[
                    'Artificial Intelligence',
                    'Cybersecurity',
                  ]}
                  containerClassName="sm:w-52"
                />

                <button
                  onClick={handleBulkCategoryChange}
                  disabled={!bulkCategory}
                  className="rounded-xl bg-(--primary) px-4 py-2 text-xs font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Apply
                </button>
              </div>

              <button
                onClick={handleBulkDelete}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-2 text-xs font-semibold text-red-500 transition hover:bg-red-500/15"
              >
                <Trash2 size={14} />
                Delete Selected
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Course inventory */}
      <section className={`${cardClass} overflow-hidden`}>
        <div className="flex flex-col gap-4 border-b border-[var(--border)] p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-[var(--primary)]/10 p-2 text-[var(--primary)]">
                <BookOpen size={17} />
              </div>
              <h2 className="font-semibold text-[var(--text-primary)]">
                Course Inventory
              </h2>
              <span className="rounded-full bg-[var(--surface-muted)] px-2.5 py-1 text-[10px] font-semibold text-[var(--text-secondary)]">
                {filteredVideos.length} records
              </span>
            </div>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              View and manage all registered learning resources.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <div className="relative sm:col-span-1">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
              />
              <input
                type="text"
                placeholder="Search courses..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className={`${inputClass} pl-9`}
              />
            </div>
            <Dropdown
              value={filterCategory}
              onChange={setFilterCategory}
              placeholder="All categories"
              options={[
                { value: 'all', label: 'All categories' },
                ...categories,
              ]}
            />

            <Dropdown
              value={filterDifficulty}
              onChange={setFilterDifficulty}
              placeholder="All Levels"
              options={[
                { value: 'all', label: 'All levels' },
                'Beginner', 'Intermediate', 'Advanced'
              ]}
            />

          </div>
        </div>

        {loading ? (
          <div className="space-y-3 p-5">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="flex animate-pulse items-center gap-4 rounded-xl bg-[var(--surface-muted)] p-4"
              >
                <div className="h-12 w-20 rounded-lg bg-[var(--border)]" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-1/3 rounded bg-[var(--border)]" />
                  <div className="h-2.5 w-1/2 rounded bg-[var(--border)]" />
                </div>
                <div className="h-8 w-20 rounded-lg bg-[var(--border)]" />
              </div>
            ))}
          </div>
        ) : filteredVideos.length > 0 ? (
          <>
            <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3 sm:px-5">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
                <input
                  type="checkbox"
                  checked={allVisibleSelected}
                  onChange={() => {
                    if (allVisibleSelected) {
                      setSelectedIds((prev) =>
                        prev.filter((id) => !filteredVideos.some((v) => v.id === id))
                      );
                    } else {
                      setSelectedIds((prev) => [
                        ...new Set([...prev, ...filteredVideos.map((v) => v.id)]),
                      ]);
                    }
                  }}
                  className="h-4 w-4 rounded accent-[var(--primary)]"
                />
                Select visible courses
              </label>
              <span className="text-[11px] text-[var(--text-muted)]">
                {videos.length} total courses
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left">
                <thead>
                  <tr className="bg-[var(--surface-muted)] text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    <th className="w-12 px-5 py-3"></th>
                    <th className="px-4 py-3">Course</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Difficulty</th>
                    <th className="px-4 py-3">Duration</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[var(--border)]">
                  {filteredVideos.map((v, index) => (
                    <motion.tr
                      key={v.id}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(index * 0.025, 0.2) }}
                      className="group transition-colors hover:bg-[var(--surface-muted)]/70"
                    >
                      <td className="px-5 py-3.5">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(v.id)}
                          onChange={() => toggleSelect(v.id)}
                          className="h-4 w-4 rounded accent-[var(--primary)]"
                        />
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="relative h-12 w-20 shrink-0 overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface-muted)]">
                            {v.thumbnailUrl ? (
                              <img
                                src={v.thumbnailUrl}
                                alt={v.title}
                                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center text-[var(--text-muted)]">
                                <ImageIcon size={19} />
                              </div>
                            )}
                            <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 transition group-hover:opacity-100">
                              <Eye size={16} className="text-white" />
                            </div>
                          </div>

                          <div className="min-w-0">
                            <p className="max-w-xs truncate text-sm font-semibold text-[var(--text-primary)]">
                              {v.title}
                            </p>
                            <p className="mt-1 max-w-xs truncate text-xs text-[var(--text-muted)]">
                              {v.description}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <span className="inline-flex max-w-[180px] items-center gap-1.5 rounded-lg bg-[var(--primary)]/8 px-2.5 py-1.5 text-[11px] font-medium text-[var(--primary)]">
                          <Layers3 size={12} />
                          <span className="truncate">{getCategoryName(v.category)}</span>
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        <span className={`inline-flex rounded-lg border px-2.5 py-1 text-[10px] font-semibold ${getDifficultyStyle(v.difficulty)}`}>
                          {v.difficulty}
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                          <Clock3 size={13} />
                          {formatDuration(v.duration)}
                        </span>
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            to={`/video/${v.id}`}
                            title="Preview course"
                            className="rounded-lg border border-[var(--border)] p-2 text-[var(--text-secondary)] transition hover:border-[var(--primary)]/40 hover:bg-[var(--primary)]/10 hover:text-[var(--primary)]"
                          >
                            <Eye size={15} />
                          </Link>

                          <button
                            onClick={() => handleEditClick(v)}
                            title="Edit course"
                            className="rounded-lg border border-[var(--border)] p-2 text-[var(--text-secondary)] transition hover:border-[var(--primary)]/40 hover:bg-[var(--primary)]/10 hover:text-[var(--primary)]"
                          >
                            <Edit2 size={15} />
                          </button>

                          <button
                            onClick={() => handleDelete(v.id)}
                            title="Delete course"
                            className="rounded-lg border border-[var(--border)] p-2 text-red-500 transition hover:border-red-500/30 hover:bg-red-500/10"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center px-5 py-16 text-center">
            <div className="mb-4 rounded-2xl bg-[var(--primary)]/10 p-4 text-[var(--primary)]">
              <FileVideo2 size={30} />
            </div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              {videos.length === 0 ? 'No courses added yet' : 'No matching courses'}
            </h3>
            <p className="mt-1.5 max-w-sm text-sm text-[var(--text-secondary)]">
              {videos.length === 0
                ? 'Start building your learning library by adding your first video course.'
                : 'Try changing your search or filter to find the course you need.'}
            </p>

            {videos.length === 0 && (
              <button
                onClick={() => {
                  resetForm();
                  setShowUploadForm(true);
                }}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-xs font-semibold text-white transition hover:brightness-110"
              >
                <Plus size={15} />
                Add First Course
              </button>
            )}
          </div>
        )}
      </section>

      {/* Upload / edit drawer */}
      <AnimatePresence>
        {showUploadForm && (
          <motion.div
            className="fixed inset-0 z-[100] flex justify-end"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              className="absolute inset-0 bg-black/55 backdrop-blur-sm"
              onClick={() => setShowUploadForm(false)}
            />

            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              className="relative flex h-full w-full max-w-2xl flex-col border-l border-[var(--border)] bg-[var(--app-bg)] shadow-2xl"
            >
              {/* Drawer header */}
              <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] px-5 py-4 sm:px-7">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-[var(--primary)]/10 p-2.5 text-[var(--primary)]">
                    {editingVideo ? <Edit2 size={19} /> : <Plus size={19} />}
                  </div>
                  <div>
                    <h2 className="font-semibold text-[var(--text-primary)]">
                      {editingVideo ? 'Edit Course' : 'Add New Course'}
                    </h2>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                      {editingVideo
                        ? 'Update course details and learning content.'
                        : 'Add a new video to your learning library.'}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setShowUploadForm(false)}
                  className="rounded-xl border border-[var(--border)] p-2 text-[var(--text-secondary)] transition hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Drawer form */}
              <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7">
                <form
                  id="course-form"
                  onSubmit={handleSubmit}
                  className="space-y-5"
                >
                  {!editingVideo && (
                    <div
                      onDragEnter={handleDrag}
                      onDragOver={handleDrag}
                      onDragLeave={handleDrag}
                      onDrop={handleDrop}
                      onClick={handleZoneClick}
                      className={`relative flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed px-5 py-8 text-center transition ${dragActive
                        ? 'border-[var(--primary)] bg-[var(--primary)]/10'
                        : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--primary)]/50 hover:bg-[var(--primary)]/5'
                        } ${uploading ? 'cursor-wait' : ''}`}
                    >
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept="video/*"
                        className="hidden"
                      />

                      <div className="mb-3 rounded-2xl bg-[var(--primary)]/10 p-3.5 text-[var(--primary)]">
                        {uploading ? (
                          <Loader2 size={27} className="animate-spin" />
                        ) : (
                          <UploadCloud size={27} />
                        )}
                      </div>

                      <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                        {uploading ? 'Uploading your video...' : 'Upload video file'}
                      </h3>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        Drag and drop your video here, or click to browse
                      </p>
                      <p className="mt-2 text-[10px] text-[var(--text-muted)]">
                        Video will be uploaded to Cloudinary
                      </p>

                      {uploading && (
                        <div
                          className="mt-5 w-full max-w-xs space-y-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex justify-between text-xs font-semibold text-[var(--text-secondary)]">
                            <span>Uploading</span>
                            <span>{uploadProgress}%</span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-muted)]">
                            <div
                              className="h-full rounded-full bg-[var(--primary)] transition-all duration-300"
                              style={{ width: `${uploadProgress}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Video preview */}
                  {thumbnailUrl && (
                    <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
                      <div className="flex items-center gap-2 border-b border-[var(--border)] px-3 py-2">
                        <Check size={14} className="text-emerald-500" />
                        <span className="text-xs font-semibold text-[var(--text-primary)]">
                          Thumbnail ready
                        </span>
                      </div>
                      <img
                        src={thumbnailUrl}
                        alt="Video thumbnail preview"
                        className="h-36 w-full object-cover"
                      />
                    </div>
                  )}

                  <div className="space-y-4">
                    <div>
                      <label className={labelClass}>Course title *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Introduction to Generative AI"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Course description *</label>
                      <textarea
                        required
                        rows={4}
                        placeholder="Describe what learners will understand in this course..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className={`${inputClass} resize-y`}
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <Dropdown
                          label="Course Category"
                          value={category}
                          onChange={setCategory}
                          placeholder="Select category"
                          options={categories}
                        />
                      </div>

                      <div>
                        <Dropdown
                          label="Difficulty Level"
                          value={difficulty}
                          onChange={setDifficulty}
                          placeholder="Choose difficulty"
                          options={['Beginner', 'Intermediate', 'Advanced']}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelClass}>Video stream URL *</label>
                      <input
                        type="text"
                        required
                        placeholder="https://..."
                        value={videoUrl}
                        onChange={(e) => setVideoUrl(e.target.value)}
                        className={`${inputClass} font-mono text-xs`}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Thumbnail image URL *</label>
                      <input
                        type="text"
                        required
                        placeholder="https://..."
                        value={thumbnailUrl}
                        onChange={(e) => setThumbnailUrl(e.target.value)}
                        className={`${inputClass} font-mono text-xs`}
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>Duration (seconds) *</label>
                        <input
                          type="number"
                          required
                          placeholder="600"
                          value={duration}
                          onChange={(e) => setDuration(e.target.value)}
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>Duration label</label>
                        <input
                          type="text"
                          placeholder="10 mins"
                          value={estimatedTime}
                          onChange={(e) => setEstimatedTime(e.target.value)}
                          className={inputClass}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-3">
                    <div className="flex items-start gap-2">
                      <AlertCircle size={15} className="mt-0.5 shrink-0 text-[var(--text-muted)]" />
                      <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
                        Fields marked with * are required. Uploaded video and
                        thumbnail URLs are saved with the course details.
                      </p>
                    </div>
                  </div>
                </form>
              </div>

              {/* Drawer footer */}
              <div className="flex flex-col-reverse gap-2 border-t border-(--border) bg-(--surface) px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
                <button
                  type="button"
                  onClick={() => setShowUploadForm(false)}
                  className="rounded-xl border border-(--border) px-5 py-2.5 text-sm font-semibold text-(--text-secondary) transition hover:bg-(--surface-muted)"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  form="course-form"
                  disabled={uploading || saving}
                  className="inline-flex min-w-37.5 items-center justify-center gap-2 rounded-xl bg-(--primary) px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-(--primary)/20 transition-all duration-200 hover:brightness-110 active:scale-[0.98] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none"
                >
                  {uploading || saving ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      {uploading ? 'Uploading...' : 'Saving...'}
                    </>
                  ) : (
                    <>
                      <Check size={16} />
                      {editingVideo ? 'Save Changes' : 'Create Course'}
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
