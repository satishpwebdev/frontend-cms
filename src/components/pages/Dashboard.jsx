import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import { wpApi, usageApi } from '../../utils/apiClient';
import { Skeleton, StatsCardSkeleton, PlanCardSkeleton } from '../Skeleton';
import { PLAN_DETAILS, getPlanById } from '../../config/plans';

export default function Dashboard() {
  const activeSiteId = useStore((s) => s.activeSiteId);
  const sites = useStore((s) => s.sites);
  const addToast = useStore((s) => s.addToast);
  const [stats, setStats] = useState({ pages: 0, posts: 0, media: 0 });
  const [loading, setLoading] = useState(true);
  const [usage, setUsage] = useState(null);
  const [loadingUsage, setLoadingUsage] = useState(true);

  useEffect(() => {
    if (activeSiteId) {
      wpApi.getStats(activeSiteId).then((res) => {
        if (res.data.success) {
          setStats({ pages: res.data.pages, posts: res.data.posts, media: res.data.media });
        }
        setLoading(false);
      }).catch(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [activeSiteId]);

  useEffect(() => {
    usageApi.getStatus().then((res) => {
      setUsage(res.data);
      setLoadingUsage(false);
    }).catch(() => setLoadingUsage(false));
  }, []);

  if (!activeSiteId && sites.length === 0) {
    return (
      <div className="p-4 sm:p-6 flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="h-16 w-16 mx-auto mb-4 bg-indigo-100 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center">
            <svg className="h-8 w-8 text-indigo-600 dark:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No WordPress Site Connected</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-6">Add your first WordPress site to get started</p>
          <Link
            to="/app/settings"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition"
          >
            Add Site
          </Link>
        </div>
      </div>
    );
  }

  const planName = usage?.plan ? getPlanById(usage.plan).name : 'Basic';
  const rowsUsed = usage?.usage?.rowsUpdated || 0;
  const rowsLimit = usage?.limits?.rowsPerMonth || 50;
  const aiUsed = usage?.usage?.aiCalls || 0;
  const aiLimit = usage?.limits?.aiCalls || 20;
  const sitesUsed = sites.length;
  const sitesLimit = usage?.limits?.sites || 1;

  const rowsPercent = rowsLimit === -1 ? 0 : (rowsUsed / rowsLimit) * 100;
  const aiPercent = aiLimit === -1 ? 0 : (aiUsed / aiLimit) * 100;

  const showUpgradeWarning = rowsPercent >= 80 || aiPercent >= 80 || (rowsLimit !== -1 && rowsUsed >= rowsLimit) || (aiLimit !== -1 && aiUsed >= aiLimit);

  return (
    <div className="p-4 sm:p-6">
      <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-6">Dashboard</h1>

      {showUpgradeWarning && (
        <div className="mb-6 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <svg className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div>
              <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
                {rowsUsed >= rowsLimit || rowsPercent >= 100
                  ? "You've reached your rows limit!"
                  : aiUsed >= aiLimit || aiPercent >= 100
                  ? "You've reached your AI calls limit!"
                  : "You're approaching your usage limits!"}
              </p>
              <p className="text-sm text-amber-700 dark:text-amber-300 mt-0.5">
                Upgrade to Pro for more: {getPlanById('pro').features[1]}, {getPlanById('pro').features[2]}.
              </p>
              <Link
                to="/settings"
                className="inline-flex items-center gap-1 mt-2 text-sm font-medium text-amber-800 dark:text-amber-200 hover:underline"
              >
                Upgrade Now →
              </Link>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? (
          <>
            <StatsCardSkeleton />
            <StatsCardSkeleton />
            <StatsCardSkeleton />
            <StatsCardSkeleton />
          </>
        ) : (
          <>
            <Link to="/acf" className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:shadow-md transition cursor-pointer block">
              <p className="text-sm text-slate-500 dark:text-slate-400">Total Pages</p>
              <p className="text-3xl font-bold text-slate-900 dark:text-white mt-1">
                {stats.pages}
              </p>
            </Link>
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
              <p className="text-sm text-slate-500 dark:text-slate-400">Total Posts</p>
              <p className="text-3xl font-bold text-slate-900 dark:text-white mt-1">
                {stats.posts}
              </p>
            </div>
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
              <p className="text-sm text-slate-500 dark:text-slate-400">Media Items</p>
              <p className="text-3xl font-bold text-slate-900 dark:text-white mt-1">
                {stats.media}
              </p>
            </div>
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
              <p className="text-sm text-slate-500 dark:text-slate-400">Rows This Month</p>
              <p className="text-3xl font-bold text-slate-900 dark:text-white mt-1">
                {rowsUsed}
              </p>
            </div>
          </>
        )}
      </div>

<div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        {loadingUsage ? (
          <>
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
              <Skeleton className="h-4 w-24 mb-2" />
              <div className="space-y-3">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-full" />
              </div>
            </div>
            <PlanCardSkeleton />
            <PlanCardSkeleton />
          </>
        ) : (
          <>
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-slate-500 dark:text-slate-400">Current Plan</p>
                <span className="px-2 py-0.5 text-xs font-medium bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 rounded-full">
                  {planName}
                </span>
              </div>
              <div className="mt-3 space-y-3">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-600 dark:text-slate-400">Rows</span>
                    <span className={rowsPercent >= 100 ? 'text-red-600 font-medium' : rowsPercent >= 80 ? 'text-amber-600' : 'text-slate-600 dark:text-slate-400'}>
                      {rowsUsed} / {rowsLimit === -1 ? '∞' : rowsLimit}
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all ${
                        rowsPercent >= 100 ? 'bg-red-500' : rowsPercent >= 80 ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${Math.min(rowsPercent, 100)}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-600 dark:text-slate-400">AI Calls</span>
                    <span className={aiPercent >= 100 ? 'text-red-600 font-medium' : aiPercent >= 80 ? 'text-amber-600' : 'text-slate-600 dark:text-slate-400'}>
                      {aiUsed} / {aiLimit === -1 ? '∞' : aiLimit}
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all ${
                        aiPercent >= 100 ? 'bg-red-500' : aiPercent >= 80 ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${Math.min(aiPercent, 100)}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-600 dark:text-slate-400">Sites</span>
                    <span className="text-slate-600 dark:text-slate-400">
                      {sitesUsed} / {sitesLimit === -1 ? '∞' : sitesLimit}
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all ${
                        sitesUsed >= sitesLimit && sitesLimit !== -1 ? 'bg-red-500' : 'bg-indigo-500'
                      }`}
                      style={{ width: `${sitesLimit === -1 ? 0 : Math.min((sitesUsed / sitesLimit) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              </div>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-3">
                Resets monthly
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm md:col-span-2">
              <h3 className="text-sm font-medium text-slate-900 dark:text-white mb-3">Plan Benefits</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {PLAN_DETAILS.map((p) => {
                  const planDetails = getPlanById(p.id);
                  return (
                    <div 
                      key={p.id}
                      className={`p-3 rounded-lg border ${
                        planName === p.name 
                          ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' 
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <p className="text-xs font-medium text-slate-600 dark:text-slate-400">{p.name}</p>
                      <p className="text-sm text-slate-900 dark:text-white mt-1">
                        {p.features[1]} • {p.features[2]}
                      </p>
                      {planName === p.name && (
                        <span className="inline-block mt-1 text-xs text-indigo-600 dark:text-indigo-400 font-medium">Current</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>

      <div className="mt-8 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">Welcome to ACF Admin</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Use the sidebar to navigate. The <Link to="/app/acf" className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium">ACF Manager</Link> lets you bulk update WordPress ACF fields.
        </p>
      </div>
    </div>
  );
}
