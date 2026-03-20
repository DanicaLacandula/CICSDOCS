import React, { useState } from 'react';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { Upload, X, FileText, CheckCircle2, AlertCircle, ExternalLink } from 'lucide-react';
import DocumentList from './DocumentList';

export default function AdminDocs() {
  const { profile } = useAuth();
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ title: '', description: '' });
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !formData.title || !profile) return;

    // Firestore document limit is 1MB. 
    // Base64 encoding adds ~33% overhead, so we limit file to ~700KB.
    const MAX_FILE_SIZE = 700 * 1024; 
    if (file.size > MAX_FILE_SIZE) {
      setError('File is too large for the free "No-Storage" mode. Please keep files under 700KB or use a Google Drive link.');
      return;
    }

    setIsUploading(true);
    setError('');
    setSuccess('');

    try {
      // Convert file to Base64 string
      const reader = new FileReader();
      reader.readAsDataURL(file);
      
      reader.onload = async () => {
        const base64String = reader.result as string;

        try {
          // Save the Base64 string directly to Firestore
          await addDoc(collection(db, 'documents'), {
            title: formData.title,
            description: formData.description,
            fileUrl: base64String, // This is now the actual file data
            fileName: file.name,
            uploadedBy: profile.uid,
            createdAt: new Date().toISOString(),
            downloadCount: 0
          });

          setSuccess('Document uploaded and published successfully!');
          setFormData({ title: '', description: '' });
          setFile(null);
          setIsUploading(false);
          setTimeout(() => {
            setShowForm(false);
            setSuccess('');
          }, 2000);
        } catch (err) {
          console.error('Firestore error:', err);
          setError('Failed to save document. The file might still be slightly too large for the database.');
          setIsUploading(false);
        }
      };

      reader.onerror = () => {
        setError('Failed to read the file. Please try again.');
        setIsUploading(false);
      };

    } catch (err) {
      console.error('Upload error:', err);
      setError('An unexpected error occurred. Please try again.');
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Document Management</h2>
          <p className="text-slate-500">Upload and manage CICS academic resources</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-2xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200"
        >
          {showForm ? <X className="w-5 h-5" /> : <Upload className="w-5 h-5" />}
          {showForm ? 'Cancel' : 'Upload New'}
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-8 rounded-3xl border border-emerald-100 shadow-xl animate-in fade-in slide-in-from-top-4 duration-300">
          <form onSubmit={handleUpload} className="space-y-6 max-w-2xl mx-auto">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wider">Document Title</label>
                <input
                  required
                  type="text"
                  placeholder="e.g., CS101 Syllabus 2024"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wider">Description</label>
                <textarea
                  rows={3}
                  placeholder="Provide a brief description of the document..."
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wider">PDF File (Max 700KB)</label>
                <div className="relative group">
                  <input
                    required
                    type="file"
                    accept=".pdf"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                  />
                  <div className={`w-full py-8 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center transition-all ${
                    file ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 group-hover:border-emerald-300'
                  }`}>
                    {file ? (
                      <>
                        <FileText className="w-10 h-10 text-emerald-600 mb-2" />
                        <span className="text-sm font-bold text-emerald-700">{file.name}</span>
                        <span className="text-xs text-emerald-500">{(file.size / 1024).toFixed(2)} KB</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-10 h-10 text-slate-300 mb-2 group-hover:text-emerald-400 transition-colors" />
                        <span className="text-sm font-medium text-slate-500">Click or drag PDF to upload</span>
                        <span className="text-[10px] text-slate-400 mt-1 uppercase font-bold">Max size: 700KB</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {error && (
              <div className="p-4 bg-red-50 text-red-600 rounded-xl flex items-center gap-3 text-sm font-medium">
                <AlertCircle className="w-5 h-5" />
                {error}
              </div>
            )}

            {success && (
              <div className="p-4 bg-emerald-50 text-emerald-600 rounded-xl flex items-center gap-3 text-sm font-medium">
                <CheckCircle2 className="w-5 h-5" />
                {success}
              </div>
            )}

            <button
              type="submit"
              disabled={isUploading || !file}
              className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-emerald-600 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
            >
              {isUploading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Uploading...
                </>
              ) : (
                'Publish Document'
              )}
            </button>
          </form>
        </div>
      )}

      <DocumentList />
    </div>
  );
}
