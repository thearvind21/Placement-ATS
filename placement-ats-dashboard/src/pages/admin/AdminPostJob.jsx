import { useState, useEffect } from 'react';
import { Save, ArrowLeft, CheckCircle, Loader2, Upload, X } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';

const inputCls = "w-full border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:focus:border-indigo-400 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 transition-all";

const AdminPostJob = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEdit = !!id;

    const [form, setForm] = useState({
        title: '', company_name: '', location: '', salary: '',
        description: '', requirements: '', is_active: true,
    });
    const [logoFile, setLogoFile] = useState(null);
    const [logoPreview, setLogoPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (isEdit) {
            const fetchJob = async () => {
                setFetching(true);
                try {
                    const res = await api.get(`/admin/jobs/${id}/`);
                    setForm({
                        title: res.data.title || '',
                        company_name: res.data.company_name || '',
                        location: res.data.location || '',
                        salary: res.data.salary || '',
                        description: res.data.description || '',
                        requirements: res.data.requirements || '',
                        is_active: res.data.is_active,
                    });
                    if (res.data.company_logo) {
                        const logoUrl = res.data.company_logo.startsWith('http') 
                            ? res.data.company_logo 
                            : `http://localhost:8000${res.data.company_logo}`;
                        setLogoPreview(logoUrl);
                    }
                } catch (err) {
                    setError('Failed to load job details.');
                } finally {
                    setFetching(false);
                }
            };
            fetchJob();
        }
    }, [id, isEdit]);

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

            if (isEdit) {
                await api.patch(`/admin/jobs/${id}/`, payload, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });
                setSuccess('Job updated successfully!');
            } else {
                await api.post('/admin/jobs/', payload, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });
                setSuccess('Job posted successfully!');
            }
            setTimeout(() => navigate('/admin/jobs'), 1200);
        } catch (err) {
            setError(err.response?.data?.detail || `Failed to ${isEdit ? 'update' : 'post'} job.`);
        } finally {
            setLoading(false);
        }
    };

    if (fetching) return (
        <div className="flex items-center justify-center h-64 transition-colors duration-300">
            <Loader2 size={32} className="animate-spin text-indigo-400" />
        </div>
    );

    return (
        <div className="p-6 md:p-8 max-w-3xl mx-auto space-y-6 animate-fade-in font-sans transition-colors duration-300">
            <Link to="/admin/jobs" className="text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center gap-2 text-sm font-semibold transition-colors">
                <ArrowLeft size={16} /> Back to Jobs
            </Link>

            <div>
                <h1 className="text-2xl font-bold text-gray-800 dark:text-white">{isEdit ? 'Edit Job Posting' : 'Post a New Job'}</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{isEdit ? 'Update details for this job listing' : 'Fill in the details and publish for students'}</p>
            </div>

            {success && (
                <div className="flex items-center gap-2 bg-green-50 dark:bg-green-900/10 border border-green-100 dark:border-green-900/30 text-green-700 dark:text-green-400 rounded-xl px-4 py-3 text-sm font-semibold transition-colors">
                    <CheckCircle size={15} /> {success}
                </div>
            )}
            {error && (
                <div className="bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 text-red-600 dark:text-red-400 rounded-xl px-4 py-3 text-sm transition-colors">{error}</div>
            )}

            <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 space-y-5 transition-colors">

                {/* Company Logo Upload */}
                <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Company Logo</label>
                    <div className="flex items-center gap-4">
                        {logoPreview ? (
                            <div className="relative">
                                <img src={logoPreview} alt="Logo" className="w-16 h-16 rounded-xl object-contain border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 p-1 transition-all" />
                                <button
                                    type="button"
                                    onClick={() => { setLogoFile(null); setLogoPreview(null); }}
                                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center shadow-sm"
                                >
                                    <X size={11} />
                                </button>
                            </div>
                        ) : (
                            <div className="w-16 h-16 rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 flex items-center justify-center text-gray-300 dark:text-gray-600 transition-all">
                                <Upload size={22} />
                            </div>
                        )}
                        <div>
                            <label className="cursor-pointer flex items-center gap-2 px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-semibold text-gray-600 dark:text-gray-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 hover:border-indigo-300 dark:hover:border-indigo-800 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                                <Upload size={14} />
                                {logoPreview ? 'Change Logo' : 'Upload Logo'}
                                <input type="file" accept="image/*" className="hidden" onChange={handleLogoChange} />
                            </label>
                            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">PNG, JPG, SVG · Max 2MB</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-1">
                        <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Job Title *</label>
                        <input value={form.title} onChange={e => set('title', e.target.value)} className={inputCls} placeholder="e.g. Senior React Developer" />
                    </div>
                    <div className="space-y-1">
                        <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Company Name</label>
                        <input value={form.company_name} onChange={e => set('company_name', e.target.value)} className={inputCls} placeholder="e.g. Google, TCS" />
                    </div>
                    <div className="space-y-1">
                        <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Salary Range</label>
                        <input value={form.salary} onChange={e => set('salary', e.target.value)} className={inputCls} placeholder="e.g. 12-18 LPA" />
                    </div>
                    <div className="space-y-1">
                        <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Location</label>
                        <input value={form.location} onChange={e => set('location', e.target.value)} className={inputCls} placeholder="e.g. Bangalore / Remote" />
                    </div>
                </div>

                <div className="space-y-1">
                    <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Job Description *</label>
                    <textarea
                        value={form.description}
                        onChange={e => set('description', e.target.value)}
                        className={`${inputCls} h-32 resize-none`}
                        placeholder="Describe the role, responsibilities..."
                    />
                </div>

                <div className="space-y-1">
                    <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Requirements / Skills (comma-separated)</label>
                    <input value={form.requirements} onChange={e => set('requirements', e.target.value)} className={inputCls} placeholder="e.g. React, Node.js, SQL" />
                </div>

                <div className="flex items-center gap-2">
                    <input type="checkbox" id="is_active" checked={form.is_active} onChange={e => set('is_active', e.target.checked)} className="rounded accent-indigo-600 w-4 h-4" />
                    <label htmlFor="is_active" className="text-sm font-semibold text-gray-700 dark:text-gray-300">Publish immediately (Active)</label>
                </div>

                <div className="flex justify-end pt-2">
                    <button
                        type="submit"
                        disabled={loading || fetching}
                        className="flex items-center gap-2 bg-indigo-600 text-white px-7 py-2.5 rounded-xl font-bold text-sm hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200 dark:shadow-none disabled:opacity-60"
                    >
                        {loading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                        {loading ? (isEdit ? 'Updating...' : 'Publishing...') : (isEdit ? 'Save Changes' : 'Publish Job')}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AdminPostJob;
