/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Layout from './components/Layout';
import DocumentList from './components/DocumentList';
import AdminUsers from './components/AdminUsers';
import AdminStats from './components/AdminStats';
import AdminDocs from './components/AdminDocs';
import ProgramSelection from './components/ProgramSelection';
import { LogIn, ShieldCheck } from 'lucide-react';
import { addDoc, collection } from 'firebase/firestore';
import { db } from './firebase';

function AppContent() {
  const { user, profile, loading, signingIn, signIn, error } = useAuth();
  const [activeTab, setActiveTab] = useState('docs');

  // Log login activity
  useEffect(() => {
    if (user && profile) {
      const logLogin = async () => {
        try {
          await addDoc(collection(db, 'loginLogs'), {
            userId: user.uid,
            userEmail: user.email,
            timestamp: new Date().toISOString()
          });
        } catch (error) {
          console.error('Error logging login:', error);
        }
      };
      logLogin();
    }
  }, [user, profile?.uid]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white p-10 rounded-[2.5rem] shadow-2xl shadow-slate-200 border border-slate-100 text-center space-y-8">
          <div className="space-y-4">
            <div className="w-20 h-20 bg-emerald-600 rounded-3xl flex items-center justify-center text-white font-black text-4xl mx-auto shadow-xl shadow-emerald-200 rotate-3">
              C
            </div>
            <div className="space-y-2">
              <h1 className="text-3xl font-black text-slate-900 tracking-tight">CICS Docs</h1>
              <p className="text-slate-500 font-medium">Academic Document Management System</p>
            </div>
          </div>

          {error && (
            <div className="p-4 bg-red-50 border border-red-100 rounded-2xl text-left space-y-3">
              <div className="space-y-1">
                <p className="text-xs font-bold text-red-600 uppercase tracking-wider">Sign in error</p>
                <p className="text-[11px] text-red-500 leading-relaxed font-medium">{error}</p>
              </div>
            </div>
          )}

          <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 space-y-4">
            <div className="flex items-center gap-3 text-left">
              <div className="p-2 bg-white rounded-xl shadow-sm">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">Secure Access</p>
                <p className="text-xs text-slate-500">Only @neu.edu.ph emails allowed</p>
              </div>
            </div>
          </div>

          <button
            onClick={signIn}
            disabled={signingIn}
            className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-emerald-600 transition-all shadow-lg hover:shadow-emerald-200 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {signingIn ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <LogIn className="w-5 h-5" />
            )}
            {signingIn ? 'Signing in...' : 'Sign in with Google'}
          </button>

          <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">
            New Era University · CICS
          </p>
        </div>
      </div>
    );
  }

  // Check if student has selected a program
  if (profile?.role === 'student' && !profile.program) {
    return <ProgramSelection />;
  }

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab}>
      {profile?.role === 'admin' ? (
        <>
          {activeTab === 'docs' && <AdminDocs />}
          {activeTab === 'users' && <AdminUsers />}
          {activeTab === 'stats' && <AdminStats />}
          {activeTab === 'student-view' && <DocumentList />}
        </>
      ) : (
        <DocumentList />
      )}
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

