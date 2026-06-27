import React, { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Globe, Mail, Clock, Filter, ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const RiskBadge = ({ result }) => {
  const classes = { safe: 'risk-safe', suspicious: 'risk-suspicious', malicious: 'risk-malicious', unknown: 'risk-unknown' };
  return <span className={classes[result] || 'risk-unknown'}>{result}</span>;
};

const LevelBadge = ({ level }) => {
  const cls = {
    low: 'bg-green-500/10 text-green-400 border-green-500/20',
    medium: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    high: 'bg-red-500/10 text-red-400 border-red-500/20',
    critical: 'bg-red-600/20 text-red-300 border-red-600/30',
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-mono border ${cls[level] || cls.low}`}>
      {level}
    </span>
  );
};

export default function HistoryPage() {
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [filters, setFilters] = useState({ type: '', result: '' });
  const [selectedScan, setSelectedScan] = useState(null);

  const fetchHistory = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10, ...filters });
      const { data } = await api.get(`/scan/history?${params}`);
      setScans(data.scans);
      setPagination(data.pagination);
    } catch (e) {
      toast.error('Failed to load history');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchHistory(1); }, [fetchHistory]);

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-100">Scan History</h1>
          <p className="text-gray-500 mt-1">{pagination.total} total scans</p>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-500" />
          <select
            value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
            className="bg-gray-800 border border-gray-700 text-gray-300 text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-teal-500/50"
          >
            <option value="">All Types</option>
            <option value="url">URL</option>
            <option value="email">Email</option>
          </select>
          <select
            value={filters.result}
            onChange={(e) => setFilters({ ...filters, result: e.target.value })}
            className="bg-gray-800 border border-gray-700 text-gray-300 text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-teal-500/50"
          >
            <option value="">All Results</option>
            <option value="safe">Safe</option>
            <option value="suspicious">Suspicious</option>
            <option value="malicious">Malicious</option>
          </select>
        </div>
      </div>

      <div className="glass-card">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-7 h-7 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : scans.length === 0 ? (
          <div className="text-center py-16">
            <Clock className="w-10 h-10 text-gray-700 mx-auto mb-3" />
            <p className="text-gray-500">No scans found</p>
          </div>
        ) : (
          <>
            {/* Table header */}
            <div className="hidden sm:grid grid-cols-12 gap-4 px-4 py-2 text-xs font-semibold text-gray-600 uppercase tracking-wider border-b border-gray-800">
              <div className="col-span-1">Type</div>
              <div className="col-span-5">Content</div>
              <div className="col-span-2">Result</div>
              <div className="col-span-2">Level</div>
              <div className="col-span-1">Score</div>
              <div className="col-span-1">Date</div>
            </div>

            <div className="divide-y divide-gray-800/50">
              {scans.map((scan, i) => (
                <motion.div
                  key={scan._id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  className="grid grid-cols-2 sm:grid-cols-12 gap-4 px-4 py-3 hover:bg-gray-800/30 transition-colors items-center cursor-pointer"
                  onClick={() => setSelectedScan(selectedScan?._id === scan._id ? null : scan)}
                >
                  <div className="col-span-1 flex justify-center">
                    {scan.scanType === 'url'
                      ? <Globe className="w-4 h-4 text-teal-400" />
                      : <Mail className="w-4 h-4 text-indigo-400" />}
                  </div>
                  <div className="col-span-1 sm:col-span-5">
                    <p className="text-sm text-gray-300 font-mono truncate max-w-xs">{scan.content}</p>
                  </div>
                  <div className="col-span-1 sm:col-span-2"><RiskBadge result={scan.result} /></div>
                  <div className="col-span-1 sm:col-span-2 hidden sm:block"><LevelBadge level={scan.riskLevel} /></div>
                  <div className="col-span-1 hidden sm:block">
                    <span className="text-sm font-mono text-gray-400">{scan.riskScore}%</span>
                  </div>
                  <div className="col-span-1 hidden sm:block">
                    <span className="text-xs text-gray-600">{new Date(scan.createdAt).toLocaleDateString()}</span>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Detail drawer */}
            {selectedScan && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="border-t border-gray-800 p-5 bg-gray-800/30"
              >
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-600 mb-1">Full Content</p>
                    <p className="text-sm text-gray-300 font-mono break-all bg-gray-800 rounded-lg p-3">{selectedScan.content}</p>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Scan ID</p>
                      <p className="text-sm font-mono text-gray-400">{selectedScan._id}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Scanned At</p>
                      <p className="text-sm text-gray-400">{new Date(selectedScan.createdAt).toLocaleString()}</p>
                    </div>
                    <div className="flex gap-2">
                      <RiskBadge result={selectedScan.result} />
                      <LevelBadge level={selectedScan.riskLevel} />
                      <span className="text-xs text-gray-500 font-mono bg-gray-800 px-2 py-1 rounded-full">{selectedScan.riskScore}/100</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="flex items-center justify-between pt-4 border-t border-gray-800 mt-2">
                <p className="text-sm text-gray-600">
                  Page {pagination.page} of {pagination.pages}
                </p>
                <div className="flex gap-2">
                  <button
                    disabled={pagination.page <= 1}
                    onClick={() => fetchHistory(pagination.page - 1)}
                    className="btn-secondary py-1.5 px-3 disabled:opacity-40"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    disabled={pagination.page >= pagination.pages}
                    onClick={() => fetchHistory(pagination.page + 1)}
                    className="btn-secondary py-1.5 px-3 disabled:opacity-40"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
