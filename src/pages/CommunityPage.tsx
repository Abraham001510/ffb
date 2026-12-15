import React, { useEffect, useState } from 'react';
import { Flag, MessageSquare, Plus, Send, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../context/RouterContext';
import {
  addPostComment,
  createCommunityPost,
  listCommunityPosts,
  listPostComments,
  reportCommunityPost,
} from '../lib/firestoreService';
import { SUBJECT_OPTIONS } from '../data/seedData';
import { formatTimestamp } from '../utils/platformLogic';
import type { CommunityComment, CommunityPost } from '../types';

const CATEGORIES: CommunityPost['category'][] = [
  'Discussion',
  'Q&A',
  'Study Group',
  'Announcement',
];

export function CommunityPage() {
  const { firebaseUser, profile } = useAuth();
  const { navigate } = useRouter();

  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');

  const [showNewPost, setShowNewPost] = useState(false);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('Mathematics');
  const [category, setCategory] = useState<CommunityPost['category']>('Q&A');
  const [body, setBody] = useState('');
  const [posting, setPosting] = useState(false);

  const [activePost, setActivePost] = useState<CommunityPost | null>(null);
  const [comments, setComments] = useState<CommunityComment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [commentBusy, setCommentBusy] = useState(false);
  const [reportMsg, setReportMsg] = useState<string | null>(null);

  const loadPosts = async () => {
    setLoading(true);
    try {
      const list = await listCommunityPosts();
      setPosts(list);
    } catch {
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const openThread = async (post: CommunityPost) => {
    setActivePost(post);
    setReportMsg(null);
    try {
      const list = await listPostComments(post.id);
      setComments(list);
    } catch {
      setComments([]);
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser?.emailVerified || !profile) {
      navigate('/login');
      return;
    }
    if (title.trim().length < 3 || body.trim().length < 5) return;

    setPosting(true);
    try {
      await createCommunityPost({
        authorId: firebaseUser.uid,
        authorName: profile.fullName,
        authorRole: profile.role,
        subject,
        category,
        title: title.trim(),
        body: body.trim(),
      });
      setTitle('');
      setBody('');
      setShowNewPost(false);
      await loadPosts();
    } finally {
      setPosting(false);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePost || !firebaseUser?.emailVerified || !profile) {
      navigate('/login');
      return;
    }
    if (!commentText.trim()) return;

    setCommentBusy(true);
    try {
      await addPostComment(
        activePost,
        firebaseUser.uid,
        profile.fullName,
        commentText.trim()
      );
      setCommentText('');
      const updated = await listPostComments(activePost.id);
      setComments(updated);
      await loadPosts();
    } finally {
      setCommentBusy(false);
    }
  };

  const handleReportPost = async (post: CommunityPost) => {
    if (!firebaseUser?.emailVerified) {
      navigate('/login');
      return;
    }
    try {
      await reportCommunityPost(
        post.id,
        firebaseUser.uid,
        'Flagged by community member for moderator review'
      );
      setReportMsg('Thank you. This post has been flagged for administrator review.');
    } catch {
      setReportMsg('Unable to submit report right now.');
    }
  };

  const visiblePosts = posts.filter((p) => {
    if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
    if (subjectFilter !== 'all' && p.subject !== subjectFilter) return false;
    return true;
  });

  return (
    <div className="bg-[#F8FAFC] py-12 lg:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#9A6F04] mb-2">
              Collaborative Learning
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold text-[#0B1F3A] tracking-tight">
              FFB Learning Community
            </h1>
            <p className="mt-2 text-slate-600 max-w-2xl">
              Ask academic questions, form subject study groups, and learn collaboratively with
              fellow scholars, tutors, and mentors.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (!firebaseUser?.emailVerified) {
                navigate('/login');
              } else {
                setShowNewPost(true);
              }
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg hover:bg-[#13325C] whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Start Discussion</span>
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md ${
                categoryFilter === 'all' ? 'bg-white text-[#0B1F3A]' : 'text-slate-600'
              }`}
            >
              All Topics
            </button>
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategoryFilter(c)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md ${
                  categoryFilter === c ? 'bg-white text-[#0B1F3A]' : 'text-slate-600'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter discussions by subject"
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
          >
            <option value="all">All Subjects</option>
            {SUBJECT_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((n) => (
              <div key={n} className="bg-white border border-slate-200 rounded-xl p-6 h-32 animate-pulse" />
            ))}
          </div>
        ) : visiblePosts.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
            <h2 className="text-lg font-semibold text-[#0B1F3A]">No community posts yet</h2>
            <p className="mt-2 text-sm text-slate-600">
              Start the first academic discussion or Q&amp;A thread for your subject.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {visiblePosts.map((post) => (
              <article
                key={post.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <p className="text-xs text-slate-500 mb-1">
                    {post.category} · {post.subject} · {post.authorName} ({post.authorRole}) ·{' '}
                    {formatTimestamp(post.createdAt)}
                  </p>
                  <h2 className="text-lg font-semibold text-[#0B1F3A]">{post.title}</h2>
                  <p className="mt-1.5 text-sm text-slate-600 line-clamp-2">{post.body}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => openThread(post)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-300 text-xs font-semibold text-[#0B1F3A] rounded-lg hover:bg-slate-50"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>View Thread ({post.replyCount})</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Create Post Modal */}
      {showNewPost && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Start Community Discussion"
        >
          <div className="bg-white rounded-xl max-w-lg w-full p-6 border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[#0B1F3A]">New Community Post</h2>
              <button
                type="button"
                onClick={() => setShowNewPost(false)}
                aria-label="Close new post dialog"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreatePost} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as CommunityPost['category'])}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Subject</label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                  >
                    {SUBJECT_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., How do you apply integration by parts for x*e^x?"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Details</label>
                <textarea
                  rows={4}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Share your question, study group schedule, or resource note..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                />
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowNewPost(false)}
                  className="px-4 py-2 border border-slate-300 text-sm rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={posting}
                  className="px-5 py-2 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg"
                >
                  {posting ? 'Publishing...' : 'Publish Post'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Thread Modal */}
      {activePost && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activePost.title}
        >
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 border border-slate-200 max-h-[85vh] flex flex-col">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <p className="text-xs text-[#9A6F04] font-medium">
                  {activePost.category} · {activePost.subject} · {activePost.authorName}
                </p>
                <h2 className="text-lg font-bold text-[#0B1F3A] mt-1">{activePost.title}</h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleReportPost(activePost)}
                  title="Report inappropriate content"
                  aria-label="Report post"
                  className="p-2 rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-700"
                >
                  <Flag className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActivePost(null)}
                  aria-label="Close thread"
                  className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="py-4 overflow-y-auto space-y-5 flex-1">
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                {activePost.body}
              </p>

              {reportMsg && (
                <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800">
                  {reportMsg}
                </div>
              )}

              <div className="pt-4 border-t border-slate-200">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                  Replies ({comments.length})
                </h3>
                {comments.length === 0 ? (
                  <p className="text-xs text-slate-500">No replies yet. Be the first to contribute.</p>
                ) : (
                  <div className="space-y-3">
                    {comments.map((c) => (
                      <div key={c.id} className="p-3.5 rounded-lg bg-[#F8FAFC] border border-slate-200">
                        <p className="text-xs font-semibold text-[#0B1F3A]">
                          {c.authorName}{' '}
                          <span className="font-normal text-slate-500">
                            · {formatTimestamp(c.createdAt)}
                          </span>
                        </p>
                        <p className="mt-1 text-sm text-slate-700">{c.body}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <form onSubmit={handleAddComment} className="pt-4 border-t border-slate-200 flex gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder={
                  firebaseUser?.emailVerified
                    ? 'Write a helpful reply...'
                    : 'Sign in to reply to this thread'
                }
                className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <button
                type="submit"
                disabled={commentBusy}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg"
              >
                <Send className="w-4 h-4" />
                <span>Reply</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
