import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, limit, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { DownloadLog, LoginLog } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, AreaChart, Area 
} from 'recharts';
import { Users, Download, Calendar, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { format, subDays, startOfDay, endOfDay, isWithinInterval } from 'date-fns';

export default function AdminStats() {
  const { profile } = useAuth();
  const [downloadLogs, setDownloadLogs] = useState<DownloadLog[]>([]);
  const [loginLogs, setLoginLogs] = useState<LoginLog[]>([]);
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile || profile.role !== 'admin') return;

    const dQuery = query(collection(db, 'downloadLogs'), orderBy('timestamp', 'desc'));
    const lQuery = query(collection(db, 'loginLogs'), orderBy('timestamp', 'desc'));

    const unsubD = onSnapshot(dQuery, (snap) => {
      setDownloadLogs(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as DownloadLog)));
    }, (error) => {
      console.error('Download logs error:', error);
    });

    const unsubL = onSnapshot(lQuery, (snap) => {
      setLoginLogs(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as LoginLog)));
      setLoading(false);
    }, (error) => {
      console.error('Login logs error:', error);
      setLoading(false);
    });

    return () => { unsubD(); unsubL(); };
  }, [profile]);

  const getChartData = () => {
    const days = period === 'daily' ? 1 : period === 'weekly' ? 7 : 30;
    const data = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const dayStart = startOfDay(date);
      const dayEnd = endOfDay(date);
      
      const downloads = downloadLogs.filter(log => 
        isWithinInterval(new Date(log.timestamp), { start: dayStart, end: dayEnd })
      ).length;

      const logins = loginLogs.filter(log => 
        isWithinInterval(new Date(log.timestamp), { start: dayStart, end: dayEnd })
      ).length;

      data.push({
        name: format(date, period === 'monthly' ? 'MMM d' : 'EEE'),
        downloads,
        logins
      });
    }
    return data;
  };

  const stats = [
    { label: 'Total Logins', value: loginLogs.length, icon: Users, color: 'bg-blue-500' },
    { label: 'Total Downloads', value: downloadLogs.length, icon: Download, color: 'bg-emerald-500' },
    { label: 'Recent Activity', value: loginLogs.filter(l => isWithinInterval(new Date(l.timestamp), { start: subDays(new Date(), 1), end: new Date() })).length, icon: Calendar, color: 'bg-amber-500' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Monitoring Dashboard</h2>
          <p className="text-slate-500">Track student engagement and resource usage</p>
        </div>
        <div className="flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
          {(['daily', 'weekly', 'monthly'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                period === p ? 'bg-slate-900 text-white shadow-md' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-2xl text-white ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div className="flex items-center gap-1 text-emerald-600 text-sm font-bold">
                <ArrowUpRight className="w-4 h-4" />
                12%
              </div>
            </div>
            <div className="text-3xl font-black text-slate-900 mb-1">{stat.value}</div>
            <div className="text-sm font-medium text-slate-400 uppercase tracking-wider">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 mb-8 flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-500" />
            Login Activity
          </h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={getChartData()}>
                <defs>
                  <linearGradient id="colorLogins" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                />
                <Area type="monotone" dataKey="logins" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorLogins)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 mb-8 flex items-center gap-2">
            <Download className="w-5 h-5 text-emerald-500" />
            Document Downloads
          </h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={getChartData()}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                />
                <Bar dataKey="downloads" fill="#10b981" radius={[6, 6, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
