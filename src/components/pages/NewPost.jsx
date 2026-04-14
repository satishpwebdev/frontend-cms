import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import { wpApi } from '../../utils/apiClient';
import RichTextEditor from '../RichTextEditor';

export default function NewPost() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const activeSiteId = useStore((s) => s.activeSiteId);
  const addToast = useStore((s) => s.addToast);
  const sites = useStore((s) => s.sites);

  const initialType = searchParams.get('type') === 'page' ? 'page' : 'post';
  const [type, setType] = useState(initialType);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [slug, setSlug] = useState('');
  const [status, setStatus] = useState('draft');
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [parent, setParent] = useState('');

  const [loadingCats, setLoadingCats] = useState(true);
  const [loadingTags, setLoadingTags] = useState(true);
  const [loadingPages, setLoadingPages] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [allCategories, setAllCategories] = useState([]);
  const [allTags, setAllTags] = useState([]);
  const [wpPages, setWpPages] = useState([]);

  useEffect(() => {
    if (!activeSiteId) {
      addToast('error', 'Please select a site first');
      navigate('/app/settings');
      return;
    }
    loadMeta();
  }, [activeSiteId]);

  const loadMeta = async () => {
    setLoadingCats(true);
    setLoadingTags(true);
    setLoadingPages(true);

    try {
      const [catsRes, tagsRes, pagesRes] = await Promise.all([
        wpApi.getCategories(activeSiteId),
        wpApi.getTags(activeSiteId),
        wpApi.getPages(activeSiteId, { perPage: 100 }),
      ]);
      if (catsRes.data.success) setAllCategories(catsRes.data.categories || []);
      if (tagsRes.data.success) setAllTags(tagsRes.data.tags || []);
      if (pagesRes.data.success) setWpPages(pagesRes.data.data || []);
    } catch (err) {
      console.error('Failed to load meta:', err);
    } finally {
      setLoadingCats(false);
      setLoadingTags(false);
      setLoadingPages(false);
    }
  };

  const generateSlug = () => {
    if (!title) return;
    const slugified = title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
    setSlug(slugified);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      addToast('error', 'Title is required');
      return;
    }

    setSubmitting(true);
    try {
      const data = {
        title,
        content,
        slug: slug || undefined,
        status,
        categories: categories.length > 0 ? categories : undefined,
        tags: tags ? tags.split(',').map(t => t.trim()).filter(Boolean) : undefined,
        excerpt: excerpt || undefined,
        parent: parent || undefined,
      };

      const res = type === 'post'
        ? await wpApi.createPost(activeSiteId, data)
        : await wpApi.createPage(activeSiteId, data);

      if (res.data.success) {
        addToast('success', `${type === 'post' ? 'Post' : 'Page'} created successfully!`);
        navigate(type === 'post' ? '/app/posts' : '/app/pages');
      } else {
        addToast('error', res.data.error || 'Failed to create');
      }
    } catch (err) {
      addToast('error', err.response?.data?.error || 'Failed to create');
    } finally {
      setSubmitting(false);
    }
  };

  const activeSite = sites.find(s => s.id === activeSiteId);

  return (
    <div className="p-4 sm:p-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Create New</h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            {activeSite?.name || 'WordPress'} - {type === 'post' ? 'Post' : 'Page'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
        <div className="flex gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
          <button
            type="button"
            onClick={() => setType('post')}
            className={`flex-1 py-2 px-3 sm:px-4 text-sm font-medium rounded-md transition ${
              type === 'post'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Post
          </button>
          <button
            type="button"
            onClick={() => setType('page')}
            className={`flex-1 py-2 px-3 sm:px-4 text-sm font-medium rounded-md transition ${
              type === 'page'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Page
          </button>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-sm space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={generateSlug}
              placeholder="Enter title..."
              className="w-full px-3 sm:px-4 py-2 sm:py-2.5 text-base sm:text-lg rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              URL Slug
            </label>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 break-all">
                {activeSite?.wpUrl?.replace(/\/$/, '')}/
              </span>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="auto-generated"
                className="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none font-mono text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Content
            </label>
            <RichTextEditor
              content={content}
              onChange={setContent}
              placeholder="Start writing your content..."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            {type === 'page' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Parent Page
                </label>
                <select
                  value={parent}
                  onChange={(e) => setParent(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="">No parent</option>
                  {loadingPages ? (
                    <option disabled>Loading...</option>
                  ) : (
                    wpPages.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.title.rendered}
                      </option>
                    ))
                  )}
                </select>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value="draft">Draft</option>
                <option value="publish">Published</option>
                <option value="pending">Pending</option>
                <option value="future">Schedule</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Categories
            </label>
            <div className="max-h-32 sm:max-h-40 overflow-y-auto border border-slate-300 dark:border-slate-700 rounded-lg p-2 space-y-1">
              {loadingCats ? (
                <p className="text-sm text-slate-500">Loading...</p>
              ) : allCategories.length === 0 ? (
                <p className="text-sm text-slate-500">No categories</p>
              ) : (
                allCategories.map(cat => (
                  <label
                    key={cat.id}
                    className="flex items-center gap-2 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={categories.includes(cat.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setCategories([...categories, cat.id]);
                        } else {
                          setCategories(categories.filter(id => id !== cat.id));
                        }
                      }}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-sm text-slate-700 dark:text-slate-300">
                      {cat.name}
                    </span>
                  </label>
                ))
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Tags (comma separated)
            </label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="tag1, tag2, tag3"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Excerpt
            </label>
            <textarea
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Short description..."
              rows={3}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none resize-y"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-end gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-full sm:w-auto px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto px-6 py-2.5 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition"
          >
            {submitting ? 'Creating...' : `Create ${type === 'post' ? 'Post' : 'Page'}`}
          </button>
        </div>
      </form>
    </div>
  );
}