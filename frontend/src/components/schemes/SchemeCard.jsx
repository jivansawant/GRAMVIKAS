import React from 'react';
import { Award, Building2, CheckCircle2, ChevronRight, FileText, IndianRupee, Layers } from 'lucide-react';

const CATEGORY_COLORS = {
  Agriculture: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Housing: 'bg-amber-50 text-amber-700 border-amber-200',
  Healthcare: 'bg-rose-50 text-rose-700 border-rose-200',
  'Artisans & Skill': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'Financial Services': 'bg-blue-50 text-blue-700 border-blue-200',
  'Social Welfare & Employment': 'bg-purple-50 text-purple-700 border-purple-200',
};

const SchemeCard = ({ scheme, onSelect }) => {
  const categoryStyle = CATEGORY_COLORS[scheme.category] || 'bg-slate-100 text-slate-700 border-slate-200';
  const eligibility = scheme.eligibility_json || {};

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:border-emerald-300 hover:shadow-lg transition-all duration-200 flex flex-col justify-between overflow-hidden group">
      {/* Top Banner & Category */}
      <div className="p-6 pb-4">
        <div className="flex items-start justify-between gap-3 mb-3">
          <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${categoryStyle}`}>
            {scheme.category}
          </span>
          <span className="text-[11px] font-mono text-slate-400 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
            {scheme.external_api_id}
          </span>
        </div>

        {/* Scheme Title */}
        <h3 className="text-base font-bold text-slate-900 leading-snug group-hover:text-emerald-700 transition-colors line-clamp-2 mb-2">
          {scheme.name}
        </h3>

        {/* Nodal Department */}
        <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-3">
          <Building2 className="w-3.5 h-3.5 shrink-0 text-slate-400" />
          <span className="truncate">{scheme.department}</span>
        </div>

        {/* Short Description */}
        <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed mb-4">
          {scheme.description}
        </p>

        {/* Benefits Highlight */}
        <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-100/80 mb-4">
          <div className="flex items-start gap-2">
            <Award className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <p className="text-xs font-medium text-emerald-900 line-clamp-2">
              {scheme.benefits}
            </p>
          </div>
        </div>

        {/* Eligibility Snapshot Tags */}
        <div className="space-y-1.5 text-[11px] text-slate-500">
          <div className="flex items-center justify-between">
            <span>Target Occupations:</span>
            <span className="font-semibold text-slate-800 capitalize">
              {eligibility.target_occupations?.slice(0, 2).join(', ') || 'All citizens'}
              {eligibility.target_occupations?.length > 2 && ' +more'}
            </span>
          </div>
          {eligibility.max_income && (
            <div className="flex items-center justify-between">
              <span>Max Annual Income:</span>
              <span className="font-semibold text-slate-800">
                INR {eligibility.max_income.toLocaleString('en-IN')}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Footer CTA */}
      <div className="p-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between">
        <span className="text-[11px] font-medium text-slate-500">
          {scheme.required_documents?.length || 0} documents required
        </span>
        <button
          type="button"
          onClick={() => onSelect(scheme)}
          className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <span>View Details</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export default SchemeCard;
