import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Shield, AlertTriangle, Activity, BarChart2, UserCheck, UserX, FileText, Loader2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import api from '../utils/api';
import toast from 'react-hot-toast';

const RiskBadge = ({ result }) => {
  const classes = { safe: 'risk-safe', suspicious: 'risk-suspicious', malicious: 'risk-malicious', unknown: 'risk-unknown' };
  return <span className={classes[result] || 'risk-unknown'}>{result}</span>;
};

export default function AdminPage() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [scans, setScans] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, scansRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users?limit=8'),
        api.get('/admin/scans?limit=10'),
      ]);
      setStats(statsRes.data.stats);
      setUsers(usersRes.data.users);
      setScans(scansRes.data.scans);
    } catch (e) {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleToggleUser = async (userId) => {
    try {
      const { data } = await api.put(`/admin/users/${userId}/toggle`);
      setUsers((prev) => prev.map((u) => (u._id === userId ? { ...u, isActive: !u.isActive } : u)));
      toast.success(data.message);
    } catch (e) {
      toast.error('Failed to update user');
    }
  };

  const handleGenerateReport = async (type) => {
    setGenerating(true);
    try {
      const { data } = await api.post('/admin/reports/generate', { reportType: type });
      toast.success('Report generated successfully');
    } catch (e) {
      toast.error('Failed to generate report');
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const dailyData = stats?.dailyActivity?.map((d) => ({ date: d._id.slice(5), scans: d.count })) || [];

  return (
    <div className="max-w-7xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-100">Admin Panel</h1>
          <p className="text-gray-500 mt-1">System overview and management</p>
        </div>
        <div className="flex gap-2">
          {['daily', 'weekly', 'monthly'].map((type) => (
            <button
              key={type}
              disabled={generating}
              onClick={() => handleGenerateReport(type)}
              className="btn-secondary text-xs py-1.5 capitalize flex items-center gap-1"
            >
              {generating ? <Loader2 className="w-3 h-3 animate-spin" /> : <FileText className="w-3 h-3" />}
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Users, label: 'Total Users', value: stats?.totalUsers ?? 0, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
          { icon: Shield, label: 'Total Scans', value: stats?.totalScans ?? 0, color: 'text-teal-400', bg: 'bg-teal-500/10' },
          { icon: AlertTriangle, label: 'Malicious', value: stats?.maliciousScans ?? 0, color: 'text-red-400', bg: 'bg-red-500/10' },
          { icon: Activity, label: "Today's Scans", value: stats?.todayScans ?? 0, color: 'text-green-400', bg: 'bg-green-500/10' },
        ].map(({ icon: Icon, label, value, color, bg }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="stat-card">
            <div className={`w-9 h-9 rounded-xl ${bg} flex items-center justify-center`}>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            <p className="text-2xl font-bold text-gray-100 mt-1">{value}</p>
            <p className="text-gray-500 text-sm">{label}</p>
          </motion.div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-800">
        {['overview', 'users', 'scans'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2.5 text-sm font-medium capitalize transition-colors border-b-2 -mb-px ${
              activeTab === tab
                ? 'border-teal-500 text-teal-400'
                : 'border-transparent text-gray-500 hover:text-gray-300'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Overview */}
      {activeTab === 'overview' && (
        <div className="grid lg:grid-cols-2 gap-6">
          {dailyData.length > 0 && (
            <div className="glass-card">
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
                Daily Activity (Last 7 Days)
              </h2>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={dailyData}>
                  <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: '8px', color: '#f3f4f6' }}
                  />
                  <Bar dataKey="scans" fill="#14b8a6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="glass-card space-y-3">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Results Distribution</h2>
            {(stats?.scansByResult || []).map((item) => {
              const colors = { safe: 'bg-green-500', suspicious: 'bg-amber-500', malicious: 'bg-red-500', unknown: 'bg-gray-500' };
              const pct = stats.totalScans > 0 ? Math.round((item.count / stats.totalScans) * 100) : 0;
              return (
                <div key={item._id}>
                  <div className="flex justify-between text-xs text-gray-400 mb-1">
                    <span className="capitalize">{item._id}</span>
                    <span>{item.count} ({pct}%)</span>
                  </div>
                  <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${colors[item._id] || 'bg-gray-500'}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Users */}
      {activeTab === 'users' && (
        <div className="glass-card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-600 uppercase tracking-wider border-b border-gray-800">
                <th className="pb-3 pr-4">User</th>
                <th className="pb-3 pr-4">Role</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 pr-4">Total Scans</th>
                <th className="pb-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/50">
              {users.map((user) => (
                <tr key={user._id} className="hover:bg-gray-800/30 transition-colors">
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-teal-500/15 flex items-center justify-center text-teal-400 font-bold text-sm">
                        {user.name[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="text-gray-200 font-medium">{user.name}</p>
                        <p className="text-gray-600 text-xs">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-4">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${user.role === 'admin' ? 'bg-indigo-500/15 text-indigo-400' : 'bg-gray-700 text-gray-400'}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <span className={`flex items-center gap-1 text-xs ${user.isActive ? 'text-green-400' : 'text-red-400'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${user.isActive ? 'bg-green-400' : 'bg-red-400'}`} />
                      {user.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-gray-400 font-mono">{user.totalScans}</td>
                  <td className="py-3">
                    {user.role !== 'admin' && (
                      <button
                        onClick={() => handleToggleUser(user._id)}
                        className={`text-xs flex items-center gap-1 px-3 py-1.5 rounded-lg border transition-colors ${
                          user.isActive
                            ? 'border-red-500/30 text-red-400 hover:bg-red-500/10'
                            : 'border-green-500/30 text-green-400 hover:bg-green-500/10'
                        }`}
                      >
                        {user.isActive ? <><UserX className="w-3 h-3" /> Deactivate</> : <><UserCheck className="w-3 h-3" /> Activate</>}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Scans */}
      {activeTab === 'scans' && (
        <div className="glass-card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-600 uppercase tracking-wider border-b border-gray-800">
                <th className="pb-3 pr-4">User</th>
                <th className="pb-3 pr-4">Type</th>
                <th className="pb-3 pr-4">Content</th>
                <th className="pb-3 pr-4">Result</th>
                <th className="pb-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/50">
              {scans.map((scan) => (
                <tr key={scan._id} className="hover:bg-gray-800/30 transition-colors">
                  <td className="py-3 pr-4 text-gray-400">{scan.userId?.name || 'Unknown'}</td>
                  <td className="py-3 pr-4">
                    <span className="text-xs font-mono uppercase px-2 py-1 rounded bg-gray-800 text-gray-400">{scan.scanType}</span>
                  </td>
                  <td className="py-3 pr-4 max-w-xs">
                    <p className="text-gray-300 text-xs font-mono truncate">{scan.content}</p>
                  </td>
                  <td className="py-3 pr-4"><RiskBadge result={scan.result} /></td>
                  <td className="py-3 text-gray-600 text-xs">{new Date(scan.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
