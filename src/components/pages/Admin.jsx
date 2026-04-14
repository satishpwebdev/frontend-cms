import { useState, useEffect } from 'react';
import { useStore } from '../../store/useStore';
import { adminApi } from '../../utils/apiClient';
import { PLAN_DETAILS, getPlanById } from '../../config/plans';

export default function Admin() {
  const user = useStore((s) => s.user);
  const addToast = useStore((s) => s.addToast);

  const [activeTab, setActiveTab] = useState('payments');
  const [payments, setPayments] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(null);

  useEffect(() => {
    if (user?.isAdmin) {
      loadData();
    }
  }, [activeTab]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'payments') {
        const res = await adminApi.getPayments();
        setPayments(res.data);
      } else {
        const res = await adminApi.getUsers();
        setUsers(res.data);
      }
    } catch (err) {
      addToast('error', 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    setProcessing(id);
    try {
      await adminApi.approvePayment(id);
      addToast('success', 'Payment approved');
      await loadData();
    } catch (err) {
      addToast('error', err.response?.data?.error || 'Failed to approve payment');
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async (id) => {
    const reason = prompt('Enter rejection reason (optional):');
    setProcessing(id);
    try {
      await adminApi.rejectPayment(id, reason);
      addToast('success', 'Payment rejected');
      await loadData();
    } catch (err) {
      addToast('error', err.response?.data?.error || 'Failed to reject payment');
    } finally {
      setProcessing(null);
    }
  };

  const handleUpdatePlan = async (userId, plan) => {
    try {
      await adminApi.updateUserPlan(userId, plan);
      addToast('success', 'Plan updated');
      await loadData();
    } catch (err) {
      addToast('error', err.response?.data?.error || 'Failed to update plan');
    }
  };

  if (!user?.isAdmin) {
    return (
      <div className="p-4 sm:p-6 max-w-4xl">
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6 text-center">
          <h2 className="text-lg font-semibold text-red-800 dark:text-red-200">Access Denied</h2>
          <p className="text-sm text-red-600 dark:text-red-400 mt-1">You do not have admin privileges.</p>
        </div>
      </div>
    );
  }

  const pendingPayments = payments.filter(p => p.status === 'pending');

  return (
    <div className="p-4 sm:p-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Admin Panel</h1>
        <span className="px-3 py-1 text-xs font-medium bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 rounded-full">
          Admin
        </span>
      </div>

      <div className="flex gap-1 mb-6 bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
        {[
          { id: 'payments', label: 'Payments', badge: pendingPayments.length },
          { id: 'users', label: 'Users' },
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
            {tab.badge > 0 && (
              <span className="ml-2 px-1.5 py-0.5 text-xs font-medium bg-amber-500 text-white rounded-full">
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin h-8 w-8 border-4 border-indigo-500 border-t-transparent rounded-full"></div>
        </div>
      ) : activeTab === 'payments' ? (
        <div className="space-y-4">
          {pendingPayments.length > 0 && (
            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
              <p className="text-sm text-amber-800 dark:text-amber-200">
                {pendingPayments.length} pending payment request(s) awaiting review
              </p>
            </div>
          )}

          {payments.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-8 text-center">
              <p className="text-slate-500 dark:text-slate-400">No payment requests yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {payments.map((payment) => (
                <div
                  key={payment.id}
                  className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4"
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-slate-900 dark:text-white">
                          {payment.user?.email || 'Unknown User'}
                        </p>
                        <span
                          className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                            payment.status === 'pending'
                              ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                              : payment.status === 'approved'
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                              : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                          }`}
                        >
                          {payment.status}
                        </span>
                      </div>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        Plan: <span className="font-medium text-slate-700 dark:text-slate-300">{getPlanById(payment.plan).name}</span>
                        {' | '}
                        Amount: <span className="font-medium text-emerald-600">₹{payment.amount}</span>
                      </p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        Transaction ID: <span className="font-mono text-slate-700 dark:text-slate-300">{payment.transactionId}</span>
                      </p>
                      <p className="text-xs text-slate-400 dark:text-slate-500">
                        Submitted: {new Date(payment.createdAt).toLocaleString('en-IN')}
                      </p>
                      {payment.adminNote && (
                        <p className="text-sm text-red-600 dark:text-red-400">
                          Note: {payment.adminNote}
                        </p>
                      )}
                    </div>
                    {payment.status === 'pending' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleApprove(payment.id)}
                          disabled={processing === payment.id}
                          className="px-3 py-1.5 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 disabled:opacity-50 transition"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleReject(payment.id)}
                          disabled={processing === payment.id}
                          className="px-3 py-1.5 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50 transition"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {users.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-8 text-center">
              <p className="text-slate-500 dark:text-slate-400">No users yet</p>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
              <table className="w-full">
                <thead className="bg-slate-50 dark:bg-slate-800">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">User</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Plan</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Joined</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900 dark:text-white">{u.email}</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{u.name || '—'}</p>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={u.subscription?.plan || 'basic'}
                          onChange={(e) => handleUpdatePlan(u.id, e.target.value)}
                          className="px-2 py-1 text-sm rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                        >
                          {PLAN_DETAILS.map((plan) => (
                            <option key={plan.id} value={plan.id}>
                              {plan.name} ({plan.price === 0 ? 'Free' : `₹${plan.price}`})
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400">
                        {new Date(u.createdAt).toLocaleDateString('en-IN')}
                      </td>
                      <td className="px-4 py-3">
                        {u.isAdmin && (
                          <span className="px-2 py-1 text-xs font-medium bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 rounded">
                            Admin
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
