import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { healthAPI } from '../services/api';
import {
  User,
  Shield,
  CheckCircle2,
  FileText,
  Bot,
  AlertCircle,
  MapPin,
  TrendingUp,
  Award,
  Sparkles,
  Layers,
  Database,
  Server,
  ChevronRight,
  UserCheck
} from 'lucide-react';

const Dashboard = () => {
  const { user, profile, role, isOfficial, isCitizen, hasProfile } = useAuth();
  const [healthData, setHealthData] = useState({ status: 'loading', database: 'loading', service: 'GramVikas' });

  useEffect(() => {
    const fetchHealth = async () => {
      try {
        const res = await healthAPI.check();
        setHealthData(res.data);
      } catch (err) {
        setHealthData({ status: 'offline', database: 'disconnected', service: 'GramVikas' });
      }
    };
    fetchHealth();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner */}
      <div className="relative rounded-3xl bg-linear-to-r from-emerald-800 via-teal-800 to-slate-900 text-white p-8 sm:p-10 shadow-xl overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute right-32 top-0 w-64 h-64 bg-teal-400/10 rounded-full blur-2xl pointer-events-none"></div>

        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold mb-4 border border-emerald-400/20 backdrop-blur-xs">
            <Sparkles className="w-3.5 h-3.5" />
            <span>GramVikas System Activated</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Welcome, {profile?.full_name || user?.phone_number || 'Citizen'}!
          </h1>
          <p className="text-emerald-100/80 text-sm sm:text-base mt-2 font-normal">
            You are signed in as <span className="font-bold text-white uppercase">{role}</span>. Access AI-assisted schemes, grievance tracking, and village governance intelligence.
          </p>
        </div>
      </div>

      {/* Citizen Profile Onboarding Prompt if Incomplete */}
      {isCitizen && !hasProfile && (
        <div className="p-6 bg-linear-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-3xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <UserCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-amber-950">
                Complete Your Citizen Profile
              </h3>
              <p className="text-xs text-amber-800 mt-1">
                Enter your age, occupation, income, and land details to get accurate, personalized government scheme matching.
              </p>
            </div>
          </div>
          <Link
            to="/profile/setup"
            className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-semibold shadow-xs shrink-0 transition-colors"
          >
            Complete Profile Now &rarr;
          </Link>
        </div>
      )}

      {/* Grid: Profile & System Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* User Identity Card */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Citizen Identity & Demographics
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                Active
              </span>
            </div>

            <div className="flex items-center gap-4 mb-4">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-md ${
                isOfficial ? 'bg-indigo-600 shadow-indigo-500/20' : 'bg-emerald-600 shadow-emerald-500/20'
              }`}>
                {isOfficial ? <Shield className="w-7 h-7" /> : <User className="w-7 h-7" />}
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {profile?.full_name || user?.phone_number}
                </h3>
                <p className="text-xs font-semibold text-slate-500">
                  Role: <span className="text-slate-800">{role}</span>
                </p>
                {profile?.village && (
                  <p className="text-xs text-emerald-600 font-medium flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{profile.village.name} ({profile.village.district})</span>
                  </p>
                )}
              </div>
            </div>

            {profile ? (
              <div className="space-y-2 text-xs text-slate-600 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                <div className="flex justify-between">
                  <span className="text-slate-500">Occupation:</span>
                  <span className="font-semibold text-slate-800 capitalize">{profile.occupation}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Annual Income:</span>
                  <span className="font-semibold text-slate-800">INR {profile.income_range?.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Land Holding:</span>
                  <span className="font-semibold text-slate-800">{profile.land_ownership} Acres</span>
                </div>
              </div>
            ) : (
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-500 text-center">
                Profile incomplete. Set up profile to see demographic summary.
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
            <span className="text-[11px] text-slate-400">Phone: {user?.phone_number}</span>
            {isCitizen && (
              <Link to="/profile" className="text-xs font-semibold text-emerald-600 hover:text-emerald-700">
                View Full Profile &rarr;
              </Link>
            )}
          </div>
        </div>

        {/* Backend & Database Telemetry */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Backend Telemetry
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 flex items-center gap-1">
                <Server className="w-3 h-3" />
                FastAPI 3.11+
              </span>
            </div>

            <div className="space-y-3.5">
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                    <Server className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">FastAPI Service</h4>
                    <p className="text-[10px] text-slate-500">Uvicorn ASGI Engine</p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                  {healthData.status}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center">
                    <Database className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">SQLite Database</h4>
                    <p className="text-[10px] text-slate-500">gramvikas.db (Foreign Keys ON)</p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                  {healthData.database}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-400 text-center">
            Zero cloud DB dependency • Local encrypted SQLite architecture
          </div>
        </div>

        {/* Quick Portal Card */}
        <div className="bg-linear-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Welfare Schemes Gateway
              </span>
              <Award className="w-4 h-4 text-emerald-400" />
            </div>
            <h3 className="text-xl font-bold mb-2">Government Schemes</h3>
            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              Explore national and state agriculture, housing, skill development, and health programs with real-time rule eligibility.
            </p>
          </div>
          <Link
            to="/schemes"
            className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 shadow-xs transition-colors"
          >
            <span>Browse Scheme Portal</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Feature Navigation Modules */}
      <div>
        <h2 className="text-xl font-black text-slate-900 tracking-tight mb-4">
          GramVikas Platform Modules
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Module: Scheme Portal */}
          <Link
            to="/schemes"
            className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:border-emerald-300 hover:shadow-md transition-all group block"
          >
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1 group-hover:text-emerald-700 transition-colors">
              Scheme Directory & Sync
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed mb-3">
              Browse public scheme catalog, sync updates, and check structured eligibility criteria.
            </p>
            <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
              Explore Schemes &rarr;
            </span>
          </Link>

          {/* Module: Citizen Profile */}
          <Link
            to="/profile"
            className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:border-teal-300 hover:shadow-md transition-all group block"
          >
            <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
              <UserCheck className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1 group-hover:text-teal-700 transition-colors">
              Citizen Profiles & Village
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed mb-3">
              Manage demographic, income, land holding attributes, and local Gram Panchayat association.
            </p>
            <span className="text-xs font-semibold text-teal-600 flex items-center gap-1">
              Manage Profile &rarr;
            </span>
          </Link>

          {/* Module: GramAI Advisory (Coming in Prompt 8/9) */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs opacity-90">
            <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-4">
              <Bot className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1">GramAI Advisory</h3>
            <p className="text-xs text-slate-500 leading-relaxed mb-3">
              Local RAG semantic search (MiniLM) and Groq LLM inference for rural welfare inquiries.
            </p>
            <span className="text-xs font-semibold text-purple-600">
              RAG Foundation Ready
            </span>
          </div>

          {/* Module: Village GIS & Grievances (Coming in Prompt 7/10) */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs opacity-90">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
              <MapPin className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1">GIS & Village Pulse</h3>
            <p className="text-xs text-slate-500 leading-relaxed mb-3">
              Leaflet spatial resource mapping and Village Pulse development indicators scorecards.
            </p>
            <span className="text-xs font-semibold text-indigo-600">
              Module Configured
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
