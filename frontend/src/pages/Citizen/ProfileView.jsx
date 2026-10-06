import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  User,
  MapPin,
  Briefcase,
  IndianRupee,
  Layers,
  Edit,
  CheckCircle2,
  Award,
  Sparkles,
  ArrowRight,
  ShieldAlert
} from 'lucide-react';

const ProfileView = () => {
  const { user, profile, isCitizen } = useAuth();
  const navigate = useNavigate();

  if (!profile) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
          <div className="w-14 h-14 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-amber-100">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">
            No Citizen Profile Found
          </h2>
          <p className="text-sm text-slate-500 mb-6 max-w-md mx-auto">
            You have not set up your citizen profile yet. Complete your profile to unlock rule-based scheme recommendations and AI guidance.
          </p>
          <Link
            to="/profile/setup"
            className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl shadow-md transition-colors"
          >
            <span>Complete Profile Setup</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-lg shadow-emerald-600/20 font-black text-2xl">
            {profile.full_name?.charAt(0) || 'C'}
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-2xl font-black text-slate-900">
                {profile.full_name}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                Verified Citizen
              </span>
            </div>
            <p className="text-xs text-slate-500 flex items-center gap-1.5">
              <span>Phone:</span>
              <span className="font-semibold text-slate-700">{user?.phone_number}</span>
              <span>•</span>
              <span>Profile ID: #{profile.id}</span>
            </p>
          </div>
        </div>

        <Link
          to="/profile/setup"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-xs transition-colors"
        >
          <Edit className="w-3.5 h-3.5" />
          <span>Edit Profile</span>
        </Link>
      </div>

      {/* Profile Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Economic & Demographic Data */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Demographic & Economic Attributes
          </h3>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
              <div className="flex items-center gap-2.5 text-xs text-slate-600">
                <User className="w-4 h-4 text-slate-400" />
                <span>Age</span>
              </div>
              <span className="text-xs font-bold text-slate-900">{profile.age} Years</span>
            </div>

            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
              <div className="flex items-center gap-2.5 text-xs text-slate-600">
                <Briefcase className="w-4 h-4 text-slate-400" />
                <span>Primary Occupation</span>
              </div>
              <span className="text-xs font-bold text-slate-900 capitalize">{profile.occupation}</span>
            </div>

            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
              <div className="flex items-center gap-2.5 text-xs text-slate-600">
                <IndianRupee className="w-4 h-4 text-slate-400" />
                <span>Annual Household Income</span>
              </div>
              <span className="text-xs font-bold text-emerald-700">
                INR {profile.income_range?.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
              <div className="flex items-center gap-2.5 text-xs text-slate-600">
                <Layers className="w-4 h-4 text-slate-400" />
                <span>Land Holding Area</span>
              </div>
              <span className="text-xs font-bold text-slate-900">{profile.land_ownership} Acres</span>
            </div>
          </div>
        </div>

        {/* Village & Geographic Data */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">
              Assigned Village & Jurisdiction
            </h3>

            {profile.village ? (
              <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{profile.village.name}</h4>
                    <p className="text-xs text-slate-500">
                      {profile.village.district} District, {profile.village.state}
                    </p>
                  </div>
                </div>

                {profile.village.latitude && profile.village.longitude && (
                  <div className="text-[11px] font-mono text-slate-500 bg-white/70 p-2 rounded-lg border border-slate-100">
                    Coordinates: {profile.village.latitude.toFixed(4)}° N, {profile.village.longitude.toFixed(4)}° E
                  </div>
                )}
              </div>
            ) : (
              <div className="p-4 bg-slate-50 rounded-xl text-center text-xs text-slate-500">
                No village selected. Please update your profile to associate with a village.
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100">
            <Link
              to="/schemes"
              className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 shadow-xs transition-colors"
            >
              <Award className="w-4 h-4" />
              <span>Browse Government Schemes</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileView;
