import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  Download,
  ExternalLink,
  Eye,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  createLearningResource,
  listPublishedResources,
  listUserBookmarks,
  upsertResourceBookmark,
} from '../lib/firestoreService';
import {
  BASELINE_LEARNING_RESOURCES,
  EDUCATION_LEVEL_OPTIONS,
  RESOURCES_BANNER_PATH,
  SUBJECT_OPTIONS,
} from '../data/seedData';
import { filterResources, sanitizeExternalUrl } from '../utils/platformLogic';
import type { LearningResource, ResourceBookmark, ResourceType } from '../types';

const RESOURCE_TYPES: ResourceType[] = [
  'PDF Notes',
  'Lecture Material',
  'Study Guide',
  'Past Questions',
  'Revision Material',
  'Educational Video',
  'External Link',
];

export function LearningResourcesPage() {
  const { firebaseUser, profile, isAdmin } = useAuth();
  const [resources, setResources] = useState<LearningResource[]>(BASELINE_LEARNING_RESOURCES);
  const [bookmarks, setBookmarks] = useState<ResourceBookmark[]>([]);

  const [queryText, setQueryText] = useState('');
  const [subject, setSubject] = useState('all');
  const [educationLevel, setEducationLevel] = useState('all');
  const [resourceType, setResourceType] = useState('all');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  const [previewResource, setPreviewResource] = useState<LearningResource | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);

  const [title, setTitle] = useState('');
  const [resSubject, setResSubject] = useState('Mathematics');
  const [course, setCourse] = useState('');
  const [resLevel, setResLevel] = useState(EDUCATION_LEVEL_OPTIONS[1]);
  const [institution, setInstitution] = useState('');
  const [topic, setTopic] = useState('');
  const [resType, setResType] = useState<ResourceType>('Study Guide');
  const [summary, setSummary] = useState('');
  const [contentPreview, setContentPreview] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [downloadPermitted, setDownloadPermitted] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadErr, setUploadErr] = useState<string | null>(null);

  const canUpload =
    Boolean(firebaseUser?.emailVerified) && (isAdmin || profile?.role === 'tutor');

  const loadData = async () => {
    try {
      const dbResources = await listPublishedResources();
      const merged = [
        ...dbResources,
        ...BASELINE_LEARNING_RESOURCES.filter(
          (b) => !dbResources.some((r) => r.id === b.id)
        ),
      ];
      setResources(merged);
    } catch {
      setResources(BASELINE_LEARNING_RESOURCES);
    }

    if (firebaseUser?.emailVerified) {
      try {
        const bm = await listUserBookmarks(firebaseUser.uid);
        setBookmarks(bm);
      } catch {
        setBookmarks([]);
      }
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firebaseUser?.uid]);

  const isFavorite = (resourceId: string) =>
    bookmarks.some((b) => b.resourceId === resourceId && b.isFavorite);

  const handleOpenPreview = async (res: LearningResource) => {
    setPreviewResource(res);
    if (firebaseUser?.emailVerified) {
      try {
        await upsertResourceBookmark(
          firebaseUser.uid,
          res.id,
          res.title,
          isFavorite(res.id)
        );
        const bm = await listUserBookmarks(firebaseUser.uid);
        setBookmarks(bm);
      } catch {
        // Non-blocking recent tracking
      }
    }
  };

  const handleToggleFavorite = async (res: LearningResource) => {
    if (!firebaseUser?.emailVerified) return;
    const nextFav = !isFavorite(res.id);
    try {
      await upsertResourceBookmark(firebaseUser.uid, res.id, res.title, nextFav);
      const bm = await listUserBookmarks(firebaseUser.uid);
      setBookmarks(bm);
    } catch {
      // ignore
    }
  };

  const handleDownloadStudySheet = (res: LearningResource) => {
    if (!res.downloadPermitted) return;
    const text = [
      res.title,
      `Subject: ${res.subject} | Course: ${res.course || 'General'} | Level: ${res.educationLevel}`,
      `Topic: ${res.topic || 'Overview'}`,
      `Uploaded by: ${res.uploadedByName}`,
      '',
      '--- SUMMARY ---',
      res.summary,
      '',
      '--- STUDY NOTES ---',
      res.contentPreview || 'No inline notes attached.',
    ].join('\n');
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${res.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !profile) return;
    setUploadErr(null);

    if (title.trim().length < 3 || summary.trim().length < 5) {
      setUploadErr('Please provide a clear title and summary (at least 5 characters).');
      return;
    }

    if (externalUrl.trim() && !sanitizeExternalUrl(externalUrl)) {
      setUploadErr('External URL must begin with https:// or http://.');
      return;
    }

    setUploading(true);
    try {
      await createLearningResource({
        title: title.trim(),
        subject: resSubject,
        course: course.trim(),
        educationLevel: resLevel,
        institution: institution.trim(),
        topic: topic.trim(),
        resourceType: resType,
        summary: summary.trim(),
        contentPreview: contentPreview.trim(),
        externalUrl: externalUrl.trim(),
        downloadPermitted,
        uploadedById: firebaseUser.uid,
        uploadedByName: profile.fullName,
        isPublished: true,
      });
      setShowUploadModal(false);
      setTitle('');
      setCourse('');
      setTopic('');
      setSummary('');
      setContentPreview('');
      setExternalUrl('');
      await loadData();
    } catch {
      setUploadErr('Upload failed. Ensure your account has approved tutor or admin privileges.');
    } finally {
      setUploading(false);
    }
  };

  const filtered = filterResources(resources, {
    query: queryText,
    subject,
    educationLevel,
    resourceType,
  }).filter((r) => (showFavoritesOnly ? isFavorite(r.id) : true));

  const recentItems = bookmarks.slice(0, 4);

  return (
    <div className="bg-[#F8FAFC] py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Split with Resource Banner */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-10">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#9A6F04] mb-2">
              Central Resource Library
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold text-[#0B1F3A] tracking-tight">
              Learning Resources &amp; Study Guides
            </h1>
            <p className="mt-3 text-slate-600 max-w-2xl">
              Explore structured lecture notes, WAEC &amp; UTME past questions, and university course
              digests organised by subject, level, and resource format.
            </p>
            {canUpload && (
              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg hover:bg-[#13325C]"
                >
                  <Plus className="w-4 h-4" />
                  <span>Upload Learning Resource</span>
                </button>
              </div>
            )}
          </div>
          <div className="lg:col-span-5">
            <div className="h-full min-h-[200px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              <img
                src={RESOURCES_BANNER_PATH}
                alt="Curated engineering notebooks and study resources on an academic desk"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="lg:col-span-2">
            <label htmlFor="res-search" className="block text-xs font-semibold text-slate-600 mb-1">
              Search Library
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                id="res-search"
                type="text"
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                placeholder="Course code (MTH 101), topic, keyword..."
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="res-subject" className="block text-xs font-semibold text-slate-600 mb-1">
              Subject
            </label>
            <select
              id="res-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="all">All Subjects</option>
              {SUBJECT_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="res-level" className="block text-xs font-semibold text-slate-600 mb-1">
              Educational Level
            </label>
            <select
              id="res-level"
              value={educationLevel}
              onChange={(e) => setEducationLevel(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="all">All Levels</option>
              {EDUCATION_LEVEL_OPTIONS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="res-type" className="block text-xs font-semibold text-slate-600 mb-1">
              Resource Type
            </label>
            <select
              id="res-type"
              value={resourceType}
              onChange={(e) => setResourceType(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="all">All Formats</option>
              {RESOURCE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Favorites & Recently Accessed strip when signed in */}
        {firebaseUser?.emailVerified && (
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 p-1 bg-slate-200/70 rounded-lg">
              <button
                type="button"
                onClick={() => setShowFavoritesOnly(false)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  !showFavoritesOnly ? 'bg-white text-[#0B1F3A]' : 'text-slate-600'
                }`}
              >
                All Resources ({resources.length})
              </button>
              <button
                type="button"
                onClick={() => setShowFavoritesOnly(true)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  showFavoritesOnly ? 'bg-white text-[#0B1F3A]' : 'text-slate-600'
                }`}
              >
                Saved Favourites ({bookmarks.filter((b) => b.isFavorite).length})
              </button>
            </div>

            {recentItems.length > 0 && (
              <p className="text-xs text-slate-500">
                Recently accessed:{' '}
                {recentItems.map((b) => b.resourceTitle).join(' · ')}
              </p>
            )}
          </div>
        )}

        {/* Resources Grid */}
        {filtered.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
            <h2 className="text-lg font-semibold text-[#0B1F3A]">No matching resources</h2>
            <p className="mt-2 text-sm text-slate-600">
              Adjust your search terms or category filters to explore other materials.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((res) => {
              const fav = isFavorite(res.id);
              const safeUrl = sanitizeExternalUrl(res.externalUrl);
              return (
                <article
                  key={res.id}
                  className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                      <span>
                        {res.subject} · {res.resourceType}
                      </span>
                      {firebaseUser?.emailVerified && (
                        <button
                          type="button"
                          onClick={() => handleToggleFavorite(res)}
                          aria-label={
                            fav
                              ? `Remove ${res.title} from favourites`
                              : `Save ${res.title} to favourites`
                          }
                          className={`p-1.5 rounded-md transition-colors ${
                            fav
                              ? 'text-[#9A6F04] bg-[#E5B84B]/15'
                              : 'text-slate-400 hover:text-[#0B1F3A]'
                          }`}
                        >
                          <Bookmark className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <h2 className="text-base font-semibold text-[#0B1F3A] leading-snug">
                      {res.title}
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      {res.educationLevel}
                      {res.course ? ` · ${res.course}` : ''}
                    </p>
                    <p className="mt-3 text-sm text-slate-600 leading-relaxed line-clamp-3">
                      {res.summary}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenPreview(res)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#0B1F3A] text-white text-xs font-semibold rounded-lg hover:bg-[#13325C]"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Preview</span>
                    </button>
                    {res.downloadPermitted && (
                      <button
                        type="button"
                        onClick={() => handleDownloadStudySheet(res)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-300 text-[#0B1F3A] text-xs font-semibold rounded-lg hover:bg-slate-50"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download Notes</span>
                      </button>
                    )}
                    {safeUrl && (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-[#9A6F04] hover:underline"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Open Link</span>
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {previewResource && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Preview: ${previewResource.title}`}
        >
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 border border-slate-200 max-h-[85vh] flex flex-col">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <p className="text-xs font-medium text-[#9A6F04]">
                  {previewResource.subject} · {previewResource.resourceType} ·{' '}
                  {previewResource.educationLevel}
                </p>
                <h2 className="text-lg font-bold text-[#0B1F3A] mt-1">
                  {previewResource.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPreviewResource(null)}
                aria-label="Close document preview"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-5 overflow-y-auto space-y-4 text-sm text-slate-700">
              <p className="text-slate-600">{previewResource.summary}</p>
              <div className="bg-[#F8FAFC] border border-slate-200 rounded-lg p-4 font-mono-tabular text-xs leading-relaxed whitespace-pre-wrap text-slate-800">
                {previewResource.contentPreview ||
                  'No full-text digest provided. Use the external link if attached.'}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 flex justify-between items-center gap-3">
              <span className="text-xs text-slate-500">
                Contributor: {previewResource.uploadedByName}
              </span>
              <div className="flex items-center gap-2">
                {previewResource.downloadPermitted && (
                  <button
                    type="button"
                    onClick={() => handleDownloadStudySheet(previewResource)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0B1F3A] text-white text-xs font-semibold rounded-lg"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Study Sheet</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setPreviewResource(null)}
                  className="px-4 py-2 border border-slate-300 text-xs font-semibold rounded-lg"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Upload Resource Modal (Admin / Approved Tutor) */}
      {showUploadModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Upload Learning Resource"
        >
          <div className="bg-white rounded-xl max-w-xl w-full p-6 border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[#0B1F3A]">Upload Learning Resource</h2>
              <button
                type="button"
                onClick={() => setShowUploadModal(false)}
                aria-label="Close upload dialog"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {uploadErr && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
                {uploadErr}
              </div>
            )}

            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Subject</label>
                  <select
                    value={resSubject}
                    onChange={(e) => setResSubject(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                  >
                    {SUBJECT_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Resource Type
                  </label>
                  <select
                    value={resType}
                    onChange={(e) => setResType(e.target.value as ResourceType)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                  >
                    {RESOURCE_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Educational Level
                  </label>
                  <select
                    value={resLevel}
                    onChange={(e) => setResLevel(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                  >
                    {EDUCATION_LEVEL_OPTIONS.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Course Code (Optional)
                  </label>
                  <input
                    type="text"
                    value={course}
                    onChange={(e) => setCourse(e.target.value)}
                    placeholder="e.g., MTH 101"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Topic (Optional)
                  </label>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Institution (Optional)
                  </label>
                  <input
                    type="text"
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Summary</label>
                <textarea
                  rows={2}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Study Notes / Preview Content
                </label>
                <textarea
                  rows={5}
                  value={contentPreview}
                  onChange={(e) => setContentPreview(e.target.value)}
                  placeholder="Paste study notes, formulas, or worked examples for students..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  External Resource URL (Optional)
                </label>
                <input
                  type="url"
                  value={externalUrl}
                  onChange={(e) => setExternalUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={downloadPermitted}
                  onChange={(e) => setDownloadPermitted(e.target.checked)}
                />
                <span>Permit students to download study notes</span>
              </label>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 border border-slate-300 text-sm rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="px-5 py-2 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg disabled:opacity-60"
                >
                  {uploading ? 'Publishing...' : 'Publish Resource'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
