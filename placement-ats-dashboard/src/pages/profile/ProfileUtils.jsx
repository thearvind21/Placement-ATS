import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, AlertTriangle, Loader2, Edit3, Plus } from 'lucide-react';

// ─── Toast System ────────────────────────────────────────────
export const Toast = ({ message, type = 'success', onClose }) => {
    useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, [onClose]);
    return (
        <motion.div initial={{ opacity: 0, y: 50, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} exit={{ opacity: 0, y: 50, x: '-50%' }}
            className="fixed bottom-6 left-1/2 z-[100] flex items-center gap-2.5 px-5 py-3 rounded-xl shadow-lg border backdrop-blur-sm"
            style={{ background: type === 'success' ? 'rgba(236,253,245,0.95)' : 'rgba(254,243,199,0.95)', borderColor: type === 'success' ? '#a7f3d0' : '#fde68a' }}>
            {type === 'success' ? <CheckCircle size={18} className="text-emerald-500" /> : <AlertTriangle size={18} className="text-amber-500" />}
            <span className="text-sm font-medium text-gray-800">{message}</span>
            <button onClick={onClose} className="ml-2 text-gray-400 hover:text-gray-600"><X size={14} /></button>
        </motion.div>
    );
};

// ─── Confirm Delete Dialog ───────────────────────────────────
export const ConfirmDialog = ({ message, onConfirm, onCancel }) => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] flex items-center justify-center p-4" onClick={onCancel}>
        <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
            className="bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-full bg-red-50"><AlertTriangle size={20} className="text-red-500" /></div>
                <h3 className="font-bold text-gray-800">Confirm Delete</h3>
            </div>
            <p className="text-sm text-gray-600 mb-6">{message}</p>
            <div className="flex justify-end gap-2">
                <button onClick={onCancel} className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors">Cancel</button>
                <button onClick={onConfirm} className="px-4 py-2 text-sm font-medium text-white bg-red-500 rounded-xl hover:bg-red-600 transition-colors">Delete</button>
            </div>
        </motion.div>
    </motion.div>
);

// ─── Save Button with spinner + disabled ─────────────────────
export const SaveButton = ({ onClick, disabled, saving, label = 'Save' }) => (
    <button onClick={onClick} disabled={disabled || saving}
        className={`px-4 py-2 text-sm font-medium rounded-xl transition-all flex items-center gap-2
            ${disabled ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm'}`}>
        {saving && <Loader2 size={14} className="animate-spin" />}
        {saving ? 'Saving...' : label}
    </button>
);

export const CancelButton = ({ onClick }) => (
    <button onClick={onClick} className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors">Cancel</button>
);

// ─── Updated Timestamp ───────────────────────────────────────
export const UpdatedTimestamp = ({ time }) => {
    if (!time) return null;
    const diff = Math.floor((Date.now() - time) / 1000);
    let label = 'Updated just now';
    if (diff > 60) label = `Updated ${Math.floor(diff / 60)}m ago`;
    if (diff > 3600) label = `Updated ${Math.floor(diff / 3600)}h ago`;
    return <span className="text-[11px] text-gray-400 font-medium">{label}</span>;
};

// ─── Section Card (enhanced with edit icon + timestamp) ──────
export const SectionCard = ({ title, icon: Icon, children, onAdd, addLabel, onEdit, updatedAt }) => (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden group/card">
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-50">
            <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600"><Icon size={20} /></div>
                <div className="flex items-center gap-3">
                    <h2 className="text-lg font-bold text-gray-800">{title}</h2>
                    <UpdatedTimestamp time={updatedAt} />
                </div>
            </div>
            <div className="flex items-center gap-2">
                {onEdit && (
                    <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={onEdit}
                        className="p-2 text-gray-400 hover:text-indigo-600 rounded-lg hover:bg-indigo-50 opacity-0 group-hover/card:opacity-100 transition-all">
                        <Edit3 size={16} />
                    </motion.button>
                )}
                {onAdd && (
                    <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={onAdd}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors">
                        <Plus size={16} /> {addLabel || 'Add'}
                    </motion.button>
                )}
            </div>
        </div>
        <div className="p-6">{children}</div>
    </motion.div>
);

