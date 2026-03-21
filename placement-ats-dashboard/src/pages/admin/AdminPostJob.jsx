import { useState } from 'react';
import { Save, ArrowLeft, CheckCircle, Loader2, Upload, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';

const inputCls = "w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors";

const AdminPostJob = () => {
    const navigate = useNavigate();
    const [form, setForm] = useState({
        title: '', company_name: '', location: '', salary: '',
        description: '', requirements: '', is_active: true,
    });
    const [logoFile, setLogoFile] = useState(null);
    const [logoPreview, setLogoPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    const set = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

    const handleLogoChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) { setError('Please select an image file.'); return; }
        setLogoFile(file);
        setLogoPreview(URL.createObjectURL(file));
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.title || !form.description) {
            setError('Job Title and Description are required.');
            return;
        }
        setLoading(true);
        setError('');
        try {
            const payload = new FormData();
            Object.entries(form).forEach(([k, v]) => payload.append(k, v));
            if (logoFile) payload.append('company_logo', logoFile);

            await api.post('/admin/jobs/', payload, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            setSuccess('Job posted successfully!');
            setTimeout(() => navigate('/admin/jobs'), 1200);
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to post job.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6 md:p-8 max-w-3xl mx-auto space-y-6 animate-fade-in font-sans">
            <Link to="/admin/jobs" className="text-gray-500 hover:text-indigo-600 flex items-center gap-2 text-sm font-semibold">
                <ArrowLeft size={16} /> Back to Jobs
            </Link>

            <div>
                <h1 className="text-2xl font-bold text-gray-800">Post a New Job</h1>
                <p className="text-sm text-gray-500 mt-0.5">Fill in the details and publish for students</p>
            </div>

            {success && (
                <div className="flex items-center gap-2 bg-green-50 border border-green-100 text-green-700 rounded-xl px-4 py-3 text-sm font-semibold">
                    <CheckCircle size={15} /> {success}
                </div>
            )}
            {error && (
                <div className="bg-red-50 border border-red-100 text-red-600 rounded-xl px-4 py-3 text-sm">{error}</div>
            )}

            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-5">

                {/* Company Logo Upload */}
                <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700">Company Logo</label>
                    <div className="flex items-center gap-4">
                        {logoPreview ? (
                            <div className="relative">
                                <img src={logoPreview} alt="Logo" className="w-16 h-16 rounded-xl object-contain border border-gray-200 bg-gray-50 p-1" />
                                <button
                                    type="button"
                                    onClick={() => { setLogoFile(null); setLogoPreview(null); }}
                                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center"
                                >
                                    <X size={11} />
                                </button>
                            </div>
                        ) : (
                            <div className="w-16 h-16 rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 flex items-center justify-center text-gray-300">
                                <Upload size={22} />
                            </div>
                        )}
                        <div>
                            <label className="cursor-pointer flex items-center gap-2 px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-600 transition-colors">
                                <Upload size={14} />
                                {logoPreview ? 'Change Logo' : 'Upload Logo'}
                                <input type="file" accept="image/*" className="hidden" onChange={handleLogoChange} />
                            </label>
                            <p className="text-xs text-gray-400 mt-1">PNG, JPG, SVG · Max 2MB</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-1">
                        <label className="text-sm font-semibold text-gray-700">Job Title *</label>
                        <input value={form.title} onChange={e => set('title', e.target.value)} className={inputCls} placeholder="e.g. Senior React Developer" />
                    </div>
                    <div className="space-y-1">
                        <label className="text-sm font-semibold text-gray-700">Company Name</label>
                        <input value={form.company_name} onChange={e => set('company_name', e.target.value)} className={inputCls} placeholder="e.g. Google, TCS" />
                    </div>
                    <div className="space-y-1">
                        <label className="text-sm font-semibold text-gray-700">Salary Range</label>
                        <input value={form.salary} onChange={e => set('salary', e.target.value)} className={inputCls} placeholder="e.g. 12-18 LPA" />
                    </div>
                    <div className="space-y-1">
                        <label className="text-sm font-semibold text-gray-700">Location</label>
                        <input value={form.location} onChange={e => set('location', e.target.value)} className={inputCls} placeholder="e.g. Bangalore / Remote" />
                    </div>
                </div>

                <div className="space-y-1">
                    <label className="text-sm font-semibold text-gray-700">Job Description *</label>
                    <textarea
                        value={form.description}
                        onChange={e => set('description', e.target.value)}
                        className={`${inputCls} h-32 resize-none`}
                        placeholder="Describe the role, responsibilities..."
                    />
                </div>

                <div className="space-y-1">
                    <label className="text-sm font-semibold text-gray-700">Requirements / Skills (comma-separated)</label>
                    <input value={form.requirements} onChange={e => set('requirements', e.target.value)} className={inputCls} placeholder="e.g. React, Node.js, SQL" />
                </div>

                <div className="flex items-center gap-2">
                    <input type="checkbox" id="is_active" checked={form.is_active} onChange={e => set('is_active', e.target.checked)} className="rounded accent-indigo-600" />
                    <label htmlFor="is_active" className="text-sm font-semibold text-gray-700">Publish immediately (Active)</label>
                </div>

                <div className="flex justify-end pt-2">
                    <button
                        type="submit"
                        disabled={loading}
                        className="flex items-center gap-2 bg-indigo-600 text-white px-7 py-2.5 rounded-xl font-bold text-sm hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200 disabled:opacity-60"
                    >
                        {loading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                        {loading ? 'Publishing...' : 'Publish Job'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AdminPostJob;
