import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { healthAPI } from '../../services/api';
import { Shield, User, LogOut, Activity, Sparkles, Award, UserCheck, LayoutDashboard, AlertCircle } from 'lucide-react';

const Navbar = () => {
  const { user, profile, role, isAuthenticated, isOfficial, isCitizen, hasProfile, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [health, setHealth] = useState({ status: 'checking', database: 'unknown' });

  useEffect(() => {
    const fetchHealth = async () => {
      try {
        const res = await healthAPI.check();
        setHealth(res.data);
      } catch (err) {
        setHealth({ status: 'offline', database: 'disconnected' });
      }
    };
    fetchHealth();
    const interval = setInterval(fetchHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left: Logo & Nav Links */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-linear-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform duration-200">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xl font-extrabold tracking-tight bg-linear-to-r from-emerald-700 to-teal-600 bg-clip-text text-transparent">
                  GramVikas
                </span>
                <span className="hidden sm:inline-block ml-2 text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  AI Village Platform
                </span>
              </div>
            </Link>

            {/* Nav Menu */}
            {isAuthenticated && (
              <nav className="hidden md:flex items-center gap-1.5">
                <Link
                  to="/dashboard"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                    isActive('/dashboard')
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Dashboard</span>
                </Link>

                <Link
                  to="/schemes"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                    isActive('/schemes')
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Award className="w-4 h-4" />
                  <span>Schemes Portal</span>
                </Link>

                {isCitizen && (
                  <Link
                    to="/profile"
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                      isActive('/profile') || isActive('/profile/setup')
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>Citizen Profile</span>
                    {!hasProfile && (
                      <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                    )}
                  </Link>
                )}
              </nav>
            )}
          </div>

          {/* Right Section: Telemetry & User controls */}
          <div className="flex items-center gap-4">
            {/* Live Backend Health Status Badge */}
            <div className="hidden lg:flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-xs font-medium text-slate-600 border border-slate-200">
              <Activity className="w-3.5 h-3.5 text-slate-500" />
              <span>Backend:</span>
              {health.status === 'healthy' ? (
                <span className="flex items-center gap-1 text-emerald-600 font-semibold">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  Active
                </span>
              ) : (
                <span className="flex items-center gap-1 text-amber-600 font-semibold">
                  <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                  {health.status}
                </span>
              )}
            </div>

            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                {/* Citizen incomplete profile quick reminder */}
                {isCitizen && !hasProfile && (
                  <Link
                    to="/profile/setup"
                    className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 animate-pulse"
                  >
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Complete Profile</span>
                  </Link>
                )}

                {/* User Role Tag */}
                <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-50 border border-slate-200">
                  {isOfficial ? (
                    <Shield className="w-4 h-4 text-indigo-600" />
                  ) : (
                    <User className="w-4 h-4 text-emerald-600" />
                  )}
                  <div className="text-left">
                    <p className="text-xs font-semibold text-slate-800 leading-none">
                      {profile?.full_name || user?.phone_number || 'User'}
                    </p>
                    <p className="text-[10px] uppercase font-bold tracking-wider text-slate-500 leading-none mt-1">
                      {isOfficial ? 'Panchayat Official' : 'Citizen'}
                    </p>
                  </div>
                </div>

                {/* Logout Button */}
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:text-emerald-700 hover:bg-slate-100 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm shadow-emerald-600/30 transition-colors"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
