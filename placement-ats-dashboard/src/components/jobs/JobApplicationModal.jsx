import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    X, MapPin, Building, IndianRupee, Briefcase, Clock,
    User, Mail, Phone, Linkedin, Upload, FileText, Trash2,
    CheckCircle, AlertCircle, ChevronRight, ChevronLeft,
    Sparkles, Send, PartyPopper, ExternalLink, Save, Eye
} from 'lucide-react';
import api from '../../services/api';

const STEPS = [
    { id: 1, label: 'Details', icon: User },
    { id: 2, label: 'Resume', icon: FileText },
    { id: 3, label: 'Review', icon: Eye },
    { id: 4, label: 'Submit', icon: Send },
];

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_FILE_TYPES = ['.pdf', '.doc', '.docx'];
const COVER_LETTER_MAX = 500;
const AUTO_SAVE_INTERVAL = 5000;

// ─── Helpers ───────────────────────────────────────────
const generateAppId = () => `APP-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

const validators = {
    fullName: v => (v?.trim().length >= 2 ? '' : 'Name must be at least 2 characters'),
    email: v => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Enter a valid email address'),
    phone: v => (/^\+?[\d\s\-()]{7,15}$/.test(v) ? '' : 'Enter a valid phone number'),
    linkedin: v => (!v || v.includes('linkedin.com') ? '' : 'Enter a valid LinkedIn URL'),
};

// ─── Step Progress Bar ─────────────────────────────────
const StepProgress = ({ currentStep }) => (
    <div className="flex items-center justify-between px-2 mb-8">
        {STEPS.map((step, i) => {
            const isCompleted = currentStep > step.id;
            const isActive = currentStep === step.id;
            const Icon = step.icon;
            return (
                <div key={step.id} className="flex items-center flex-1 last:flex-initial">
                    <div className="flex flex-col items-center gap-1.5 relative">
                        <motion.div
                            animate={{
                                scale: isActive ? 1.1 : 1,
                                backgroundColor: isCompleted ? '#4F46E5' : isActive ? '#4F46E5' : '#F3F4F6',
                            }}
                            className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${isCompleted || isActive ? 'text-white shadow-lg shadow-indigo-200' : 'text-gray-400'}`}
                        >
                            {isCompleted ? <CheckCircle size={18} /> : <Icon size={18} />}
                        </motion.div>
                        <span className={`text-[11px] font-semibold hidden sm:block ${isActive ? 'text-indigo-600' : isCompleted ? 'text-indigo-500' : 'text-gray-400'}`}>
                            {step.label}
                        </span>
                    </div>
                    {i < STEPS.length - 1 && (
                        <div className="flex-1 mx-2 mt-[-18px] sm:mt-[-6px]">
                            <div className="h-[3px] rounded-full bg-gray-100 overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: isCompleted ? '100%' : '0%' }}
                                    transition={{ duration: 0.4 }}
                                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
                                />
                            </div>
                        </div>
                    )}
                </div>
            );
        })}
    </div>
);

// ─── Form Field ────────────────────────────────────────
const FormField = ({ label, icon: Icon, error, children }) => (
    <div className="space-y-1.5">
        <label className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
            {Icon && <Icon size={14} className="text-gray-400" />}
            {label}
        </label>
        {children}
        <AnimatePresence>
            {error && (
                <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="text-xs text-red-500 font-medium flex items-center gap-1"
                >
                    <AlertCircle size={12} /> {error}
                </motion.p>
            )}
        </AnimatePresence>
    </div>
);

