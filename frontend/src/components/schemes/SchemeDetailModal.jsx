import React from 'react';
import { X, Building2, CheckCircle2, Award, FileText, ExternalLink, ShieldCheck, UserCheck, IndianRupee, Layers } from 'lucide-react';

const SchemeDetailModal = ({ scheme, onClose }) => {
  if (!scheme) return null;

  const eligibility = scheme.eligibility_json || {};

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden relative max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex items-start justify-between gap-4 bg-slate-50/50">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                {scheme.category}
              </span>
              <span className="text-xs font-mono text-slate-400">
                ID: {scheme.external_api_id}
              </span>
            </div>
            <h2 className="text-xl font-black text-slate-900 leading-tight">
              {scheme.name}
            </h2>
            <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-slate-400" />
              <span>{scheme.department}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 space-y-6 overflow-y-auto">
          {/* Overview */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Scheme Overview
            </h4>
            <p className="text-sm text-slate-700 leading-relaxed">
              {scheme.description}
            </p>
          </div>

          {/* Benefits */}
          <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-100">
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-2 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-emerald-600" />
              <span>Assistance & Key Benefits</span>
            </h4>
            <p className="text-sm text-emerald-950 font-medium leading-relaxed">
              {scheme.benefits}
            </p>
          </div>

          {/* Structured Eligibility Rules */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
              <UserCheck className="w-4 h-4 text-slate-500" />
              <span>Eligibility Checklist (Rule Parameters)</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[11px] text-slate-400 block">Eligible Age Range</span>
                <span className="text-xs font-bold text-slate-800">
                  {eligibility.min_age || 18} - {eligibility.max_age || 80} years
                </span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[11px] text-slate-400 block">Target Occupations</span>
                <span className="text-xs font-bold text-slate-800 capitalize">
                  {eligibility.target_occupations?.join(', ') || 'All occupations'}
                </span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[11px] text-slate-400 block">Annual Income Ceiling</span>
                <span className="text-xs font-bold text-slate-800">
                  {eligibility.max_income
                    ? `Up to INR ${eligibility.max_income.toLocaleString('en-IN')}`
                    : 'No strict upper income ceiling'}
                </span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[11px] text-slate-400 block">Land Holding Limit</span>
                <span className="text-xs font-bold text-slate-800">
                  {eligibility.max_land_acres !== null && eligibility.max_land_acres !== undefined
                    ? `${eligibility.min_land_acres || 0} to ${eligibility.max_land_acres} Acres`
                    : 'No land ownership restriction'}
                </span>
              </div>
            </div>
          </div>

          {/* Required Documents */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-slate-500" />
              <span>Required Application Documents</span>
            </h4>
            <ul className="space-y-2">
              {scheme.required_documents && scheme.required_documents.length > 0 ? (
                scheme.required_documents.map((doc, idx) => (
                  <li
                    key={idx}
                    className="flex items-center gap-2.5 p-2.5 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-700 font-medium"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{doc}</span>
                  </li>
                ))
              ) : (
                <li className="text-xs text-slate-500 italic">No specific documents specified.</li>
              )}
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          {scheme.source_url ? (
            <a
              href={scheme.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
            >
              <span>Official Government Portal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          ) : (
            <span className="text-xs text-slate-400">Verified Scheme Record</span>
          )}

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default SchemeDetailModal;
