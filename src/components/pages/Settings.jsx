import { useState, useEffect } from 'react';
import { useStore } from '../../store/useStore';
import { siteApi, billingApi } from '../../utils/apiClient';
import { Skeleton, StatsCardSkeleton, PlanCardSkeleton } from '../Skeleton';
import { PLAN_DETAILS, getPlanDetails } from '../../config/plans';

export default function Settings() {
  const user = useStore((s) => s.user);
  const sites = useStore((s) => s.sites);
  const loadSites = useStore((s) => s.loadSites);
  const addToast = useStore((s) => s.addToast);

  const [activeTab, setActiveTab] = useState('sites');
  const [showAddSite, setShowAddSite] = useState(false);
  const [newSite, setNewSite] = useState({ name: '', wpUrl: '', wpUsername: '', wpPassword: '' });
  const [saving, setSaving] = useState(false);
  const [editingSite, setEditingSite] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', wpUrl: '', wpUsername: '', wpPassword: '' });
  const [editSaving, setEditSaving] = useState(false);

  const [billingInfo, setBillingInfo] = useState(null);
  const [loadingBilling, setLoadingBilling] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [transactionId, setTransactionId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [upiDetails, setUpiDetails] = useState(null);

  useEffect(() => {
    loadSites();
  }, []);

  useEffect(() => {
    if (activeTab === 'billing') {
      loadBillingInfo();
    }
  }, [activeTab]);

  const loadBillingInfo = async () => {
    setLoadingBilling(true);
    try {
      const [billingRes, upiRes] = await Promise.all([
        billingApi.getInfo(),
        billingApi.getUpiDetails(),
      ]);
      setBillingInfo(billingRes.data);
      setUpiDetails(upiRes.data);
      setSelectedPlan(billingRes.data.subscription?.plan || 'basic');
    } catch (err) {
      addToast('error', 'Failed to load billing info');
    } finally {
      setLoadingBilling(false);
    }
  };

  const handleAddSite = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await siteApi.create(newSite);
      await loadSites();
      setNewSite({ name: '', wpUrl: '', wpUsername: '', wpPassword: '' });
      setShowAddSite(false);
      addToast('success', 'Site added successfully');
    } catch (err) {
      addToast('error', err.response?.data?.error || 'Failed to add site');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSite = async (id) => {
    if (!confirm('Delete this site? All associated rows will also be deleted.')) return;
    try {
      await siteApi.delete(id);
      await loadSites();
      addToast('success', 'Site deleted');
    } catch (err) {
      addToast('error', 'Failed to delete site');
    }
  };

  const handleEditSite = (site) => {
    setEditingSite(site.id);
    setEditForm({
      name: site.name,
      wpUrl: site.wpUrl,
      wpUsername: '',
      wpPassword: '',
    });
  };

  const handleUpdateSite = async (e) => {
    e.preventDefault();
    setEditSaving(true);
    try {
      const updateData = {
        name: editForm.name,
        wpUrl: editForm.wpUrl,
        wpUsername: editForm.wpUsername,
        wpPassword: editForm.wpPassword,
      };
      if (!editForm.wpPassword) {
        delete updateData.wpPassword;
      }
      if (!editForm.wpUsername) {
        delete updateData.wpUsername;
      }
      await siteApi.update(editingSite, updateData);
      await loadSites();
      setEditingSite(null);
      setEditForm({ name: '', wpUrl: '', wpUsername: '', wpPassword: '' });
      addToast('success', 'Site updated successfully');
    } catch (err) {
      addToast('error', err.response?.data?.error || 'Failed to update site');
    } finally {
      setEditSaving(false);
    }
  };

  const handleSubmitPayment = async (e) => {
    e.preventDefault();
    if (!selectedPlan || selectedPlan === 'basic') return;
    if (!transactionId.trim()) {
      addToast('error', 'Please enter transaction ID');
      return;
    }

    setSubmitting(true);
    try {
      await billingApi.submitPayment(selectedPlan, transactionId.trim());
      addToast('success', 'Payment request submitted! You will be notified once approved.');
      setTransactionId('');
      await loadBillingInfo();
    } catch (err) {
      addToast('error', err.response?.data?.error || 'Failed to submit payment');
    } finally {
      setSubmitting(false);
    }
  };

  const currentPlan = billingInfo?.subscription?.plan || 'basic';

  return (
    <div className="p-4 sm:p-6 max-w-4xl">
      <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-6">Settings</h1>

      <div className="flex gap-1 mb-6 bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
        {[
          { id: 'sites', label: 'Sites' },
          { id: 'profile', label: 'Profile' },
          { id: 'billing', label: 'Billing' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition ${
              activeTab === tab.id
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'sites' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">WordPress Sites</h2>
            <button
              onClick={() => setShowAddSite(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Site
            </button>
          </div>

          {showAddSite && (
            <form onSubmit={handleAddSite} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">New WordPress Site</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Site Name</label>
                  <input
                    type="text"
                    value={newSite.name}
                    onChange={(e) => setNewSite({ ...newSite, name: e.target.value })}
                    placeholder="My WordPress Site"
                    required
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">WordPress URL</label>
                  <input
                    type="url"
                    value={newSite.wpUrl}
                    onChange={(e) => setNewSite({ ...newSite, wpUrl: e.target.value })}
                    placeholder="https://example.com"
                    required
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Username</label>
                  <input
                    type="text"
                    value={newSite.wpUsername}
                    onChange={(e) => setNewSite({ ...newSite, wpUsername: e.target.value })}
                    placeholder="admin"
                    required
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Application Password</label>
                  <input
                    type="password"
                    value={newSite.wpPassword}
                    onChange={(e) => setNewSite({ ...newSite, wpPassword: e.target.value })}
                    placeholder="xxxx xxxx xxxx xxxx"
                    required
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setShowAddSite(false)}
                  className="px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition"
                >
                  {saving ? 'Adding...' : 'Add Site'}
                </button>
              </div>
            </form>
          )}

          {sites.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-8 text-center">
              <p className="text-slate-500 dark:text-slate-400">No sites connected yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {sites.map((site) => (
                <div
                  key={site.id}
                  className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4"
                >
                  {editingSite === site.id ? (
                    <form onSubmit={handleUpdateSite} className="space-y-4">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Edit Site</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Site Name</label>
                          <input
                            type="text"
                            value={editForm.name}
                            onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                            placeholder="My WordPress Site"
                            required
                            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">WordPress URL</label>
                          <input
                            type="url"
                            value={editForm.wpUrl}
                            onChange={(e) => setEditForm({ ...editForm, wpUrl: e.target.value })}
                            placeholder="https://example.com"
                            required
                            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Username (leave empty to keep current)</label>
                          <input
                            type="text"
                            value={editForm.wpUsername}
                            onChange={(e) => setEditForm({ ...editForm, wpUsername: e.target.value })}
                            placeholder="admin"
                            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Application Password (leave empty to keep current)</label>
                          <input
                            type="password"
                            value={editForm.wpPassword}
                            onChange={(e) => setEditForm({ ...editForm, wpPassword: e.target.value })}
                            placeholder="xxxx xxxx xxxx xxxx"
                            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                          />
                        </div>
                      </div>
                      <div className="flex items-center gap-2 justify-end">
                        <button
                          type="button"
                          onClick={() => setEditingSite(null)}
                          className="px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={editSaving}
                          className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition"
                        >
                          {editSaving ? 'Saving...' : 'Save Changes'}
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">{site.name}</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{site.wpUrl}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleEditSite(site)}
                          className="p-2 text-slate-400 hover:text-indigo-500 transition"
                          title="Edit site"
                        >
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDeleteSite(site.id)}
                          className="p-2 text-slate-400 hover:text-red-500 transition"
                          title="Delete site"
                        >
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'profile' && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Profile</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Name</label>
              <p className="text-slate-900 dark:text-white">{user?.name || '—'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Email</label>
              <p className="text-slate-900 dark:text-white">{user?.email}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Member since</label>
              <p className="text-slate-900 dark:text-white">
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '—'}
              </p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'billing' && (
        <div className="space-y-6">
          {loadingBilling ? (
            <div className="space-y-4">
              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
                <Skeleton className="h-6 w-32 mb-2" />
                <Skeleton className="h-8 w-24" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <PlanCardSkeleton />
                <PlanCardSkeleton />
                <PlanCardSkeleton />
              </div>
            </div>
          ) : (
            <>
              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">Current Plan</h2>
                <div className="flex items-center gap-3 mt-3">
                  <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                    {PLAN_DETAILS.find(p => p.id === currentPlan)?.name || 'Basic'}
                  </span>
                  {currentPlan !== 'basic' && (
                    <span className="px-2 py-1 text-xs font-medium bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-full">
                      Active
                    </span>
                  )}
                </div>
                {billingInfo?.subscription?.currentPeriodEnd && (
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Renews on {new Date(billingInfo.subscription.currentPeriodEnd).toLocaleDateString('en-IN')}
                  </p>
                )}
              </div>

              {billingInfo?.pendingPayments?.length > 0 && (
                <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4">
                  <p className="text-sm text-amber-800 dark:text-amber-200">
                    You have {billingInfo.pendingPayments.length} pending payment request(s) awaiting approval.
                  </p>
                </div>
              )}

              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Choose a Plan</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {PLAN_DETAILS.map((plan) => (
                    <div
                      key={plan.id}
                      className={`relative rounded-xl border-2 p-4 transition cursor-pointer ${
                        selectedPlan === plan.id
                          ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
                          : 'border-slate-200 dark:border-slate-700 hover:border-indigo-300'
                      }`}
                      onClick={() => setSelectedPlan(plan.id)}
                    >
                      {currentPlan === plan.id && (
                        <span className="absolute -top-2 -right-2 px-2 py-0.5 text-xs font-medium bg-indigo-500 text-white rounded-full">
                          Current
                        </span>
                      )}
                      <h3 className="font-semibold text-slate-900 dark:text-white">{plan.name}</h3>
                      <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                        {plan.price === 0 ? 'Free' : `₹${plan.price}`}
                        {plan.price > 0 && <span className="text-sm font-normal text-slate-500">/mo</span>}
                      </p>
                      <ul className="mt-3 space-y-1">
                        {plan.features.map((f, i) => (
                          <li key={i} className="text-sm text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                            <svg className="h-4 w-4 text-emerald-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            {f}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              {selectedPlan && selectedPlan !== 'basic' && selectedPlan !== currentPlan && (
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Pay via UPI</h2>
                  
                  <div className="flex flex-col md:flex-row gap-6">
                    <div className="flex-shrink-0">
                      <div className="bg-white rounded-lg border border-slate-200 p-3 inline-block">
                        <img 
                          src="/qr-code.png" 
                          alt="UPI QR Code" 
                          className="w-40 h-40 object-contain"
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'flex';
                          }}
                        />
                        <div className="hidden w-40 h-40 items-center justify-center bg-slate-100 rounded-lg">
                          <span className="text-slate-500 text-sm text-center px-4">QR Code<br/>Not Available</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex-1 space-y-4">
                      <div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Pay to UPI ID</p>
                        <p className="text-lg font-mono font-semibold text-slate-900 dark:text-white">{upiDetails?.upiId || 'acfcm@ptyes'}</p>
                      </div>
                      
                      <div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Amount to pay</p>
                        <p className="text-2xl font-bold text-emerald-600">
                          ₹{PLAN_DETAILS.find(p => p.id === selectedPlan)?.price}
                        </p>
                      </div>
                      
                      <div className="text-sm text-slate-500 dark:text-slate-400">
                        {upiDetails?.message || 'Please pay the exact amount and submit the transaction ID below'}
                      </div>
                      
                      <form onSubmit={handleSubmitPayment} className="space-y-3">
                        <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                            Transaction ID
                          </label>
                          <input
                            type="text"
                            value={transactionId}
                            onChange={(e) => setTransactionId(e.target.value)}
                            placeholder="Enter UPI transaction ID"
                            required
                            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={submitting || !transactionId.trim()}
                          className="w-full px-4 py-2.5 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition"
                        >
                          {submitting ? 'Submitting...' : 'Submit Payment Request'}
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              )}

              {currentPlan !== 'basic' && (
                <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-4">
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    <strong>Note:</strong> Your plan renews automatically. If you cancel, your plan will remain active until the end of the billing period.
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
