import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { GraduationCap, ArrowRight } from 'lucide-react';

const PROGRAMS = [
  'BS in Computer Science',
  'BS in Information Technology',
  'BS in Information Systems',
  'Associate in Computer Technology'
];

export default function ProgramSelection() {
  const { updateProfile } = useAuth();
  const [selected, setSelected] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!selected) return;
    setLoading(true);
    await updateProfile({ program: selected });
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white p-8 rounded-3xl shadow-2xl shadow-slate-200 border border-slate-100 space-y-8">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <GraduationCap className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Welcome to CICS Docs</h2>
          <p className="text-slate-500">Please select your undergraduate program to continue.</p>
        </div>

        <div className="space-y-3">
          {PROGRAMS.map((program) => (
            <button
              key={program}
              onClick={() => setSelected(program)}
              className={`w-full text-left px-6 py-4 rounded-2xl border-2 transition-all ${
                selected === program 
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-700' 
                  : 'border-slate-100 hover:border-emerald-200 hover:bg-slate-50 text-slate-600'
              }`}
            >
              <span className="font-medium">{program}</span>
            </button>
          ))}
        </div>

        <button
          disabled={!selected || loading}
          onClick={handleSubmit}
          className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-600 disabled:opacity-50 disabled:hover:bg-slate-900 transition-all"
        >
          {loading ? 'Saving...' : 'Get Started'}
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
