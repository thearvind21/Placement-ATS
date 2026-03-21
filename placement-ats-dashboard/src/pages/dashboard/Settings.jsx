import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Bell, Lock, Camera, Eye, EyeOff, CheckCircle, AlertTriangle, X } from 'lucide-react';
import api from '../../services/api';

// ── Toast ──────────────────────────────────────────────────────
const Toast = ({ message, type, onClose }) => {
    useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, [onClose]);
    return (
        <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 px-5 py-3 rounded-xl shadow-lg border text-sm font-medium
            ${type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
            {type === 'success' ? <CheckCircle size={16} /> : <AlertTriangle size={16} />}
            {message}
            <button onClick={onClose} className="ml-2 opacity-60 hover:opacity-100"><X size={14} /></button>
        </div>
    );
};

const Settings = () => {
    const [toast, setToast] = useState(null);

    // Profile Picture
    const [avatarPreview, setAvatarPreview] = useState(null);
    const [avatarFile, setAvatarFile] = useState(null);
    const [uploadingPic, setUploadingPic] = useState(false);
    const fileRef = useRef(null);

    // Password
    const [currentPwd, setCurrentPwd] = useState('');
    const [newPwd, setNewPwd] = useState('');
    const [confirmPwd, setConfirmPwd] = useState('');
    const [showPwd, setShowPwd] = useState({ current: false, new: false, confirm: false });
    const [changingPwd, setChangingPwd] = useState(false);
    const [pwdError, setPwdError] = useState('');

    const showToast = (msg, type = 'success') => setToast({ msg, type });

    // Load current avatar on mount
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await api.get('/student/profile/');
                if (res.data?.profile_picture) {
                    setAvatarPreview(`http://localhost:8000${res.data.profile_picture}`);
                }
            } catch { /* silent */ }
        };
        fetchProfile();
    }, []);

    const handleAvatarChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setAvatarFile(file);
        setAvatarPreview(URL.createObjectURL(file));
    };

    const handleUploadPic = async () => {
        if (!avatarFile) return;
        setUploadingPic(true);
        try {
            const formData = new FormData();
            formData.append('profile_picture', avatarFile);
            await api.patch('/student/profile/', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setAvatarFile(null);
            showToast('Profile picture updated!');
        } catch {
            showToast('Failed to update picture.', 'error');
        } finally {
            setUploadingPic(false);
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        setPwdError('');
        if (newPwd !== confirmPwd) { setPwdError('New passwords do not match.'); return; }
        if (newPwd.length < 8) { setPwdError('Password must be at least 8 characters.'); return; }
        setChangingPwd(true);
        try {
            await api.post('/auth/change-password/', { current_password: currentPwd, new_password: newPwd });
            setCurrentPwd(''); setNewPwd(''); setConfirmPwd('');
            showToast('Password changed successfully!');
        } catch (err) {
            setPwdError(err.response?.data?.error || 'Failed to change password. Check your current password.');
        } finally {
            setChangingPwd(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6 animate-fade-in pb-12">
            {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-1">Settings</h1>
                <p className="text-gray-500 font-medium">Manage your account preferences</p>
            </div>

            {/* Profile Picture */}
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex items-center gap-3">
                    <User size={20} className="text-indigo-600" />
                    <h2 className="text-lg font-bold text-gray-800">Profile Picture</h2>
                </div>
                <div className="p-6 flex flex-col sm:flex-row items-center gap-6">
                    <div className="relative flex-shrink-0">
                        <div className="w-24 h-24 rounded-full border-4 border-indigo-100 overflow-hidden shadow-md">
                            {avatarPreview ? (
                                <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full bg-indigo-50 flex items-center justify-center">
                                    <User size={36} className="text-indigo-300" />
                                </div>
                            )}
                        </div>
                        <button
                            onClick={() => fileRef.current?.click()}
                            className="absolute bottom-0 right-0 p-1.5 bg-indigo-600 text-white rounded-full shadow-md hover:bg-indigo-700 transition-colors"
                        >
                            <Camera size={14} />
                        </button>
                        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                    </div>
                    <div className="flex-1">
                        <p className="text-sm text-gray-600 mb-3">Upload a clear photo. JPG, PNG or GIF — max 5MB.</p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => fileRef.current?.click()}
                                className="px-4 py-2 text-sm font-semibold border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors"
                            >
                                Choose Photo
                            </button>
                            {avatarFile && (
                                <button
                                    onClick={handleUploadPic}
                                    disabled={uploadingPic}
                                    className="px-4 py-2 text-sm font-semibold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-60"
                                >
                                    {uploadingPic ? 'Uploading...' : 'Save Photo'}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Change Password */}
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex items-center gap-3">
                    <Lock size={20} className="text-indigo-600" />
                    <h2 className="text-lg font-bold text-gray-800">Change Password</h2>
                </div>
                <form onSubmit={handleChangePassword} className="p-6 space-y-4">
                    {[
                        { label: 'Current Password', key: 'current', value: currentPwd, setter: setCurrentPwd },
                        { label: 'New Password', key: 'new', value: newPwd, setter: setNewPwd },
                        { label: 'Confirm New Password', key: 'confirm', value: confirmPwd, setter: setConfirmPwd },
                    ].map(({ label, key, value, setter }) => (
                        <div key={key} className="space-y-1.5">
                            <label className="text-sm font-semibold text-gray-700">{label}</label>
                            <div className="relative">
                                <input
                                    type={showPwd[key] ? 'text' : 'password'}
                                    value={value}
                                    onChange={(e) => setter(e.target.value)}
                                    required
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 pr-12 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm"
                                    placeholder={`Enter ${label.toLowerCase()}`}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPwd(p => ({ ...p, [key]: !p[key] }))}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                >
                                    {showPwd[key] ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>
                    ))}

                    {pwdError && (
                        <div className="flex items-center gap-2 bg-red-50 border border-red-100 rounded-xl p-3 text-sm text-red-600">
                            <AlertTriangle size={15} />
                            {pwdError}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={changingPwd}
                        className="w-full py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-60 text-sm"
                    >
                        {changingPwd ? 'Saving...' : 'Update Password'}
                    </button>
                </form>
            </motion.div>

            {/* Notification Preferences */}
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex items-center gap-3">
                    <Bell size={20} className="text-indigo-600" />
                    <h2 className="text-lg font-bold text-gray-800">Notification Preferences</h2>
                </div>
                <div className="p-6 space-y-4">
                    {['Email Notifications', 'Application Status Updates', 'Interview Reminders', 'Job Recommendations'].map((item, i) => (
                        <div key={i} className="flex justify-between items-center py-1 border-b border-gray-50 last:border-0">
                            <span className="font-medium text-gray-700 text-sm">{item}</span>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" className="sr-only peer" defaultChecked={i < 3} />
                                <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                            </label>
                        </div>
                    ))}
                </div>
            </motion.div>
        </div>
    );
};

export default Settings;
