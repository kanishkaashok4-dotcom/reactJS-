import { useState, useEffect, FormEvent } from 'react';
import { Star, Send, CheckCircle2, Loader2, AlertCircle, MessageSquare, User, Quote } from 'lucide-react';
import { supabase } from '@/lib/supabase';

type SubmitStatus = 'idle' | 'submitting' | 'success' | 'error';

interface FeedbackEntry {
  id: string;
  name: string;
  rating: number;
  comments: string | null;
  created_at: string;
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function App() {
  const [name, setName] = useState('');
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comments, setComments] = useState('');
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [recentFeedback, setRecentFeedback] = useState<FeedbackEntry | null>(null);
  const [allFeedback, setAllFeedback] = useState<FeedbackEntry[]>([]);
  const [loadingList, setLoadingList] = useState(true);

  const displayRating = hoverRating || rating;

  async function fetchFeedback() {
    setLoadingList(true);
    const { data, error } = await supabase
      .from('feedback')
      .select('id, name, rating, comments, created_at')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setAllFeedback(data as FeedbackEntry[]);
    }
    setLoadingList(false);
  }

  useEffect(() => {
    fetchFeedback();
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    if (!name.trim()) {
      setStatus('error');
      setErrorMessage('Please enter your name.');
      return;
    }

    if (rating === 0) {
      setStatus('error');
      setErrorMessage('Please select a rating.');
      return;
    }

    setStatus('submitting');
    setErrorMessage('');

    const { data, error } = await supabase
      .from('feedback')
      .insert({
        name: name.trim(),
        rating,
        comments: comments.trim() || null,
      })
      .select()
      .single();

    if (error || !data) {
      setStatus('error');
      setErrorMessage('Something went wrong. Please try again.');
      return;
    }

    setRecentFeedback(data as FeedbackEntry);
    setStatus('success');
    setName('');
    setRating(0);
    setHoverRating(0);
    setComments('');

    fetchFeedback();

    setTimeout(() => setStatus('idle'), 5000);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-600 mb-4 shadow-lg shadow-blue-600/30">
            <MessageSquare className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">We'd Love Your Feedback</h1>
          <p className="mt-2 text-slate-500 text-sm sm:text-base">
            Share your experience — it helps us improve.
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/60 border border-slate-100 overflow-hidden">
          <div className="p-6 sm:p-8">
            {/* Success banner */}
            {status === 'success' && recentFeedback && (
              <div className="mb-6 flex items-start gap-3 rounded-xl bg-green-50 border border-green-200 p-4 animate-[fadeIn_0.3s_ease]">
                <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-green-800">Thank you for your feedback!</p>
                  <p className="text-sm text-green-600 mt-0.5">
                    {recentFeedback.name} — {recentFeedback.rating} star{recentFeedback.rating > 1 ? 's' : ''}
                    {recentFeedback.comments && ` — "${recentFeedback.comments}"`}
                  </p>
                </div>
              </div>
            )}

            {/* Error banner */}
            {status === 'error' && (
              <div className="mb-6 flex items-start gap-3 rounded-xl bg-red-50 border border-red-200 p-4">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-700">{errorMessage}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Name */}
              <div>
                <label htmlFor="name" className="block text-sm font-semibold text-slate-700 mb-2">
                  Name
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 text-sm transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white"
                  />
                </div>
              </div>

              {/* Rating */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Rating</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="p-1.5 rounded-lg transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
                      aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                    >
                      <Star
                        className={`w-8 h-8 transition-colors ${
                          star <= displayRating
                            ? 'fill-amber-400 text-amber-400'
                            : 'fill-slate-100 text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                  {displayRating > 0 && (
                    <span className="ml-2 text-sm font-medium text-slate-600">
                      {displayRating}/5
                    </span>
                  )}
                </div>
              </div>

              {/* Comments */}
              <div>
                <label htmlFor="comments" className="block text-sm font-semibold text-slate-700 mb-2">
                  Comments
                </label>
                <textarea
                  id="comments"
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  placeholder="Tell us what you think..."
                  rows={4}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 text-sm resize-none transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white"
                />
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={status === 'submitting'}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-blue-600 text-white font-semibold text-sm shadow-lg shadow-blue-600/30 transition-all hover:bg-blue-700 hover:shadow-blue-700/40 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100"
              >
                {status === 'submitting' ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Submit Feedback
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Submitted Feedback List */}
        <div className="mt-8">
          <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wide mb-4">
            All Feedback ({allFeedback.length})
          </h2>

          {loadingList ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 text-slate-400 animate-spin" />
            </div>
          ) : allFeedback.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-sm">
              No feedback yet. Be the first to share!
            </div>
          ) : (
            <div className="space-y-3">
              {allFeedback.map((entry) => (
                <div
                  key={entry.id}
                  className="bg-white rounded-xl border border-slate-100 shadow-sm p-4 sm:p-5 animate-[fadeIn_0.3s_ease]"
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center justify-center w-9 h-9 rounded-full bg-blue-100 text-blue-700 font-semibold text-sm flex-shrink-0">
                        {entry.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-800">{entry.name}</p>
                        <p className="text-xs text-slate-400">{formatDate(entry.created_at)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-0.5 flex-shrink-0">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-4 h-4 ${
                            s <= entry.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'fill-slate-100 text-slate-300'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  {entry.comments && (
                    <div className="flex items-start gap-2 mt-2 text-sm text-slate-600">
                      <Quote className="w-4 h-4 text-slate-300 flex-shrink-0 mt-0.5" />
                      <p className="leading-relaxed">{entry.comments}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <p className="text-center text-xs text-slate-400 mt-6">
          Your feedback is stored securely and used only for improvement.
        </p>
      </div>
    </div>
  );
}