// ─── Simulate async save ─────────────────────────────────────
export const simulateSave = () => new Promise(r => setTimeout(r, 600));

// ─── useAutoSave hook ────────────────────────────────────────
export const useAutoSave = (draft, original, saveFn, delay = 5000) => {
    useEffect(() => {
        if (JSON.stringify(draft) === JSON.stringify(original)) return;
        const t = setTimeout(saveFn, delay);
        return () => clearTimeout(t);
    }, [draft, original, saveFn, delay]);
};

// ─── Compute profile completion ──────────────────────────────
export const computeCompletion = (p) => {
    let total = 0, filled = 0;
    const checks = [
        [p.name, 8], [p.headline, 8], [p.location, 5], [p.about, 12],
        [p.education.length > 0, 15], [p.skills.length > 0, 12],
        [p.experience.length > 0, 12], [p.projects.length > 0, 10],
        [p.resume, 8], [p.achievements.length > 0, 5],
        [p.social.linkedin, 3], [p.social.github, 2],
    ];
    checks.forEach(([val, weight]) => { total += weight; if (val) filled += weight; });
    return Math.round((filled / total) * 100);
};

// ─── Constants ───────────────────────────────────────────────
export const skillSuggestions = ['JavaScript', 'Java', 'C++', 'SQL', 'GraphQL', 'Redis', 'Kubernetes', 'Figma', 'TensorFlow', 'Flutter', 'Rust', 'Go', 'Firebase', 'Tailwind CSS', 'Next.js', 'Express.js', 'Django', 'Spring Boot'];

export const availabilityOptions = [
    { value: 'actively-looking', label: 'Actively Looking', color: 'bg-green-500', textColor: 'text-green-700', bgColor: 'bg-green-50', borderColor: 'border-green-200' },
    { value: 'open', label: 'Open to Opportunities', color: 'bg-yellow-500', textColor: 'text-yellow-700', bgColor: 'bg-yellow-50', borderColor: 'border-yellow-200' },
    { value: 'not-looking', label: 'Not Looking', color: 'bg-gray-400', textColor: 'text-gray-600', bgColor: 'bg-gray-50', borderColor: 'border-gray-200' },
];

export const levelColors = {
    Beginner: 'bg-blue-50 text-blue-600 border-blue-200',
    Intermediate: 'bg-purple-50 text-purple-600 border-purple-200',
    Advanced: 'bg-emerald-50 text-emerald-600 border-emerald-200',
};

export const initialProfile = {
    name: 'Your Name',
    headline: 'Add a headline',
    location: 'Your Location',
    avatar: 'https://ui-avatars.com/api/?name=Student&background=random',
    availability: 'open',
    completionPercent: 0,
    about: '',
    education: [],
    skills: [],
    experience: [],
    projects: [],
    resume: null,
    achievements: [],
    social: { linkedin: '', github: '', portfolio: '' },
};

// ─── Form Modal Shell ────────────────────────────────────────
export const FormModal = ({ show, onClose, title, children }) => {
    if (!show) return null;
    return (
        <AnimatePresence>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
                <motion.div initial={{ scale: 0.95, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }}
                    className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6" onClick={e => e.stopPropagation()}>
                    <div className="flex items-center justify-between mb-5">
                        <h3 className="text-lg font-bold text-gray-800">{title}</h3>
                        <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"><X size={18} /></button>
                    </div>
                    {children}
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

// ─── Input styles ────────────────────────────────────────────
export const inputCls = "w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 outline-none transition-colors";
export const inputClsHalf = "px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 outline-none transition-colors";
