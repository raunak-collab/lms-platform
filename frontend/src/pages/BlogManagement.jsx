import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Edit2,
  Trash2,
  Eye,
  Shield,
  X,
  BookOpen,
  Clock,
  FileText,
  Check,
  AlertTriangle,
  Search,
  ChevronLeft,
  ChevronRight,
  Filter,
  AlertCircle,
  Calendar,
  Sparkles,
  ArrowUpRight,
  Send,
  Save,
  Loader2,
  Image as ImageIcon,
  Layers3,
  RotateCcw,
  CheckCircle2,
  PenLine,
} from 'lucide-react';
import { api, useStore } from '../store/useStore';

const panelMotion = {
  hidden: { opacity: 0, x: 35 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.28, ease: 'easeOut' },
  },
  exit: {
    opacity: 0,
    x: 35,
    transition: { duration: 0.2 },
  },
};

const modalMotion = {
  hidden: { opacity: 0, scale: 0.96, y: 12 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.22, ease: 'easeOut' },
  },
  exit: {
    opacity: 0,
    scale: 0.97,
    y: 8,
    transition: { duration: 0.16 },
  },
};

const formatDate = (dateString) => {
  if (!dateString) return '-';

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) return '-';

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export default function BlogManagement() {
  const { addToast } = useStore();

  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingArticle, setEditingArticle] = useState(null);

  // Form fields
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('AI');
  const [summary, setSummary] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [content, setContent] = useState('');
  const [published, setPublished] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Search, filters, sorting and pagination
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);

  // Selection and dialogs
  const [selectedArticleIds, setSelectedArticleIds] = useState([]);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [previewArticle, setPreviewArticle] = useState(null);

  // Fetch articles
  const fetchArticles = async () => {
    try {
      setLoading(true);
      const res = await api.get('/articles');
      setArticles(res.data);
    } catch (err) {
      console.error(err);
      addToast('Failed to fetch articles roster', 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles();
  }, []);

  // Form helpers
  const resetForm = () => {
    setTitle('');
    setCategory('AI');
    setSummary('');
    setImageUrl('');
    setContent('');
    setPublished(true);
    setEditingArticle(null);
  };

  const handleEditClick = (article) => {
    setEditingArticle(article);
    setTitle(article.title);
    setCategory(article.category);
    setSummary(article.summary);
    setImageUrl(article.imageUrl || '');
    setContent(article.content);
    setPublished(article.published);
    setShowForm(true);
  };

  // Delete article
  const handleDelete = async (id) => {
    try {
      await api.delete(`/articles/${id}`);

      addToast('Article deleted successfully', 'success');
      setDeleteConfirmId(null);
      setSelectedArticleIds((prev) => prev.filter((x) => x !== id));

      fetchArticles();
    } catch (err) {
      console.error(err);
      addToast('Failed to delete the article', 'danger');
    }
  };

  // Publish / draft toggle
  const handleTogglePublish = async (article) => {
    try {
      const updatedStatus = !article.published;

      await api.put(`/articles/${article.id}`, {
        published: updatedStatus,
      });

      addToast(
        `Article ${updatedStatus ? 'published' : 'saved to drafts'} successfully`,
        'success'
      );

      fetchArticles();
    } catch (err) {
      console.error(err);
      addToast('Failed to change publication status', 'danger');
    }
  };

  // Bulk status change
  const handleBulkStatusChange = async (publishState) => {
    try {
      setSubmitting(true);

      await Promise.all(
        selectedArticleIds.map((id) =>
          api.put(`/articles/${id}`, { published: publishState })
        )
      );

      addToast(
        `Successfully ${publishState ? 'published' : 'saved to drafts'} ${selectedArticleIds.length} articles`,
        'success'
      );

      setSelectedArticleIds([]);
      fetchArticles();
    } catch (err) {
      console.error(err);
      addToast('Failed to update selected articles', 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  // Bulk delete
  const handleBulkDelete = async () => {
    try {
      setSubmitting(true);

      await Promise.all(
        selectedArticleIds.map((id) => api.delete(`/articles/${id}`))
      );

      addToast(
        `Successfully deleted ${selectedArticleIds.length} articles`,
        'success'
      );

      setSelectedArticleIds([]);
      setDeleteConfirmId(null);
      fetchArticles();
    } catch (err) {
      console.error(err);
      addToast('Failed to delete selected articles', 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  // Create / update article
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || !content.trim() || !summary.trim()) {
      addToast('Please fill in all required fields', 'danger');
      return;
    }

    if (submitting) return;

    setSubmitting(true);

    const payload = {
      title,
      category,
      summary,
      imageUrl: imageUrl.trim() || undefined,
      content,
      published,
    };

    try {
      if (editingArticle) {
        await api.put(`/articles/${editingArticle.id}`, payload);
        addToast('Article updated successfully', 'success');
      } else {
        await api.post('/articles', payload);
        addToast('Article published successfully', 'success');
      }

      resetForm();
      setShowForm(false);
      fetchArticles();
    } catch (err) {
      console.error(err);

      addToast(
        editingArticle
          ? 'Failed to update article'
          : 'Failed to publish article',
        'danger'
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Category badge styling
  const getCategoryBadgeClass = (cat) => {
    const value = cat ? cat.toLowerCase() : '';

    if (value.includes('ai') || value.includes('intelligence')) {
      return 'bg-(--primary)/10 text-(--primary) border-(--primary)/20';
    }

    if (value.includes('cyber') || value.includes('security')) {
      return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
    }

    return 'bg-(--accent)/10 text-(--accent) border-(--accent)/25';
  };

  // Filtering
  const filteredArticles = articles.filter((art) => {
    const articleTitle = (art.title || '').toLowerCase();
    const articleSummary = (art.summary || '').toLowerCase();
    const articleContent = (art.content || '').toLowerCase();
    const authorName = (art.author?.name || '').toLowerCase();
    const articleCategory = (art.category || '').toLowerCase();
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      articleTitle.includes(search) ||
      articleSummary.includes(search) ||
      articleContent.includes(search) ||
      authorName.includes(search);

    const matchesCategory =
      selectedCategory === 'All' ||
      articleCategory === selectedCategory.toLowerCase() ||
      (selectedCategory === 'AI' && articleCategory.includes('intelligence'));

    const matchesStatus =
      selectedStatus === 'All' ||
      (selectedStatus === 'Published' && art.published) ||
      (selectedStatus === 'Draft' && !art.published);

    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Sorting
  const sortedArticles = [...filteredArticles].sort((a, b) => {
    if (sortBy === 'newest') {
      return new Date(b.createdAt) - new Date(a.createdAt);
    }

    if (sortBy === 'oldest') {
      return new Date(a.createdAt) - new Date(b.createdAt);
    }

    if (sortBy === 'updated') {
      return (
        new Date(b.updatedAt || b.createdAt) -
        new Date(a.updatedAt || a.createdAt)
      );
    }

    if (sortBy === 'title-asc') {
      return (a.title || '').localeCompare(b.title || '');
    }

    if (sortBy === 'title-desc') {
      return (b.title || '').localeCompare(a.title || '');
    }

    return 0;
  });

  // Pagination
  const totalItems = sortedArticles.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedArticles = sortedArticles.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  // Selection
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedArticleIds(paginatedArticles.map((art) => art.id));
    } else {
      setSelectedArticleIds([]);
    }
  };

  const handleSelectRow = (id) => {
    setSelectedArticleIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  // Statistics
  const totalCount = articles.length;
  const publishedCount = articles.filter((a) => a.published).length;
  const draftCount = articles.filter((a) => !a.published).length;

  const categoryCount = (cat) =>
    cat === 'All'
      ? articles.length
      : articles.filter(
          (a) =>
            (a.category || '').toLowerCase() === cat.toLowerCase() ||
            (cat === 'AI' &&
              (a.category || '').toLowerCase().includes('intelligence'))
        ).length;

  const allCurrentPageSelected =
    paginatedArticles.length > 0 &&
    paginatedArticles.every((art) => selectedArticleIds.includes(art.id));

  return (
    <div className="space-y-7 pb-20 text-(--text-primary)">

      {/* Page Header */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl border border-(--border) bg-(--surface) p-6 sm:p-8 shadow-(--shadow-card)"
      >
        <div className="absolute -right-16 -top-24 h-64 w-64 rounded-full bg-(--primary)/10 blur-3xl" />
        <div className="absolute -bottom-24 right-1/3 h-48 w-48 rounded-full bg-(--accent)/10 blur-3xl" />

        <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-(--primary)/20 bg-(--primary)/10 px-3 py-1.5 text-xs font-semibold text-(--primary)">
              <Shield size={14} />
              Administration
              <span className="h-1 w-1 rounded-full bg-(--accent)" />
              Content Management
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Blog & Article Management
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-(--text-secondary)">
                Create, manage and publish educational articles, technical
                updates and learning resources for the Rajasthan State Network.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-(--text-muted)">
              <span className="inline-flex items-center gap-1.5">
                <BookOpen size={14} />
                {totalCount} total articles
              </span>
              <span className="h-1 w-1 rounded-full bg-(--border)" />
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} />
                {publishedCount} published
              </span>
              <span className="h-1 w-1 rounded-full bg-(--border)" />
              <span className="inline-flex items-center gap-1.5">
                <Clock size={14} />
                {draftCount} drafts
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-4">
            <div className="hidden h-24 w-24 items-center justify-center rounded-2xl border border-(--border) bg-(--surface-muted) p-3 sm:flex">
              <img
                src="/rajasthan_logo.png"
                alt="Rajasthan Government emblem"
                className="h-full w-full object-contain"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                resetForm();
                setShowForm(true);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-(--primary) px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-(--primary)/20 transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0"
            >
              <Plus size={17} />
              Write Article
            </button>
          </div>
        </div>
      </motion.section>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            label: 'Total Articles',
            value: totalCount,
            description: 'All content records',
            icon: BookOpen,
            accent: 'text-(--primary)',
            iconBg: 'bg-(--primary)/10',
          },
          {
            label: 'Published Articles',
            value: publishedCount,
            description: 'Visible to learners',
            icon: CheckCircle2,
            accent: 'text-emerald-500',
            iconBg: 'bg-emerald-500/10',
          },
          {
            label: 'Draft Bulletins',
            value: draftCount,
            description: 'Awaiting publication',
            icon: Clock,
            accent: 'text-(--accent)',
            iconBg: 'bg-(--accent)/10',
          },
        ].map((stat, index) => {
          const Icon = stat.icon;

          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.07 }}
              className="group rounded-2xl border border-(--border) bg-(--surface) p-5 shadow-(--shadow-card) transition-all duration-200 hover:-translate-y-1 hover:shadow-(--shadow-elevated)"
            >
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-(--text-secondary)">
                    {stat.label}
                  </p>
                  <p className="text-3xl font-bold tracking-tight tabular-nums">
                    {stat.value}
                  </p>
                  <p className="text-xs text-(--text-muted)">
                    {stat.description}
                  </p>
                </div>

                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.iconBg} ${stat.accent}`}
                >
                  <Icon size={21} />
                </div>
              </div>

              <div className="mt-5 h-1 overflow-hidden rounded-full bg-(--surface-muted)">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{
                    width:
                      totalCount > 0
                        ? `${(stat.value / totalCount) * 100}%`
                        : '0%',
                  }}
                  transition={{ duration: 0.7, delay: 0.2 }}
                  className={`h-full rounded-full ${
                    index === 0
                      ? 'bg-(--primary)'
                      : index === 1
                        ? 'bg-emerald-500'
                        : 'bg-(--accent)'
                  }`}
                />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Filters and Search */}
      <section className="space-y-4 rounded-2xl border border-(--border) bg-(--surface) p-4 shadow-(--shadow-card) sm:p-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          {/* Category tabs */}
          <div className="flex max-w-full items-center gap-1 overflow-x-auto rounded-xl bg-(--surface-muted) p-1">
            {['All', 'AI', 'Cybersecurity', 'General'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setCurrentPage(1);
                  setSelectedArticleIds([]);
                }}
                className={`flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all duration-200 ${
                  selectedCategory === cat
                    ? 'bg-(--surface) text-(--primary) shadow-sm'
                    : 'text-(--text-secondary) hover:text-(--text-primary)'
                }`}
              >
                {cat}
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                    selectedCategory === cat
                      ? 'bg-(--primary)/10 text-(--primary)'
                      : 'bg-(--surface) text-(--text-muted)'
                  }`}
                >
                  {categoryCount(cat)}
                </span>
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative w-full xl:max-w-sm">
            <Search
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-(--text-muted)"
            />
            <input
              type="text"
              placeholder="Search title, summary or author..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
                setSelectedArticleIds([]);
              }}
              className="w-full rounded-xl border border-(--border) bg-(--surface-muted) py-2.5 pl-10 pr-4 text-sm text-(--text-primary) outline-none transition-all placeholder:text-(--text-muted) focus:border-(--primary) focus:ring-4 focus:ring-(--primary)/10"
            />
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-(--border) pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-(--text-secondary)">
            <Filter size={15} className="text-(--primary)" />
            Refine results
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setCurrentPage(1);
                setSelectedArticleIds([]);
              }}
              className="min-w-36 rounded-xl border border-(--border) bg-(--surface-muted) px-3 py-2.5 text-xs font-medium text-(--text-primary) outline-none transition-all focus:border-(--primary) focus:ring-4 focus:ring-(--primary)/10"
            >
              <option value="All">All Statuses</option>
              <option value="Published">Published</option>
              <option value="Draft">Drafts</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="min-w-40 rounded-xl border border-(--border) bg-(--surface-muted) px-3 py-2.5 text-xs font-medium text-(--text-primary) outline-none transition-all focus:border-(--primary) focus:ring-4 focus:ring-(--primary)/10"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="updated">Recently Updated</option>
              <option value="title-asc">Title A-Z</option>
              <option value="title-desc">Title Z-A</option>
            </select>
          </div>
        </div>
      </section>

      {/* Article Directory */}
      <section className="overflow-hidden rounded-2xl border border-(--border) bg-(--surface) shadow-(--shadow-card)">
        <div className="flex flex-col gap-3 border-b border-(--border) p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-(--primary)/10 text-(--primary)">
                <Layers3 size={18} />
              </div>
              <div>
                <h2 className="text-sm font-bold">Article Directory</h2>
                <p className="mt-0.5 text-xs text-(--text-muted)">
                  Manage your educational content library
                </p>
              </div>
            </div>
          </div>

          <div className="text-xs text-(--text-muted)">
            {totalItems} {totalItems === 1 ? 'result' : 'results'} found
          </div>
        </div>

        {loading ? (
          <div className="space-y-4 p-6">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="flex animate-pulse items-center gap-4"
              >
                <div className="h-10 w-10 rounded-xl bg-(--surface-muted)" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-1/3 rounded bg-(--surface-muted)" />
                  <div className="h-2.5 w-2/3 rounded bg-(--surface-muted)" />
                </div>
                <div className="h-8 w-20 rounded-lg bg-(--surface-muted)" />
              </div>
            ))}
          </div>
        ) : paginatedArticles.length > 0 ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead>
                  <tr className="border-b border-(--border) bg-(--surface-muted)/70 text-[10px] font-bold uppercase tracking-wider text-(--text-muted)">
                    <th className="w-12 px-5 py-4 text-center">
                      <input
                        type="checkbox"
                        checked={allCurrentPageSelected}
                        onChange={handleSelectAll}
                        className="h-4 w-4 cursor-pointer rounded border-(--border) accent-(--primary)"
                      />
                    </th>
                    <th className="px-4 py-4">Article</th>
                    <th className="px-4 py-4">Category</th>
                    <th className="px-4 py-4">Author</th>
                    <th className="px-4 py-4">Created</th>
                    <th className="px-4 py-4 text-center">Status</th>
                    <th className="px-5 py-4 text-center">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-(--border)">
                  {paginatedArticles.map((art, index) => (
                    <motion.tr
                      key={art.id}
                      initial={{ opacity: 0, y: 7 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.035 }}
                      className={`group transition-colors hover:bg-(--surface-muted)/60 ${
                        selectedArticleIds.includes(art.id)
                          ? 'bg-(--primary)/5'
                          : ''
                      }`}
                    >
                      <td className="px-5 py-4 text-center">
                        <input
                          type="checkbox"
                          checked={selectedArticleIds.includes(art.id)}
                          onChange={() => handleSelectRow(art.id)}
                          className="h-4 w-4 cursor-pointer rounded border-(--border) accent-(--primary)"
                        />
                      </td>

                      <td className="max-w-sm px-4 py-4">
                        <button
                          type="button"
                          onClick={() => setPreviewArticle(art)}
                          className="block w-full text-left"
                        >
                          <p className="truncate text-sm font-semibold text-(--text-primary) transition-colors group-hover:text-(--primary)">
                            {art.title}
                          </p>
                          <p className="mt-1 line-clamp-1 text-xs text-(--text-muted)">
                            {art.summary}
                          </p>
                          <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-(--primary) opacity-0 transition-opacity group-hover:opacity-100">
                            Preview article <ArrowUpRight size={11} />
                          </span>
                        </button>
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-[10px] font-semibold ${getCategoryBadgeClass(art.category)}`}
                        >
                          {art.category}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-(--border) bg-(--surface-muted) text-xs font-bold text-(--primary)">
                            {(art.author?.name || 'DoIT&C').charAt(0)}
                          </div>
                          <span className="max-w-28 truncate text-xs font-medium text-(--text-secondary)">
                            {art.author?.name || 'DoIT&C Admin'}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <div className="inline-flex items-center gap-1.5 text-xs text-(--text-secondary)">
                          <Calendar
                            size={13}
                            className="text-(--text-muted)"
                          />
                          {formatDate(art.createdAt)}
                        </div>
                      </td>

                      <td className="px-4 py-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleTogglePublish(art)}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-bold transition-all hover:scale-[1.03] ${
                            art.published
                              ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-500'
                              : 'border-(--accent)/25 bg-(--accent)/10 text-(--accent)'
                          }`}
                          title="Click to change publication status"
                        >
                          {art.published ? (
                            <Check size={12} />
                          ) : (
                            <Clock size={12} />
                          )}
                          {art.published ? 'Published' : 'Draft'}
                        </button>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPreviewArticle(art)}
                            title="Preview article"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-(--border) bg-(--surface) text-(--text-secondary) transition-all hover:border-(--primary)/30 hover:bg-(--primary)/10 hover:text-(--primary)"
                          >
                            <Eye size={15} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleEditClick(art)}
                            title="Edit article"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-(--border) bg-(--surface) text-(--text-secondary) transition-all hover:border-(--primary)/30 hover:bg-(--primary)/10 hover:text-(--primary)"
                          >
                            <Edit2 size={14} />
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeleteConfirmId(art.id)}
                            title="Delete article"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-(--border) bg-(--surface) text-(--text-muted) transition-all hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-500"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex flex-col gap-3 border-t border-(--border) bg-(--surface) px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-(--text-muted)">
                  Showing{' '}
                  <span className="font-semibold text-(--text-primary)">
                    {startIndex + 1}
                  </span>{' '}
                  to{' '}
                  <span className="font-semibold text-(--text-primary)">
                    {Math.min(startIndex + itemsPerPage, totalItems)}
                  </span>{' '}
                  of{' '}
                  <span className="font-semibold text-(--text-primary)">
                    {totalItems}
                  </span>{' '}
                  articles
                </p>

                <div className="flex items-center justify-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentPage((prev) => Math.max(prev - 1, 1))
                    }
                    disabled={currentPage === 1}
                    className="inline-flex items-center gap-1 rounded-lg border border-(--border) px-3 py-2 text-xs font-semibold text-(--text-secondary) transition-colors hover:bg-(--surface-muted) disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={14} />
                    Previous
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (page) => (
                      <button
                        key={page}
                        type="button"
                        onClick={() => setCurrentPage(page)}
                        className={`h-8 min-w-8 rounded-lg px-2 text-xs font-bold transition-all ${
                          currentPage === page
                            ? 'bg-(--primary) text-white shadow-md shadow-(--primary)/20'
                            : 'border border-(--border) text-(--text-secondary) hover:bg-(--surface-muted)'
                        }`}
                      >
                        {page}
                      </button>
                    )
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      setCurrentPage((prev) =>
                        Math.min(prev + 1, totalPages)
                      )
                    }
                    disabled={currentPage === totalPages}
                    className="inline-flex items-center gap-1 rounded-lg border border-(--border) px-3 py-2 text-xs font-semibold text-(--text-secondary) transition-colors hover:bg-(--surface-muted) disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-(--primary)/10 text-(--primary)">
              <BookOpen size={28} />
            </div>

            <h3 className="mt-5 text-base font-bold">
              No articles found
            </h3>

            <p className="mt-2 max-w-sm text-sm leading-6 text-(--text-muted)">
              No article records match your current search or filters. Try
              adjusting your criteria or create a new article.
            </p>

            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('All');
                setSelectedStatus('All');
                setCurrentPage(1);
              }}
              className="mt-5 inline-flex items-center gap-2 rounded-xl border border-(--border) px-4 py-2.5 text-xs font-semibold text-(--text-secondary) transition-colors hover:bg-(--surface-muted)"
            >
              <RotateCcw size={14} />
              Clear filters
            </button>
          </div>
        )}
      </section>

      {/* Bulk Actions */}
      <AnimatePresence>
        {selectedArticleIds.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 25, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 20, x: '-50%' }}
            className="fixed bottom-5 left-1/2 z-40 flex w-[calc(100%-2rem)] max-w-2xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#171522] px-4 py-3 text-white shadow-2xl sm:px-5"
          >
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-(--accent) px-2 text-xs font-bold text-[#171522]">
                {selectedArticleIds.length}
              </span>
              <span className="text-xs font-semibold">
                Articles selected
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleBulkStatusChange(true)}
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/20 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-400 transition-colors hover:bg-emerald-500 hover:text-white disabled:opacity-50"
              >
                <Send size={13} />
                Publish
              </button>

              <button
                type="button"
                onClick={() => handleBulkStatusChange(false)}
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-lg border border-(--accent)/20 bg-(--accent)/10 px-3 py-2 text-xs font-semibold text-(--accent) transition-colors hover:bg-(--accent) hover:text-[#171522] disabled:opacity-50"
              >
                <Save size={13} />
                Draft
              </button>

              <button
                type="button"
                onClick={() => setDeleteConfirmId('bulk')}
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-400/20 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-400 transition-colors hover:bg-red-500 hover:text-white disabled:opacity-50"
              >
                <Trash2 size={13} />
                Delete
              </button>

              <button
                type="button"
                onClick={() => setSelectedArticleIds([])}
                title="Clear selection"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-white/60 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirmId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            onClick={() => !submitting && setDeleteConfirmId(null)}
          >
            <motion.div
              variants={modalMotion}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="w-full max-w-md rounded-3xl border border-(--border) bg-(--surface) p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500/10 text-red-500">
                <AlertTriangle size={23} />
              </div>

              <h3 className="mt-5 text-lg font-bold">
                {deleteConfirmId === 'bulk'
                  ? 'Delete selected articles?'
                  : 'Delete this article?'}
              </h3>

              <p className="mt-2 text-sm leading-6 text-(--text-secondary)">
                {deleteConfirmId === 'bulk'
                  ? `You are about to permanently delete ${selectedArticleIds.length} selected articles.`
                  : `You are about to permanently delete "${
                      articles.find((a) => a.id === deleteConfirmId)?.title ||
                      'this article'
                    }".`}
                {' '}This action cannot be undone.
              </p>

              <div className="mt-7 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setDeleteConfirmId(null)}
                  disabled={submitting}
                  className="rounded-xl border border-(--border) px-4 py-2.5 text-xs font-semibold text-(--text-secondary) transition-colors hover:bg-(--surface-muted) disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (deleteConfirmId === 'bulk') {
                      handleBulkDelete();
                    } else {
                      handleDelete(deleteConfirmId);
                    }
                  }}
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-red-500 px-4 py-2.5 text-xs font-semibold text-white transition-all hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Trash2 size={14} />
                  )}
                  Delete Permanently
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Article Preview Drawer */}
      <AnimatePresence>
        {previewArticle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex justify-end bg-black/50 backdrop-blur-sm"
            onClick={() => setPreviewArticle(null)}
          >
            <motion.aside
              variants={panelMotion}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="relative flex h-full w-full max-w-2xl flex-col border-l border-(--border) bg-(--surface) shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-(--border) px-5 py-4 sm:px-7">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-(--primary)">
                    Article Preview
                  </p>
                  <h2 className="mt-1 text-sm font-bold">
                    Content overview
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setPreviewArticle(null)}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-(--border) text-(--text-secondary) transition-colors hover:bg-(--surface-muted)"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-7">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-lg border px-3 py-1.5 text-[10px] font-semibold ${getCategoryBadgeClass(previewArticle.category)}`}
                  >
                    {previewArticle.category}
                  </span>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[10px] font-semibold ${
                      previewArticle.published
                        ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-500'
                        : 'border-(--accent)/20 bg-(--accent)/10 text-(--accent)'
                    }`}
                  >
                    {previewArticle.published ? (
                      <Check size={12} />
                    ) : (
                      <Clock size={12} />
                    )}
                    {previewArticle.published ? 'Published' : 'Draft'}
                  </span>
                </div>

                <div>
                  <h1 className="text-2xl font-bold leading-tight tracking-tight">
                    {previewArticle.title}
                  </h1>

                  <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-(--text-muted)">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar size={13} />
                      {formatDate(previewArticle.createdAt)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <BookOpen size={13} />
                      {previewArticle.author?.name || 'DoIT&C Admin'}
                    </span>
                  </div>
                </div>

                {previewArticle.imageUrl && (
                  <div className="overflow-hidden rounded-2xl border border-(--border) bg-(--surface-muted)">
                    <img
                      src={previewArticle.imageUrl}
                      alt={previewArticle.title}
                      className="max-h-64 w-full object-cover"
                    />
                  </div>
                )}

                <div className="rounded-2xl border border-(--primary)/15 bg-(--primary)/5 p-5">
                  <div className="mb-2 flex items-center gap-2 text-xs font-bold text-(--primary)">
                    <Sparkles size={14} />
                    Executive Summary
                  </div>
                  <p className="text-sm leading-7 text-(--text-secondary)">
                    {previewArticle.summary}
                  </p>
                </div>

                <div>
                  <div className="mb-4 flex items-center gap-2 border-b border-(--border) pb-3">
                    <FileText size={17} className="text-(--primary)" />
                    <h3 className="text-sm font-bold">Article Content</h3>
                  </div>

                  <div className="whitespace-pre-wrap break-words text-sm leading-8 text-(--text-secondary)">
                    {previewArticle.content}
                  </div>
                </div>

                <div className="rounded-xl border border-(--border) bg-(--surface-muted) p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-(--text-muted)">
                    Last Updated
                  </p>
                  <p className="mt-1 text-xs font-semibold text-(--text-primary)">
                    {formatDate(
                      previewArticle.updatedAt || previewArticle.createdAt
                    )}
                  </p>
                </div>
              </div>

              <div className="flex justify-between gap-3 border-t border-(--border) bg-(--surface) px-5 py-4 sm:px-7">
                <button
                  type="button"
                  onClick={() => {
                    setPreviewArticle(null);
                    handleEditClick(previewArticle);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-(--border) px-4 py-2.5 text-xs font-semibold text-(--text-secondary) transition-colors hover:bg-(--surface-muted)"
                >
                  <Edit2 size={14} />
                  Edit Article
                </button>

                <button
                  type="button"
                  onClick={() => setPreviewArticle(null)}
                  className="rounded-xl bg-(--primary) px-5 py-2.5 text-xs font-semibold text-white transition-all hover:brightness-110"
                >
                  Close Preview
                </button>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Create / Edit Drawer */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] flex justify-end bg-black/50 backdrop-blur-sm"
            onClick={() => !submitting && setShowForm(false)}
          >
            <motion.aside
              variants={panelMotion}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="flex h-full w-full max-w-2xl flex-col border-l border-(--border) bg-(--surface)"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between border-b border-(--border) px-5 py-5 sm:px-7">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-(--primary)/10 text-(--primary)">
                    {editingArticle ? (
                      <Edit2 size={19} />
                    ) : (
                      <PenLine size={19} />
                    )}
                  </div>

                  <div>
                    <h2 className="text-base font-bold">
                      {editingArticle ? 'Edit Article' : 'Create New Article'}
                    </h2>
                    <p className="mt-0.5 text-xs text-(--text-muted)">
                      {editingArticle
                        ? 'Update your article information'
                        : 'Add a new resource to the learning hub'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  disabled={submitting}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-(--border) text-(--text-secondary) transition-colors hover:bg-(--surface-muted) disabled:opacity-50"
                >
                  <X size={17} />
                </button>
              </div>

              {/* Drawer Form */}
              <form
                onSubmit={handleSubmit}
                className="flex min-h-0 flex-1 flex-col"
              >
                <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-7">
                  <div className="rounded-xl border border-(--primary)/15 bg-(--primary)/5 p-4">
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 text-(--primary)">
                        <AlertCircle size={17} />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-(--text-primary)">
                          Content publishing guidelines
                        </p>
                        <p className="mt-1 text-xs leading-5 text-(--text-secondary)">
                          Add a clear title, concise summary and complete
                          educational content. You can save the article as a
                          draft or publish it immediately.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Title */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-(--text-secondary)">
                      Article Title <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Enter a descriptive article title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full rounded-xl border border-(--border) bg-(--surface-muted) px-4 py-3 text-sm text-(--text-primary) outline-none transition-all placeholder:text-(--text-muted) focus:border-(--primary) focus:ring-4 focus:ring-(--primary)/10"
                    />
                  </div>

                  {/* Category and Image */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-(--text-secondary)">
                        Category Track <span className="text-red-500">*</span>
                      </label>

                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full rounded-xl border border-(--border) bg-(--surface-muted) px-4 py-3 text-sm text-(--text-primary) outline-none transition-all focus:border-(--primary) focus:ring-4 focus:ring-(--primary)/10"
                      >
                        <option value="AI">AI (Artificial Intelligence)</option>
                        <option value="Cybersecurity">Cybersecurity</option>
                        <option value="General">General Technology</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-(--text-secondary)">
                        Feature Image URL
                      </label>

                      <div className="relative">
                        <ImageIcon
                          size={15}
                          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-(--text-muted)"
                        />
                        <input
                          type="url"
                          placeholder="https://example.com/image.jpg"
                          value={imageUrl}
                          onChange={(e) => setImageUrl(e.target.value)}
                          className="w-full rounded-xl border border-(--border) bg-(--surface-muted) py-3 pl-10 pr-3 text-xs text-(--text-primary) outline-none transition-all placeholder:text-(--text-muted) focus:border-(--primary) focus:ring-4 focus:ring-(--primary)/10"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Image Preview */}
                  {imageUrl.trim() && (
                    <div className="overflow-hidden rounded-xl border border-(--border) bg-(--surface-muted)">
                      <img
                        src={imageUrl}
                        alt="Article feature preview"
                        className="h-40 w-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    </div>
                  )}

                  {/* Summary */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-(--text-secondary)">
                        Brief Summary <span className="text-red-500">*</span>
                      </label>
                      <span className="text-[10px] text-(--text-muted)">
                        {250 - summary.length} characters remaining
                      </span>
                    </div>

                    <textarea
                      required
                      rows={3}
                      maxLength={250}
                      placeholder="Write a concise summary that helps learners understand this article..."
                      value={summary}
                      onChange={(e) => setSummary(e.target.value)}
                      className="w-full resize-none rounded-xl border border-(--border) bg-(--surface-muted) px-4 py-3 text-sm leading-6 text-(--text-primary) outline-none transition-all placeholder:text-(--text-muted) focus:border-(--primary) focus:ring-4 focus:ring-(--primary)/10"
                    />
                  </div>

                  {/* Content */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-(--text-secondary)">
                      Detailed Article Content{' '}
                      <span className="text-red-500">*</span>
                    </label>

                    <textarea
                      required
                      rows={12}
                      placeholder="Write the complete educational content, technical details or official directives here..."
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      className="w-full resize-y rounded-xl border border-(--border) bg-(--surface-muted) px-4 py-3 text-sm leading-7 text-(--text-primary) outline-none transition-all placeholder:text-(--text-muted) focus:border-(--primary) focus:ring-4 focus:ring-(--primary)/10"
                    />
                    <p className="text-[10px] text-(--text-muted)">
                      Article content is displayed to learners in the article
                      reading view.
                    </p>
                  </div>

                  {/* Publish Toggle */}
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-(--border) bg-(--surface-muted) p-4 transition-colors hover:border-(--primary)/30">
                    <input
                      type="checkbox"
                      id="publishedToggle"
                      checked={published}
                      onChange={(e) => setPublished(e.target.checked)}
                      className="mt-0.5 h-4 w-4 cursor-pointer rounded accent-(--primary)"
                    />

                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-(--text-primary)">
                          Publish immediately
                        </span>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[9px] font-bold ${
                            published
                              ? 'bg-emerald-500/10 text-emerald-500'
                              : 'bg-(--accent)/10 text-(--accent)'
                          }`}
                        >
                          {published ? 'PUBLISHED' : 'DRAFT'}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-5 text-(--text-muted)">
                        {published
                          ? 'This article will be visible to students after saving.'
                          : 'This article will be saved as a draft and will not be visible in the student feed.'}
                      </p>
                    </div>
                  </label>
                </div>

                {/* Drawer Footer */}
                <div className="flex items-center justify-between gap-3 border-t border-(--border) bg-(--surface) px-5 py-4 sm:px-7">
                  <p className="hidden text-[10px] text-(--text-muted) sm:block">
                    <span className="text-red-500">*</span> Required fields
                  </p>

                  <div className="ml-auto flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setShowForm(false)}
                      disabled={submitting}
                      className="rounded-xl border border-(--border) px-4 py-2.5 text-xs font-semibold text-(--text-secondary) transition-colors hover:bg-(--surface-muted) disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex min-w-36 items-center justify-center gap-2 rounded-xl bg-(--primary) px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-(--primary)/20 transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none"
                    >
                      {submitting ? (
                        <>
                          <Loader2 size={15} className="animate-spin" />
                          Saving...
                        </>
                      ) : editingArticle ? (
                        <>
                          <Check size={15} />
                          Update Article
                        </>
                      ) : (
                        <>
                          <Send size={15} />
                          Release Article
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
