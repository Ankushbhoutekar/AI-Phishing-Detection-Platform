import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, Zap, BarChart3, Globe, Mail, Lock, ChevronRight, AlertTriangle } from 'lucide-react';

const features = [
  { icon: Globe, title: 'URL Scanner', desc: 'Analyze any URL with Google Safe Browsing and VirusTotal APIs for real-time threat detection.' },
  { icon: Mail, title: 'Email Analyzer', desc: 'Paste suspicious email content to detect phishing keywords, fake urgency, and scam patterns.' },
  { icon: BarChart3, title: 'Risk Dashboard', desc: 'Track your scan history, view threat statistics, and monitor security trends over time.' },
  { icon: Lock, title: 'JWT Security', desc: 'Secure authentication system with encrypted passwords and token-based session management.' },
];

const stats = [
  { value: '99.2%', label: 'Detection Rate' },
  { value: '<1s', label: 'Scan Speed' },
  { value: '2 APIs', label: 'Threat Databases' },
  { value: '24/7', label: 'Protection' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 overflow-x-hidden">
      {/* Nav */}
      <nav className="fixed top-0 w-full z-50 bg-gray-950/80 backdrop-blur-xl border-b border-gray-800/50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-teal-500/20 border border-teal-500/30 flex items-center justify-center">
              <Shield className="w-4 h-4 text-teal-400" />
            </div>
            <span className="font-bold text-lg">PhishGuard</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/login" className="text-gray-400 hover:text-gray-100 transition-colors text-sm font-medium">Sign in</Link>
            <Link to="/register" className="btn-primary text-sm py-2">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6 text-center relative">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-teal-500/5 rounded-full blur-3xl" />
          <div className="absolute top-1/3 left-1/4 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="max-w-4xl mx-auto relative"
        >
          <div className="inline-flex items-center gap-2 bg-teal-500/10 border border-teal-500/20 rounded-full px-4 py-1.5 mb-6">
            <AlertTriangle className="w-3.5 h-3.5 text-teal-400" />
            <span className="text-teal-400 text-xs font-medium">Powered by Google Safe Browsing + VirusTotal</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
            Detect phishing
            <span className="gradient-text block">before it's too late</span>
          </h1>
          <p className="text-gray-400 text-lg md:text-xl mb-10 max-w-2xl mx-auto leading-relaxed">
            AI-powered platform to scan URLs, analyze emails, and identify phishing threats in real time. Protect yourself and your team.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="btn-primary text-base py-3 px-8 flex items-center gap-2 justify-center">
              Start Scanning Free <ChevronRight className="w-4 h-4" />
            </Link>
            <Link to="/login" className="btn-secondary text-base py-3 px-8">Sign In</Link>
          </div>
        </motion.div>
      </section>

      {/* Stats */}
      <section className="py-12 px-6">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * i }}
              className="text-center glass-card"
            >
              <p className="text-3xl font-bold gradient-text">{s.value}</p>
              <p className="text-gray-500 text-sm mt-1">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Everything you need to stay safe</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map(({ icon: Icon, title, desc }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * i }}
                className="glass-card hover:border-teal-500/20 transition-all duration-300 group"
              >
                <div className="w-10 h-10 rounded-xl bg-teal-500/15 border border-teal-500/20 flex items-center justify-center mb-4 group-hover:bg-teal-500/25 transition-colors">
                  <Icon className="w-5 h-5 text-teal-400" />
                </div>
                <h3 className="font-semibold text-gray-100 mb-2">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="max-w-2xl mx-auto text-center glass-card border-teal-500/20">
          <Shield className="w-12 h-12 text-teal-400 mx-auto mb-4" />
          <h2 className="text-3xl font-bold mb-4">Ready to protect yourself?</h2>
          <p className="text-gray-400 mb-8">Join thousands of users detecting phishing threats in real time.</p>
          <Link to="/register" className="btn-primary text-base py-3 px-10">Create Free Account</Link>
        </div>
      </section>

      <footer className="border-t border-gray-800/50 py-8 px-6 text-center text-gray-600 text-sm">
        <p>© 2024 PhishGuard. Built with MERN Stack + Security APIs.</p>
      </footer>
    </div>
  );
}
