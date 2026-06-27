import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, Globe, Mail, AlertTriangle, CheckCircle, TrendingUp, Clock } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { Link } from 'react-router-dom';

const COLORS = { safe: '#22c55e', suspicious: '#f59e0b', malicious: '#ef4444', unknown: '#6b7280' };

const RiskBadge = ({ result }) => {
  const classes = {
    safe: 'risk-safe',
    suspicious: 'risk-suspicious',
    malicious: 'risk-malicious',
    unknown: 'risk-unknown',
  };
  return <span className={classes[result] || 'risk-unknown'}>{result}</span>;
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get('/scan/stats');
        setStats(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const pieData = stats
    ? [
        { name: 'Safe', value: stats.stats.safe, color: COLORS.safe },
        { name: 'Suspicious', value: stats.stats.suspicious, color: COLORS.suspicious },
        { name: 'Malicious', value: stats.stats.malicious, color: COLORS.malicious },
      ].filter((d) => d.value > 0)
    : [];

  const barData = stats
    ? [
        { name: 'URL Scans', value: stats.stats.urlScans, fill: '#14b8a6' },
        { name: 'Email Scans', value: stats.stats.emailScans, fill: '#818cf8' },
      ]
    : [];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-gray-100">
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'},{' '}
          <span className="gradient-text">{user?.name?.split(' ')[0]}</span>
        </h1>
        <p className="text-gray-500 mt-1">Here's your security overview</p>
      </motion.div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Shield, label: 'Total Scans', value: stats?.stats.total ?? 0, color: 'text-teal-400', bg: 'bg-teal-500/10' },
          { icon: CheckCircle, label: 'Safe', value: stats?.stats.safe ?? 0, color: 'text-green-400', bg: 'bg-green-500/10' },
          { icon: AlertTriangle, label: 'Suspicious', value: stats?.stats.suspicious ?? 0, color: 'text-amber-400', bg: 'bg-amber-500/10' },
          { icon: TrendingUp, label: 'Malicious', value: stats?.stats.malicious ?? 0, color: 'text-red-400', bg: 'bg-red-500/10' },
        ].map(({ icon: Icon, label, value, color, bg }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="stat-card"
          >
            <div className={`w-9 h-9 rounded-xl ${bg} flex items-center justify-center`}>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            <p className="text-2xl font-bold text-gray-100 mt-1">{value}</p>
            <p className="text-gray-500 text-sm">{label}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      {stats?.stats.total > 0 ? (
        <div className="grid lg:grid-cols-2 gap-6">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="glass-card">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Results Breakdown</h2>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={4} dataKey="value">
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: '8px', color: '#f3f4f6' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-4 mt-2">
              {pieData.map((d) => (
                <div key={d.name} className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
                  <span className="text-xs text-gray-400">{d.name} ({d.value})</span>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="glass-card">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Scans by Type</h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={barData} barSize={40}>
                <XAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: '8px', color: '#f3f4f6' }}
                />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {barData.map((d, i) => (
                    <Cell key={i} fill={d.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        </div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card text-center py-12">
          <Shield className="w-12 h-12 text-gray-700 mx-auto mb-4" />
          <h3 className="text-gray-400 font-medium mb-2">No scans yet</h3>
          <p className="text-gray-600 text-sm mb-6">Start scanning URLs or emails to see your security stats here.</p>
          <Link to="/scanner" className="btn-primary">Run Your First Scan</Link>
        </motion.div>
      )}

      {/* Recent scans */}
      {stats?.recentScans?.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="glass-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Recent Scans</h2>
            <Link to="/history" className="text-teal-400 text-xs hover:text-teal-300 flex items-center gap-1">
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {stats.recentScans.map((scan) => (
              <div key={scan._id} className="flex items-center gap-4 p-3 bg-gray-800/40 rounded-xl hover:bg-gray-800/60 transition-colors">
                <div className="w-8 h-8 rounded-lg bg-gray-800 flex items-center justify-center flex-shrink-0">
                  {scan.scanType === 'url' ? <Globe className="w-4 h-4 text-teal-400" /> : <Mail className="w-4 h-4 text-indigo-400" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-300 truncate font-mono">{scan.content}</p>
                  <p className="text-xs text-gray-600 flex items-center gap-1 mt-0.5">
                    <Clock className="w-3 h-3" />
                    {new Date(scan.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500 font-mono">{scan.riskScore}%</span>
                  <RiskBadge result={scan.result} />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