// ─── Job Summary Card ──────────────────────────────────
const JobSummaryCard = ({ job }) => (
    <div className="bg-gradient-to-br from-indigo-50/80 via-white to-purple-50/60 border border-indigo-100 rounded-2xl p-5 mb-6">
        <div className="flex items-start gap-4">
            <div className="w-14 h-14 bg-white rounded-xl border border-gray-100 flex items-center justify-center p-2.5 shadow-sm shrink-0">
                <img src={job.logo} alt={job.company} className="w-full h-full object-contain" />
            </div>
            <div className="flex-1 min-w-0">
                <h3 className="font-bold text-gray-900 text-lg leading-tight">{job.title}</h3>
                <p className="text-sm text-gray-500 font-medium mt-0.5">{job.company}</p>
                <div className="flex flex-wrap gap-3 mt-3">
                    <span className="flex items-center gap-1 text-xs text-gray-500 bg-white/80 px-2.5 py-1 rounded-lg border border-gray-100">
                        <MapPin size={12} /> {job.location}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-green-600 font-semibold bg-green-50 px-2.5 py-1 rounded-lg border border-green-100">
                        <IndianRupee size={12} /> {job.salary}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-indigo-600 font-semibold bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-100">
                        <Briefcase size={12} /> {job.type}
                    </span>
                </div>
            </div>
        </div>
    </div>
);

// ─── Skills Match Indicator ────────────────────────────
const SkillsMatch = ({ job }) => {
    const skills = job.skills || { match: 0, total: 0, missing: [] };
    const requirements = Array.isArray(job.requirements) ? job.requirements : [];
    const percentage = skills.total > 0 ? Math.round((skills.match / skills.total) * 100) : 75;
    return (
        <div className="bg-gradient-to-br from-indigo-50/60 to-white border border-indigo-100 rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
                <h4 className="font-bold text-gray-800 flex items-center gap-2">
                    <Sparkles size={16} className="text-indigo-500" />
                    Skills Match
                </h4>
                <span className={`text-sm font-bold px-2.5 py-0.5 rounded-full ${percentage >= 80 ? 'bg-green-100 text-green-700' : percentage >= 50 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                    {percentage}%
                </span>
            </div>
            <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden mb-4">
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className={`h-full rounded-full ${percentage >= 80 ? 'bg-gradient-to-r from-green-400 to-emerald-500' : percentage >= 50 ? 'bg-gradient-to-r from-yellow-400 to-orange-400' : 'bg-gradient-to-r from-red-400 to-pink-500'}`}
                />
            </div>
            {requirements.length > 0 && (
                <div className="flex flex-wrap gap-2">
                    {requirements.map(req => {
                        const matched = !skills.missing.includes(req);
                        return (
                            <span
                                key={req}
                                className={`text-xs font-semibold px-2.5 py-1 rounded-lg flex items-center gap-1.5 border ${matched ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-500 border-red-200'}`}
                            >
                                {matched ? <CheckCircle size={11} /> : <AlertCircle size={11} />}
                                {req}
                            </span>
                        );
                    })}
                </div>
            )}
        </div>
    );
};


