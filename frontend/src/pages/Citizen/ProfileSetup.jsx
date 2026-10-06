import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { villagesAPI } from '../../services/api';
import {
  User,
  MapPin,
  Briefcase,
  IndianRupee,
  Layers,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  Sparkles,
  Save
} from 'lucide-react';

const OCCUPATIONS = [
  { value: 'farmer', label: 'Farmer / Cultivator' },
  { value: 'artisan', label: 'Artisan / Traditional Craftsperson' },
  { value: 'laborer', label: 'Rural Laborer / Daily Wage Worker' },
  { value: 'small_business', label: 'Small Business / Shop Owner' },
  { value: 'unemployed', label: 'Unemployed / Job Seeker' },
];

const ProfileSetup = () => {
  const { profile, updateProfile, fetchProfile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [age, setAge] = useState(profile?.age || '');
  const [occupation, setOccupation] = useState(profile?.occupation || 'farmer');
  const [incomeRange, setIncomeRange] = useState(profile?.income_range || '');
  const [landOwnership, setLandOwnership] = useState(profile?.land_ownership !== undefined ? profile.land_ownership : '');
  const [villageId, setVillageId] = useState(profile?.village_id || '');

  const [villages, setVillages] = useState([]);
  const [loadingVillages, setLoadingVillages] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Fetch list of villages for dropdown
  useEffect(() => {
    const loadVillages = async () => {
      try {
        const res = await villagesAPI.getAll();
        setVillages(res.data);
        if (!villageId && res.data.length > 0 && !profile?.village_id) {
          setVillageId(res.data[0].id);
        }
      } catch (err) {
        console.error('Failed to load villages:', err);
      } finally {
        setLoadingVillages(false);
      }
    };
    loadVillages();
  }, [profile]);

  // Sync state if profile loads asynchronously
  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setAge(profile.age || '');
      setOccupation(profile.occupation || 'farmer');
      setIncomeRange(profile.income_range || '');
      setLandOwnership(profile.land_ownership !== undefined ? profile.land_ownership : '');
      if (profile.village_id) setVillageId(profile.village_id);
    }
  }, [profile]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!fullName.trim()) {
      setError('Please enter your full name');
      return;
    }
    const ageNum = parseInt(age, 10);
    if (isNaN(ageNum) || ageNum < 18 || ageNum > 120) {
      setError('Age must be between 18 and 120');
      return;
    }
    const incomeNum = parseInt(incomeRange, 10);
    if (isNaN(incomeNum) || incomeNum < 0) {
      setError('Please enter a valid annual income (0 or greater)');
      return;
    }
    const landNum = parseFloat(landOwnership);
    if (isNaN(landNum) || landNum < 0) {
      setError('Land ownership must be 0 or greater (in acres)');
      return;
    }

    setSaving(true);
    try {
      await updateProfile({
        full_name: fullName.trim(),
        age: ageNum,
        occupation,
        income_range: incomeNum,
        land_ownership: landNum,
        village_id: villageId ? parseInt(villageId, 10) : null,
      });

      setSuccess('Profile updated successfully!');
      setTimeout(() => {
        navigate('/profile', { replace: true });
      }, 1000);
    } catch (err) {
      console.error('Profile update error:', err);
      const detail = err.response?.data?.detail;
      if (typeof detail === 'string') {
        setError(detail);
      } else if (Array.isArray(detail)) {
        setError(detail.map((d) => d.msg).join(', '));
      } else {
        setError('Failed to save profile. Please check your data.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      {/* Container */}
      <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/60 border border-slate-100 p-8 sm:p-10 relative overflow-hidden">
        {/* Top Decorative linear gradient */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-linear-to-r from-emerald-500 via-teal-500 to-indigo-600"></div>

        {/* Heading */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xs">
            <Sparkles className="w-7 h-7" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {profile ? 'Edit Citizen Profile' : 'Complete Your Profile'}
          </h1>
          <p className="text-sm text-slate-500 mt-1.5 max-w-lg mx-auto">
            Provide your demographic and agricultural details to receive personalized government scheme recommendations and AI assistance.
          </p>
        </div>

        {/* Alerts */}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-3 text-red-700 text-sm">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-500" />
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3 text-emerald-700 text-sm">
            <CheckCircle className="w-5 h-5 shrink-0 mt-0.5 text-emerald-500" />
            <span>{success}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Full Name */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                Full Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <User className="w-5 h-5" />
                </div>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Kisan Patil"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            {/* Age */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                Age (Years)
              </label>
              <input
                type="number"
                required
                min="18"
                max="120"
                placeholder="e.g. 42"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
              />
            </div>

            {/* Village Selection */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                Village / Gram Panchayat
              </label>
              <div className="relative">
                <select
                  value={villageId}
                  onChange={(e) => setVillageId(e.target.value)}
                  disabled={loadingVillages}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all cursor-pointer"
                >
                  <option value="">Select your village</option>
                  {villages.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.district}, {v.state})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Occupation */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                Primary Occupation
              </label>
              <select
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all cursor-pointer"
              >
                {OCCUPATIONS.map((occ) => (
                  <option key={occ.value} value={occ.value}>
                    {occ.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Annual Income */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                Annual Household Income (INR)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <span className="font-bold text-sm">₹</span>
                </div>
                <input
                  type="number"
                  required
                  min="0"
                  step="1000"
                  placeholder="e.g. 180000"
                  value={incomeRange}
                  onChange={(e) => setIncomeRange(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            {/* Land Ownership */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                Land Ownership (Acres)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Layers className="w-5 h-5" />
                </div>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.1"
                  placeholder="e.g. 2.5 (Enter 0 if landless)"
                  value={landOwnership}
                  onChange={(e) => setLandOwnership(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1.5">
                Small & marginal farmers (under 5 acres) qualify for targeted agriculture subsidies.
              </p>
            </div>
          </div>

          {/* Submit CTA */}
          <button
            type="submit"
            disabled={saving}
            className="w-full py-3.5 px-4 rounded-xl bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold text-sm shadow-md shadow-emerald-600/25 flex items-center justify-center gap-2 transition-all disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {saving ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Saving Profile...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Profile Information</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfileSetup;