// ─── Main Modal ────────────────────────────────────────
const JobApplicationModal = ({ job, isOpen, onClose }) => {
    const [currentStep, setCurrentStep] = useState(1);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [applicationId, setApplicationId] = useState('');
    const [draftSaved, setDraftSaved] = useState(false);

    // Form state
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phone: '',
        linkedin: '',
        coverLetter: '',
        agreedToTerms: false,
    });
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const [submitError, setSubmitError] = useState('');

    // Pre-fill with user profile data
    useEffect(() => {
        const fetchUserProfile = async () => {
            try {
                const res = await api.get('/student/profile/');
                const u = res.data?.user || {};
                setFormData(prev => ({
                    ...prev,
                    fullName: u.first_name && u.last_name ? `${u.first_name} ${u.last_name}` : prev.fullName,
                    email: u.email || prev.email,
                }));
            } catch { /* ignore */ }
        };
        if (isOpen) fetchUserProfile();
    }, [isOpen]);

    // File state
    const [uploadedFile, setUploadedFile] = useState(null);
    const [fileError, setFileError] = useState('');
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef(null);

    const draftKey = `job-app-draft-${job?.id}`;

    // ── Load draft from localStorage ──
    useEffect(() => {
        if (!job) return;
        try {
            const saved = localStorage.getItem(draftKey);
            if (saved) {
                const draft = JSON.parse(saved);
                setFormData(prev => ({ ...prev, ...draft.formData }));
                setCurrentStep(draft.currentStep || 1);
            }
        } catch { /* skip */ }
    }, [job, draftKey]);

    // ── Auto-save draft ──
    useEffect(() => {
        if (!isOpen || isSubmitted) return;
        const timer = setInterval(() => {
            localStorage.setItem(draftKey, JSON.stringify({ formData, currentStep }));
            setDraftSaved(true);
            setTimeout(() => setDraftSaved(false), 2000);
        }, AUTO_SAVE_INTERVAL);
        return () => clearInterval(timer);
    }, [isOpen, formData, currentStep, draftKey, isSubmitted]);

    // ── Save draft on step change ──
    useEffect(() => {
        if (isOpen && !isSubmitted) {
            localStorage.setItem(draftKey, JSON.stringify({ formData, currentStep }));
        }
    }, [currentStep]);

    // ── Validate a field ──
    const validateField = useCallback((name, value) => {
        const validator = validators[name];
        return validator ? validator(value) : '';
    }, []);

    const handleChange = (name, value) => {
        setFormData(prev => ({ ...prev, [name]: value }));
        if (touched[name]) {
            setErrors(prev => ({ ...prev, [name]: validateField(name, value) }));
        }
    };

    const handleBlur = (name) => {
        setTouched(prev => ({ ...prev, [name]: true }));
        setErrors(prev => ({ ...prev, [name]: validateField(name, formData[name]) }));
    };

    // ── File handling ──
    const handleFile = (file) => {
        setFileError('');
        if (!file) return;
        const ext = '.' + file.name.split('.').pop().toLowerCase();
        if (!ALLOWED_FILE_TYPES.includes(ext)) {
            setFileError('Only PDF, DOC, and DOCX files are allowed');
            return;
        }
        if (file.size > MAX_FILE_SIZE) {
            setFileError(`File size exceeds 5 MB (${(file.size / (1024 * 1024)).toFixed(1)} MB)`);
            return;
        }
        setUploadedFile(file);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        handleFile(file);
    };

    // ── Step validation ──
    const isStep1Valid = () => {
        const fieldNames = ['fullName', 'email', 'phone', 'linkedin'];
        const newErrors = {};
        fieldNames.forEach(n => { newErrors[n] = validateField(n, formData[n]); });
        setErrors(prev => ({ ...prev, ...newErrors }));
        setTouched({ fullName: true, email: true, phone: true, linkedin: true });
        return !Object.values(newErrors).some(e => e);
    };

    const isStep2Valid = () => {
        if (!uploadedFile) { setFileError('Please upload your resume'); return false; }
        return true;
    };

    const isStep3Valid = () => {
        if (!formData.agreedToTerms) return false;
        return true;
    };

    const handleNext = async () => {
        if (currentStep === 1 && !isStep1Valid()) return;
        if (currentStep === 2 && !isStep2Valid()) return;
        if (currentStep === 3 && !isStep3Valid()) return;

        if (currentStep === 3) {
            // Real API submission
            setIsSubmitting(true);
            setSubmitError('');
            try {
                const payload = new FormData();
                payload.append('cover_letter', formData.coverLetter);
                if (uploadedFile) payload.append('resume', uploadedFile);

                await api.post(`/jobs/${job.id}/apply/`, payload, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });

                setIsSubmitted(true);
                setApplicationId(generateAppId());
                localStorage.removeItem(draftKey);
                setCurrentStep(4);
            } catch (err) {
                const msg = err.response?.data?.detail || err.response?.data?.error || 'Failed to submit application. Please try again.';
                setSubmitError(msg);
            } finally {
                setIsSubmitting(false);
            }
            return;
        }
        setCurrentStep(prev => prev + 1);
    };

    const handleBack = () => {
        if (currentStep > 1) setCurrentStep(prev => prev - 1);
    };

    const handleClose = () => {
        if (!isSubmitted) {
            localStorage.setItem(draftKey, JSON.stringify({ formData, currentStep }));
        }
        // reset for next open
        setCurrentStep(1);
        setIsSubmitted(false);
        setIsSubmitting(false);
        setUploadedFile(null);
        setFileError('');
        setSubmitError('');
        setErrors({});
        setTouched({});
        onClose();
    };

    if (!job) return null;

    const inputClass = (name) =>
        `w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-all ${errors[name] && touched[name]
            ? 'border-red-300 bg-red-50/50 focus:border-red-400 focus:ring-2 focus:ring-red-100'
            : 'border-gray-200 bg-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100'
        }`;

    // ── Render steps ──
    const renderStep1 = () => (
        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }}>
            <JobSummaryCard job={job} />
            <h3 className="font-bold text-gray-800 mb-4 text-sm flex items-center gap-2">
                <User size={16} className="text-indigo-500" /> Applicant Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Full Name" icon={User} error={touched.fullName && errors.fullName}>
                    <input
                        type="text"
                        value={formData.fullName}
                        onChange={e => handleChange('fullName', e.target.value)}
                        onBlur={() => handleBlur('fullName')}
                        className={inputClass('fullName')}
                        placeholder="Enter your full name"
                    />
                </FormField>
                <FormField label="Email" icon={Mail} error={touched.email && errors.email}>
                    <input
                        type="email"
                        value={formData.email}
                        onChange={e => handleChange('email', e.target.value)}
                        onBlur={() => handleBlur('email')}
                        className={inputClass('email')}
                        placeholder="your@email.com"
                    />
                </FormField>
                <FormField label="Phone" icon={Phone} error={touched.phone && errors.phone}>
                    <input
                        type="tel"
                        value={formData.phone}
                        onChange={e => handleChange('phone', e.target.value)}
                        onBlur={() => handleBlur('phone')}
                        className={inputClass('phone')}
                        placeholder="+1 (555) 000-0000"
                    />
                </FormField>
                <FormField label="LinkedIn Profile" icon={Linkedin} error={touched.linkedin && errors.linkedin}>
                    <input
                        type="url"
                        value={formData.linkedin}
                        onChange={e => handleChange('linkedin', e.target.value)}
                        onBlur={() => handleBlur('linkedin')}
                        className={inputClass('linkedin')}
                        placeholder="https://linkedin.com/in/yourprofile"
                    />
                </FormField>
            </div>
        </motion.div>
    );

    const renderStep2 = () => (
        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }}>
            <h3 className="font-bold text-gray-800 mb-4 text-sm flex items-center gap-2">
                <FileText size={16} className="text-indigo-500" /> Upload Resume
            </h3>

            <div
                onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`relative border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all ${isDragging
                    ? 'border-indigo-400 bg-indigo-50/60 scale-[1.01]'
                    : uploadedFile
                        ? 'border-green-300 bg-green-50/40'
                        : 'border-gray-200 bg-gray-50/50 hover:border-indigo-300 hover:bg-indigo-50/30'
                    }`}
            >
                <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx"
                    className="hidden"
                    onChange={e => handleFile(e.target.files[0])}
                />

                {uploadedFile ? (
                    <div className="flex flex-col items-center gap-3">
                        <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center">
                            <FileText size={24} className="text-green-600" />
                        </div>
                        <div>
                            <p className="font-bold text-gray-800 text-sm">{uploadedFile.name}</p>
                            <p className="text-xs text-gray-400 mt-0.5">{(uploadedFile.size / 1024).toFixed(1)} KB</p>
                        </div>
                        <button
                            onClick={e => { e.stopPropagation(); setUploadedFile(null); }}
                            className="flex items-center gap-1.5 text-xs font-semibold text-red-500 hover:text-red-600 bg-red-50 px-3 py-1.5 rounded-lg transition-colors"
                        >
                            <Trash2 size={12} /> Remove
                        </button>
                    </div>
                ) : (
                    <div className="flex flex-col items-center gap-3">
                        <motion.div
                            animate={{ y: isDragging ? -6 : 0 }}
                            className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center"
                        >
                            <Upload size={28} className="text-indigo-400" />
                        </motion.div>
                        <div>
                            <p className="font-semibold text-gray-700 text-sm">
                                {isDragging ? 'Drop your file here' : 'Drag & drop your resume here'}
                            </p>
                            <p className="text-xs text-gray-400 mt-1">or <span className="text-indigo-500 font-semibold">browse files</span></p>
                        </div>
                        <p className="text-[11px] text-gray-400">PDF, DOC, DOCX — Max 5 MB</p>
                    </div>
                )}
            </div>

            <AnimatePresence>
                {fileError && (
                    <motion.p
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="text-xs text-red-500 font-medium flex items-center gap-1 mt-3"
                    >
                        <AlertCircle size={12} /> {fileError}
                    </motion.p>
                )}
            </AnimatePresence>
        </motion.div>
    );

    const renderStep3 = () => (
        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }} className="space-y-6">
            {/* Cover Letter */}
            <div>
                <h3 className="font-bold text-gray-800 mb-3 text-sm flex items-center gap-2">
                    <FileText size={16} className="text-indigo-500" /> Cover Letter <span className="text-gray-400 font-normal">(Optional)</span>
                </h3>
                <div className="relative">
                    <textarea
                        value={formData.coverLetter}
                        onChange={e => {
                            if (e.target.value.length <= COVER_LETTER_MAX) handleChange('coverLetter', e.target.value);
                        }}
                        rows={5}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all resize-none"
                        placeholder="Tell the hiring manager why you're a great fit for this role..."
                    />
                    <span className={`absolute bottom-3 right-3 text-[11px] font-semibold ${formData.coverLetter.length >= COVER_LETTER_MAX ? 'text-red-500' : 'text-gray-400'}`}>
                        {formData.coverLetter.length}/{COVER_LETTER_MAX}
                    </span>
                </div>
            </div>

            {/* Skills Match */}
            <SkillsMatch job={job} />

            {/* Review Summary */}
            <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 space-y-3">
                <h4 className="font-bold text-gray-700 text-sm">Application Summary</h4>
                <div className="grid grid-cols-2 gap-3 text-sm">
                    <div><span className="text-gray-400 text-xs">Name</span><p className="font-semibold text-gray-700">{formData.fullName}</p></div>
                    <div><span className="text-gray-400 text-xs">Email</span><p className="font-semibold text-gray-700">{formData.email}</p></div>
                    <div><span className="text-gray-400 text-xs">Phone</span><p className="font-semibold text-gray-700">{formData.phone}</p></div>
                    <div><span className="text-gray-400 text-xs">Resume</span><p className="font-semibold text-gray-700 truncate">{uploadedFile?.name || '—'}</p></div>
                </div>
            </div>

            {/* Terms */}
            <label className="flex items-start gap-3 cursor-pointer group">
                <input
                    type="checkbox"
                    checked={formData.agreedToTerms}
                    onChange={e => handleChange('agreedToTerms', e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 accent-indigo-600"
                />
                <span className="text-sm text-gray-600 leading-relaxed group-hover:text-gray-800 transition-colors">
                    I agree to the <span className="text-indigo-600 font-semibold underline">Terms & Conditions</span> and <span className="text-indigo-600 font-semibold underline">Privacy Policy</span>. I certify that all information provided is accurate.
                </span>
            </label>
        </motion.div>
    );

    const renderStep4 = () => (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="text-center py-8"
        >
            {/* Success animation */}
            <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 12, delay: 0.2 }}
                className="w-24 h-24 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl shadow-green-200 success-pulse"
            >
                <CheckCircle size={40} className="text-white" strokeWidth={2.5} />
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Application Submitted! 🎉</h2>
                <p className="text-gray-500 mb-6 max-w-sm mx-auto text-sm leading-relaxed">
                    Your application has been successfully submitted. You'll hear back from the recruiter soon.
                </p>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
                className="bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-100 rounded-2xl p-6 max-w-sm mx-auto mb-6"
            >
                <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">Application ID</p>
                <p className="text-lg font-bold text-indigo-700 font-mono">{applicationId}</p>
                <div className="mt-4 space-y-2 text-left">
                    <p className="text-xs text-gray-600 flex items-center gap-2"><CheckCircle size={12} className="text-green-500" /> Application received by {job.company}</p>
                    <p className="text-xs text-gray-600 flex items-center gap-2"><Clock size={12} className="text-indigo-400" /> Expected response within 5-7 business days</p>
                    <p className="text-xs text-gray-600 flex items-center gap-2"><Mail size={12} className="text-indigo-400" /> Confirmation sent to {formData.email}</p>
                </div>
            </motion.div>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
                className="flex flex-col sm:flex-row gap-3 justify-center"
            >
                <button
                    onClick={handleClose}
                    className="flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl shadow-lg shadow-indigo-200 transition-all active:scale-[0.98]"
                >
                    <ExternalLink size={16} /> Track Application Status
                </button>
                <button
                    onClick={handleClose}
                    className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-sm rounded-xl transition-all active:scale-[0.98]"
                >
                    Close
                </button>
            </motion.div>
        </motion.div>
    );

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6"
                >
                    {/* Backdrop — ONLY this closes the modal */}
                    <div
                        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                        onClick={handleClose}
                    />

                    {/* Modal — no onClick so nothing bubbles to backdrop */}
                    <motion.div
                        initial={{ opacity: 0, y: 40, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 40, scale: 0.97 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        className="relative w-full max-w-2xl max-h-[90vh] bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-6 pt-6 pb-2">
                            <div>
                                <h2 className="text-lg font-bold text-gray-900">
                                    {isSubmitted ? 'Application Submitted' : 'Apply for Position'}
                                </h2>
                                {!isSubmitted && (
                                    <p className="text-xs text-gray-400 mt-0.5">Step {currentStep} of {STEPS.length}</p>
                                )}
                            </div>
                            <div className="flex items-center gap-3">
                                {/* Auto-save indicator */}
                                <AnimatePresence>
                                    {draftSaved && !isSubmitted && (
                                        <motion.span
                                            initial={{ opacity: 0, x: 10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: 10 }}
                                            className="text-[11px] text-green-500 font-semibold flex items-center gap-1"
                                        >
                                            <Save size={11} /> Draft saved
                                        </motion.span>
                                    )}
                                </AnimatePresence>
                                <button
                                    onClick={handleClose}
                                    className="p-2 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-all"
                                >
                                    <X size={20} />
                                </button>
                            </div>
                        </div>

                        {/* Step Progress */}
                        {!isSubmitted && (
                            <div className="px-6 pt-2">
                                <StepProgress currentStep={currentStep} />
                            </div>
                        )}

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto px-6 pb-4 custom-scrollbar">
                            <AnimatePresence mode="wait">
                                {currentStep === 1 && renderStep1()}
                                {currentStep === 2 && renderStep2()}
                                {currentStep === 3 && renderStep3()}
                                {currentStep === 4 && renderStep4()}
                            </AnimatePresence>
                        </div>

                        {/* Footer Navigation */}
                        {!isSubmitted && (
                            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/50">
                                {submitError && (
                                    <div className="mb-3 flex items-center gap-2 bg-red-50 border border-red-100 rounded-xl px-4 py-2.5 text-sm text-red-600">
                                        <AlertCircle size={15} />
                                        {submitError}
                                    </div>
                                )}
                                <div className="flex items-center justify-between">
                                    <button
                                        onClick={handleBack}
                                        disabled={currentStep === 1}
                                        className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${currentStep === 1 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-600 hover:bg-white hover:shadow-sm active:scale-[0.98]'}`}
                                    >
                                        <ChevronLeft size={16} /> Back
                                    </button>

                                    <button
                                        onClick={handleNext}
                                        disabled={isSubmitting || (currentStep === 3 && !formData.agreedToTerms)}
                                        className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold shadow-lg transition-all active:scale-[0.98] ${currentStep === 3 && !formData.agreedToTerms
                                            ? 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none'
                                            : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-200'
                                            }`}
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <motion.div
                                                    animate={{ rotate: 360 }}
                                                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                                    className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                                                />
                                                Submitting...
                                            </>
                                        ) : currentStep === 3 ? (
                                            <>
                                                <Send size={16} /> Submit Application
                                            </>
                                        ) : (
                                            <>
                                                Next <ChevronRight size={16} />
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        )}
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default JobApplicationModal;
