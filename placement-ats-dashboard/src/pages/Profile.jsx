import { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    MapPin, Camera, Edit3, Plus, Trash2, X, Check,
    GraduationCap, Briefcase, Code2, Award, Link2, FileText,
    Upload, Github, Linkedin, Globe, ChevronDown, Star,
    BookOpen, Calendar, ExternalLink, Shield, Zap, Loader2
} from 'lucide-react';
import api from '../services/api';
import { useProfile } from '../context/ProfileContext';
import { useTheme } from '../context/ThemeContext';


const Profile = () => {
    const { theme } = useTheme();
    const { profile, setProfile, fetchProfile } = useProfile();

    const [toast, setToast] = useState(null);
    
    const [saving, setSaving] = useState({});
    const [timestamps, setTimestamps] = useState({});
    const fileInputRef = useRef(null);

    // ─── Edit states ─────────────────────────────────
    const [editingHeader, setEditingHeader] = useState(false);
    const [headerDraft, setHeaderDraft] = useState({ name: '', headline: '', location: '' });
    const [editingAbout, setEditingAbout] = useState(false);
    const [aboutDraft, setAboutDraft] = useState('');
    const [showAvailDropdown, setShowAvailDropdown] = useState(false);
    const [addingSkill, setAddingSkill] = useState(false);
    const [skillInput, setSkillInput] = useState('');
    const [skillLevel, setSkillLevel] = useState('Intermediate');
    const [editingSocial, setEditingSocial] = useState(false);
    const [socialDraft, setSocialDraft] = useState({});
    const [showEduForm, setShowEduForm] = useState(false);
    const [editingEdu, setEditingEdu] = useState(null);
    const [showExpForm, setShowExpForm] = useState(false);
    const [editingExp, setEditingExp] = useState(null);
    const [showProjectForm, setShowProjectForm] = useState(false);
    const [editingProject, setEditingProject] = useState(null);
    const [showAchForm, setShowAchForm] = useState(false);
    const [editingAch, setEditingAch] = useState(null);

    useEffect(() => {
        if (profile) {
            setHeaderDraft({
                name: profile.first_name || profile.username || '',
                headline: profile.headline || '',
                location: profile.location || ''
            });
            setAboutDraft(profile.about || '');
            setSocialDraft(profile.social || {});
        }
    }, [profile]);

    if (!profile) return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
            <span className="ml-2 text-gray-500 font-medium tracking-wide">Loading Profile...</span>
        </div>
    );

    const currentAvail = availabilityOptions.find(o => o.value === profile?.availability) || availabilityOptions[2];
    const filteredSuggestions = skillSuggestions.filter(s =>
        s.toLowerCase().includes(skillInput.toLowerCase()) && !(profile?.skills || []).find(sk => sk.name === s)
    );


    const showToast = (msg, type = 'success') => setToast({ msg, type });
    const stamp = (section) => setTimestamps(t => ({ ...t, [section]: Date.now() }));
    const updateCompletion = (p) => ({ ...p, profile_completion: computeCompletion(p) });

    // ─── Generic save wrapper ────────────────────────
    const doSave = async (section, fnOrProfileToSave) => {
        setSaving(s => ({ ...s, [section]: true }));

        let updatedProfile = profile;
        if (typeof fnOrProfileToSave === 'function') {
            fnOrProfileToSave(); // Normally state updates would be asynchronous, but we'll try to get state.
        } else if (fnOrProfileToSave) {
            updatedProfile = fnOrProfileToSave;
        }

        try {
            await api.patch('/student/profile/', updatedProfile);
            await fetchProfile();
            stamp(section);
            showToast(`${section} updated successfully!`);
        } catch (error) {
            showToast(`Failed to save ${section}`, 'error');
            console.error(error);
        } finally {
            setSaving(s => ({ ...s, [section]: false }));
        }
    };

    // ─── Header ──────────────────────────────────────
    const saveHeader = () => {
        const p = updateCompletion({ ...profile, ...headerDraft });
        setProfile(p);
        setEditingHeader(false);
        doSave('Profile', p);
    };
    const headerChanged = headerDraft.name !== (profile.first_name || profile.username) || headerDraft.headline !== profile.headline || headerDraft.location !== profile.location;

    // ─── About ───────────────────────────────────────
    const saveAbout = () => {
        const p = updateCompletion({ ...profile, about: aboutDraft });
        setProfile(p);
        setEditingAbout(false);
        doSave('About', p);
    };

    // ─── Availability ────────────────────────────────
    const setAvailability = (val) => {
        const p = { ...profile, availability: val };
        setProfile(p);
        setShowAvailDropdown(false);
        doSave('Status', p);
    };

    // ─── Education ───────────────────────────────────
    const saveEducation = (edu) => {
        let newEdu;
        if (editingEdu) newEdu = profile.education.map(e => e.id === edu.id ? edu : e);
        else newEdu = [...profile.education, { ...edu, id: Date.now() }];

        const p = updateCompletion({ ...profile, education: newEdu });
        setProfile(p);
        setShowEduForm(false); setEditingEdu(null);
        doSave('Education', p);
    };
    const confirmDeleteEdu = (id) => { if(window.confirm(
        'Are you sure you want to delete this education entry? This action cannot be undone.')) {
            const p = updateCompletion({ ...profile, education: profile.education.filter(e => e.id !== id) });
            setProfile(p); doSave('Education', p);
        }
    };

    // ─── Skills ──────────────────────────────────────
    const addSkill = (name) => {
        if (!name.trim() || (profile.skills || []).find(s => s.name === name)) return;
        const p = updateCompletion({ ...profile, skills: [...(profile.skills || []), { id: Date.now(), name, level: skillLevel, highlighted: (profile.skills || []).filter(s => s.highlighted).length < 5 }] });
        setProfile(p); setSkillInput(''); setAddingSkill(false); doSave('Skills', p);
    };
    const removeSkill = (id) => { if(window.confirm(
        'Remove this skill from your profile?')) {
            const p = updateCompletion({ ...profile, skills: (profile.skills || []).filter(s => s.id !== id) });
            setProfile(p); doSave('Skills', p);
        }
    };
    const changeLevel = (id, level) => {
        const p = { ...profile, skills: (profile.skills || []).map(s => s.id === id ? { ...s, level } : s) };
        setProfile(p); doSave('Skills', p);
    };

    // ─── Experience ──────────────────────────────────
    const saveExperience = (exp) => {
        let newExp;
        if (editingExp) newExp = profile.experience.map(e => e.id === exp.id ? exp : e);
        else newExp = [...profile.experience, { ...exp, id: Date.now() }];

        const p = updateCompletion({ ...profile, experience: newExp });
        setProfile(p); setShowExpForm(false); setEditingExp(null); doSave('Experience', p);
    };
    const confirmDeleteExp = (id) => { if(window.confirm(
        'Delete this experience entry?')) {
            const p = updateCompletion({ ...profile, experience: (profile.experience || []).filter(e => e.id !== id) });
            setProfile(p); doSave('Experience', p);
        }
    };

    // ─── Projects ────────────────────────────────────
    const saveProject = (proj) => {
        let newProj;
        if (editingProject) newProj = profile.projects.map(pr => pr.id === proj.id ? proj : pr);
        else newProj = [...profile.projects, { ...proj, id: Date.now() }];

        const p = updateCompletion({ ...profile, projects: newProj });
        setProfile(p); setShowProjectForm(false); setEditingProject(null); doSave('Projects', p);
    };
    const confirmDeleteProject = (id) => { if(window.confirm(
        'Delete this project?')) {
            const p = updateCompletion({ ...profile, projects: (profile.projects || []).filter(pr => pr.id !== id) });
            setProfile(p); doSave('Projects', p);
        }
    };

    // ─── Achievements ────────────────────────────────
    const saveAchievement = (ach) => {
        let newAch;
        if (editingAch) newAch = profile.achievements.map(a => a.id === ach.id ? ach : a);
        else newAch = [...profile.achievements, { ...ach, id: Date.now() }];

        const p = updateCompletion({ ...profile, achievements: newAch });
        setProfile(p); setShowAchForm(false); setEditingAch(null); doSave('Achievements', p);
    };
    const confirmDeleteAch = (id) => { if(window.confirm(
        'Delete this achievement?')) {
            const p = updateCompletion({ ...profile, achievements: (profile.achievements || []).filter(a => a.id !== id) });
            setProfile(p); doSave('Achievements', p);
        }
    };

    // ─── Social ──────────────────────────────────────
    const saveSocial = () => {
        const p = updateCompletion({ ...profile, social: { ...socialDraft } });
        setProfile(p); setEditingSocial(false); doSave('Social', p);
    };
    const socialChanged = JSON.stringify(socialDraft) !== JSON.stringify(profile.social || {});

    // ─── Resume ──────────────────────────────────────
    const handleResumeUpload = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setProfile(p => updateCompletion({ ...p, resume: { fileName: file.name, uploadDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }), atsScore: Math.floor(Math.random() * 20) + 75 } }));
        showToast('Resume uploaded successfully!'); stamp('Resume');
    };

    const handleProfilePictureChange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('profile_picture', file);

        try {
            setSaving(s => ({ ...s, ProfilePic: true }));
            await api.patch('/student/profile/', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            await fetchProfile();
            showToast('Profile picture updated!');
            stamp('Profile');
        } catch (error) {
            showToast('Failed to update profile picture', 'error');
            console.error(error);
        } finally {
            setSaving(s => ({ ...s, ProfilePic: false }));
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-fade-in pb-12 transition-colors duration-300">


            {/* TOAST */}
            <AnimatePresence>{toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}</AnimatePresence>
            {/* CONFIRM DIALOG */}
            

            {/* ═══ 1. PROFILE HEADER ═══ */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden group/header">

                <div className="h-36 bg-gradient-to-r from-indigo-500 via-blue-500 to-cyan-400 relative">
                    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDE4YzMuMzE0IDAgNi0yLjY4NiA2LTZzLTIuNjg2LTYtNi02LTYgMi42ODYtNiA2IDIuNjg2IDYgNiA2em0wIDJjLTQuNDE4IDAtOC0zLjU4Mi04LThzMy41ODItOCA4LTggOCAzLjU4MiA4IDgtMy41ODIgOC04IDh6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-30" />
                </div>
                <div className="px-6 pb-6 relative">
                    <div className="relative -mt-16 mb-4 w-28 h-28">
                        <img src={profile?.profile_image 
                            ? (profile.profile_image.startsWith('http') ? profile.profile_image : `http://127.0.0.1:8000${profile.profile_image}`)
                            : "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNTAiIGhlaWdodD0iMTUwIiB2aWV3Qm94PSIwIDAgMTUwIDE1MCI+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTUwIiBmaWxsPSIjZWVlIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZpbGw9IiNhYWEiIGR5PSIuM2VtIiBmb250LWZhbWlseT0ic2Fucy1zZXJpZiIgZm9udC1zaXplPSIyMCIgdGV4dC1hbmNob3I9Im1pZGRsZSI+VXNlcjwvdGV4dD48L3N2Zz4="
                        } alt="Profile" className="w-28 h-28 rounded-full border-4 border-white dark:border-gray-800 shadow-lg object-cover" />

                        <input type="file" ref={fileInputRef} onChange={handleProfilePictureChange} className="hidden" accept="image/*" />
                        <button 
                            onClick={() => fileInputRef.current?.click()}
                            disabled={saving.ProfilePic}
                            className="absolute bottom-1 right-1 p-1.5 bg-indigo-600 text-white rounded-full shadow-md hover:bg-indigo-700 transition-colors disabled:opacity-50"
                        >
                            {saving.ProfilePic ? <Loader2 size={14} className="animate-spin" /> : <Camera size={14} />}
                        </button>
                    </div>

                    <AnimatePresence mode="wait">
                        {editingHeader ? (
                            <motion.div key="edit" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                                <input value={headerDraft.name} onChange={e => setHeaderDraft(d => ({ ...d, name: e.target.value }))}
                                    className={inputCls} placeholder="Full Name" autoFocus />
                                <input value={headerDraft.headline} onChange={e => setHeaderDraft(d => ({ ...d, headline: e.target.value }))}
                                    className={inputCls} placeholder="Headline (e.g. Aspiring Full Stack Developer)" />
                                <input value={headerDraft.location} onChange={e => setHeaderDraft(d => ({ ...d, location: e.target.value }))}
                                    className={inputCls} placeholder="Location" />
                                <div className="flex items-center gap-2 pt-1">
                                    <button onClick={() => { setHeaderDraft({ name: profile.first_name || profile.username || '', headline: profile.headline || '', location: profile.location || '' }); setEditingHeader(false); }} className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors">Cancel</button>
                                    <button onClick={saveHeader} disabled={!headerChanged || saving.Profile} className={`px-4 py-2 text-sm font-medium rounded-xl transition-all flex items-center gap-2 ${(!headerChanged || saving.Profile) ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm'}`}>{saving.Profile ? 'Saving...' : 'Save'}</button>
                                    <UpdatedTimestamp time={timestamps.Profile} />
                                </div>
                            </motion.div>
                        ) : (
                            <motion.div key="view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{profile.first_name || profile.username}</h1>
                                        <button onClick={() => setEditingHeader(true)}
                                            className="p-1.5 text-gray-400 hover:text-indigo-600 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/40 opacity-0 group-hover/header:opacity-100 transition-all"><Edit3 size={15} /></button>
                                    </div>
                                    <p className="text-indigo-600 dark:text-indigo-400 font-bold mt-0.5">{profile.headline}</p>
                                    <div className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400 text-sm mt-1 font-medium"><MapPin size={14} /> {profile.location}</div>
                                    <UpdatedTimestamp time={timestamps.Profile} />
                                </div>

                                <div className="relative">
                                    <button onClick={() => setShowAvailDropdown(!showAvailDropdown)}
                                        className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-black border transition-colors ${currentAvail.bgColor} ${currentAvail.textColor} ${currentAvail.borderColor} dark:bg-opacity-10 dark:border-opacity-20`}>
                                        <span className={`w-2.5 h-2.5 rounded-full ${currentAvail.color}`} />
                                        {currentAvail.label.toUpperCase()}
                                        <ChevronDown size={14} className={`transition-transform ${showAvailDropdown ? 'rotate-180' : ''}`} />
                                    </button>
                                    <AnimatePresence>
                                        {showAvailDropdown && (
                                            <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}
                                                className="absolute right-0 mt-2 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 py-2 z-20 w-56">
                                                {availabilityOptions.map(opt => (
                                                    <button key={opt.value} onClick={() => setAvailability(opt.value)}
                                                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-left">
                                                        <span className={`w-2.5 h-2.5 rounded-full ${opt.color}`} />
                                                        <span className="font-bold text-gray-700 dark:text-gray-200">{opt.label}</span>
                                                        {profile.availability === opt.value && <Check size={14} className="ml-auto text-indigo-600 dark:text-indigo-400" />}
                                                    </button>
                                                ))}
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div className="mt-6">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">Profile Completion</span>
                            <span className="text-xs font-black text-indigo-600 dark:text-indigo-400">{profile.profile_completion}%</span>
                        </div>
                        <div className="w-full h-2.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                            <motion.div initial={{ width: 0 }} animate={{ width: `${profile.profile_completion}%` }}
                                transition={{ duration: 1, ease: 'easeOut' }}
                                className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full shadow-[0_0_10px_rgba(99,102,241,0.3)]" />
                        </div>
                    </div>

                </div>
            </motion.div>

            {/* ═══ 2. ABOUT ═══ */}
            <SectionCard title="About" icon={BookOpen} onEdit={() => { setAboutDraft(profile.about || ''); setEditingAbout(true); }} updatedAt={timestamps.About}>
                <AnimatePresence mode="wait">
                    {editingAbout ? (
                        <motion.div key="edit" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                            <textarea value={aboutDraft || ''} onChange={e => setAboutDraft(e.target.value.slice(0, 500))}
                                className="w-full p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-700 dark:text-gray-200 font-bold leading-relaxed resize-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 outline-none transition-all"
                                rows={5} placeholder="Write a short professional bio..." autoFocus />
                            <div className="flex items-center justify-between mt-2">
                                <span className={`text-xs font-black ${(aboutDraft || '').length > 450 ? 'text-orange-500' : 'text-gray-400 dark:text-gray-500'}`}>{(aboutDraft || '').length}/500</span>
                                <div className="flex gap-2">
                                    <button onClick={() => { setAboutDraft(profile.about); setEditingAbout(false); }} className="px-4 py-2 text-sm font-bold text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">Cancel</button>
                                    <button onClick={saveAbout} disabled={aboutDraft === profile.about || saving.About} className={`px-4 py-2 text-sm font-bold rounded-xl transition-all flex items-center gap-2 ${(aboutDraft === profile.about || saving.About) ? 'bg-gray-200 dark:bg-gray-800 text-gray-400 cursor-not-allowed' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm'}`}>{saving.About ? 'Saving...' : 'Save'}</button>
                                </div>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div key="view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                            <p className="text-sm text-gray-600 dark:text-gray-400 font-medium leading-relaxed">{profile.about || 'No bio yet.'}</p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </SectionCard>


            {/* ═══ 3. EDUCATION ═══ */}
            <SectionCard title="Education" icon={GraduationCap} onAdd={() => { setEditingEdu(null); setShowEduForm(true); }} addLabel="Add Education" updatedAt={timestamps.Education}>
                <div className="space-y-4">
                    {(profile.education || []).map(edu => (
                        <div key={edu.id} className="flex gap-4 p-4 rounded-xl bg-gray-50/70 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700 group">
                            <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 text-indigo-500 dark:text-indigo-400 h-fit"><GraduationCap size={22} /></div>
                            <div className="flex-1">
                                <h3 className="font-bold text-gray-800 dark:text-gray-100">{edu.college}</h3>
                                <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">{edu.degree} — {edu.branch}</p>
                                <div className="flex items-center gap-4 mt-2 text-xs text-gray-500 dark:text-gray-400">
                                    <span className="font-black text-indigo-600 dark:text-indigo-400">CGPA: {edu.cgpa}</span>
                                    <span className="font-bold">{edu.startYear} – {edu.endYear}</span>
                                </div>
                            </div>
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => { setEditingEdu(edu); setShowEduForm(true); }}
                                    className="p-1.5 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/40 transition-colors"><Edit3 size={15} /></button>
                                <button onClick={() => confirmDeleteEdu(edu.id)}
                                    className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/40 transition-colors"><Trash2 size={15} /></button>
                            </div>
                        </div>
                    ))}
                    {(profile.education || []).length === 0 && <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-4 font-medium">No education added yet.</p>}
                </div>
                <EduFormModal show={showEduForm} onClose={() => { setShowEduForm(false); setEditingEdu(null); }} onSave={saveEducation} initial={editingEdu} saving={saving.Education} />
            </SectionCard>


            {/* ═══ 4. SKILLS ═══ */}
            <SectionCard title="Skills" icon={Zap} onAdd={() => setAddingSkill(true)} addLabel="Add Skill" updatedAt={timestamps.Skills}>
                <div className="mb-4">
                    <p className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-3">Top Endorsed Skills</p>
                    <div className="flex flex-wrap gap-2.5">
                        {(profile.skills || []).filter(s => s.highlighted).slice(0, 5).map(s => (
                            <span key={s.id} className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-full text-xs font-bold border border-indigo-100 dark:border-indigo-800 shadow-sm transition-transform hover:scale-105">
                                <Star size={12} className="fill-indigo-400 text-indigo-400 dark:fill-indigo-500 dark:text-indigo-500" /> {s.name.toUpperCase()}
                            </span>
                        ))}
                        {(profile.skills || []).filter(s => s.highlighted).length === 0 && <span className="text-xs text-gray-400 italic">No highlighted skills.</span>}
                    </div>
                </div>
                <div className="flex flex-wrap gap-2">
                    {(profile.skills || []).map(s => (
                        <div key={s.id} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black border tracking-wider transition-all hover:shadow-md ${levelColors[s.level]} dark:bg-opacity-10 dark:border-opacity-20 group relative`}>
                            {s.name.toUpperCase()}
                            <select value={s.level} onChange={e => changeLevel(s.id, e.target.value)}
                                className="opacity-0 group-hover:opacity-100 text-[9px] bg-transparent border-none outline-none cursor-pointer transition-opacity font-black text-current ml-1" style={{ width: '85px' }}>
                                <option>Beginner</option><option>Intermediate</option><option>Advanced</option>
                            </select>
                            <button onClick={() => removeSkill(s.id)} className="ml-0.5 opacity-0 group-hover:opacity-100 transition-opacity text-current hover:text-red-500 transition-colors"><X size={12} /></button>
                        </div>
                    ))}
                    {(profile.skills || []).length === 0 && <p className="text-sm text-gray-400 dark:text-gray-500 font-medium">Add skills to showcase your expertise.</p>}
                </div>

                <AnimatePresence>
                    {addingSkill && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mt-4 overflow-hidden">
                            <div className="flex gap-2">
                                <div className="relative flex-1">
                                    <input value={skillInput} onChange={e => setSkillInput(e.target.value)}
                                        onKeyDown={e => e.key === 'Enter' && addSkill(skillInput)}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 outline-none"
                                        placeholder="Type a skill..." autoFocus />
                                    {skillInput && filteredSuggestions.length > 0 && (
                                        <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-20 max-h-40 overflow-y-auto">
                                            {filteredSuggestions.slice(0, 6).map(s => (
                                                <button key={s} onClick={() => addSkill(s)} className="w-full text-left px-4 py-2 text-sm hover:bg-indigo-50 transition-colors text-gray-700">{s}</button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                                <select value={skillLevel} onChange={e => setSkillLevel(e.target.value)}
                                    className="px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500/20">
                                    <option>Beginner</option><option>Intermediate</option><option>Advanced</option>
                                </select>
                                <button onClick={() => addSkill(skillInput)} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors">Add</button>
                                <button onClick={() => { setAddingSkill(false); setSkillInput(''); }} className="p-2 text-gray-400 hover:text-gray-600"><X size={18} /></button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </SectionCard>

            {/* ═══ 5. EXPERIENCE ═══ */}
            <SectionCard title="Experience / Internships" icon={Briefcase} onAdd={() => { setEditingExp(null); setShowExpForm(true); }} addLabel="Add Experience" updatedAt={timestamps.Experience}>
                <div className="space-y-4">
                    {(profile.experience || []).map(exp => (
                        <div key={exp.id} className="flex gap-4 p-5 rounded-xl bg-gray-50/70 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700 group transition-all hover:shadow-md">
                            <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-500 dark:text-blue-400 h-fit shadow-sm"><Briefcase size={22} /></div>
                            <div className="flex-1">
                                <h3 className="font-black text-gray-800 dark:text-gray-100 tracking-tight">{exp.role}</h3>
                                <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400 mt-0.5">{exp.company}</p>
                                <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1.5 flex items-center gap-1.5 font-bold"><Calendar size={12} /> {exp.duration.toUpperCase()}</p>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mt-3 leading-relaxed font-medium">{exp.responsibilities}</p>
                            </div>
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => { setEditingExp(exp); setShowExpForm(true); }}
                                    className="p-1.5 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/40 transition-colors"><Edit3 size={15} /></button>
                                <button onClick={() => confirmDeleteExp(exp.id)}
                                    className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/40 transition-colors"><Trash2 size={15} /></button>
                            </div>
                        </div>
                    ))}
                    {(profile.experience || []).length === 0 && <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-4 font-medium">No professional experience listed.</p>}
                </div>
                <ExpFormModal show={showExpForm} onClose={() => { setShowExpForm(false); setEditingExp(null); }} onSave={saveExperience} initial={editingExp} saving={saving.Experience} />
            </SectionCard>


            {/* ═══ 6. PROJECTS ═══ */}
            <SectionCard title="Featured Projects" icon={Code2} onAdd={() => { setEditingProject(null); setShowProjectForm(true); }} addLabel="Add Project" updatedAt={timestamps.Projects}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {(profile.projects || []).map(proj => (
                        <motion.div key={proj.id} whileHover={{ y: -5 }}
                            className="p-6 rounded-2xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800/40 shadow-sm hover:shadow-xl transition-all group relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-bl-full -mr-10 -mt-10 transition-transform group-hover:scale-150" />
                            <div className="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => { setEditingProject(proj); setShowProjectForm(true); }}
                                    className="p-1.5 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/40 transition-colors"><Edit3 size={14} /></button>
                                <button onClick={() => confirmDeleteProject(proj.id)}
                                    className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/40 transition-colors"><Trash2 size={14} /></button>
                            </div>
                            <h3 className="font-black text-gray-800 dark:text-gray-100 mb-2 truncate pr-12 tracking-tight">{proj.title}</h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed mb-4 line-clamp-3 font-medium h-12">{proj.description}</p>
                            <div className="flex flex-wrap gap-2 mb-5">
                                {(proj.techStack || []).map(t => (
                                    <span key={t} className="px-2.5 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300 rounded-md text-[10px] font-black uppercase tracking-wider">{t}</span>
                                ))}
                            </div>
                            <div className="flex gap-4 pt-2 border-t border-gray-50 dark:border-gray-700/50 mt-auto">
                                {proj.github && <a href={proj.github} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-xs font-bold text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"><Github size={14} /> REPO</a>}
                                {proj.live && <a href={proj.live} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-xs font-bold text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"><ExternalLink size={14} /> LIVE</a>}
                            </div>
                        </motion.div>
                    ))}
                    {(profile.projects || []).length === 0 && <p className="text-sm text-gray-400 dark:text-gray-500 font-medium">Showcase your technical projects here.</p>}
                </div>
                <ProjectFormModal show={showProjectForm} onClose={() => { setShowProjectForm(false); setEditingProject(null); }} onSave={saveProject} initial={editingProject} saving={saving.Projects} />
            </SectionCard>


            {/* ═══ 7. RESUME ═══ */}
            <SectionCard title="Resume & Documents" icon={FileText} updatedAt={timestamps.Resume}>
                <div className="flex flex-col md:flex-row gap-8">
                    <div onClick={() => fileInputRef.current?.click()}
                        className="flex-1 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-2xl p-10 flex flex-col items-center justify-center cursor-pointer hover:border-indigo-300 dark:hover:border-indigo-500 hover:bg-indigo-50/30 dark:hover:bg-indigo-900/10 transition-all group">
                        <Upload size={40} className="text-gray-300 dark:text-gray-600 group-hover:text-indigo-400 dark:group-hover:text-indigo-400 transition-colors mb-4" />
                        <p className="text-sm font-black text-gray-500 dark:text-gray-400">Click to upload or replace resume</p>
                        <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-2 font-bold uppercase tracking-wider">PDF, DOC up to 5MB</p>
                        <input type="file" ref={fileInputRef} className="hidden" accept=".pdf,.doc,.docx" onChange={handleResumeUpload} />
                    </div>
                    {profile.resume && (
                        <div className="flex-1 flex flex-col items-center gap-6">
                            <div className="p-5 bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 w-full flex items-center gap-4 hover:shadow-md transition-shadow">
                                <div className="p-3 rounded-xl bg-red-50 dark:bg-red-900/30 text-red-500 dark:text-red-400 shadow-sm"><FileText size={24} /></div>
                                <div className="flex-1 truncate">
                                    <p className="text-sm font-black text-gray-800 dark:text-gray-100 truncate">{profile.resume.fileName}</p>
                                    <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase mt-0.5">Uploaded {profile.resume.uploadDate}</p>
                                </div>
                            </div>
                            <div className="flex flex-col items-center">
                                <div className="relative w-28 h-28">
                                    <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
                                        <circle cx="50" cy="50" r="42" stroke="#f3f4f6" strokeWidth="8" fill="none" className="dark:stroke-gray-800" />
                                        <motion.circle cx="50" cy="50" r="42" stroke="url(#atsGrad)" strokeWidth="8" fill="none"
                                            strokeLinecap="round" strokeDasharray={2 * Math.PI * 42}
                                            initial={{ strokeDashoffset: 2 * Math.PI * 42 }}
                                            animate={{ strokeDashoffset: 2 * Math.PI * 42 * (1 - (profile.resume.atsScore || 0) / 100) }}
                                            transition={{ duration: 1.5, ease: 'easeOut' }} />
                                        <defs><linearGradient id="atsGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                                            <stop offset="0%" stopColor="#6366f1" /><stop offset="100%" stopColor="#06b6d4" />
                                        </linearGradient></defs>
                                    </svg>
                                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                                        <span className="text-2xl font-black text-gray-800 dark:text-gray-100">{profile.resume.atsScore}%</span>
                                    </div>
                                </div>
                                <p className="text-[10px] font-black text-gray-400 dark:text-gray-500 mt-3 uppercase tracking-widest text-center">ATS Compatibility Score</p>
                                <div className="flex items-center gap-1.5 mt-2 px-3 py-1 bg-green-50 dark:bg-green-900/20 rounded-full border border-green-100 dark:border-green-900/30">
                                    <Shield size={12} className="text-green-500" />
                                    <span className="text-[10px] text-green-600 dark:text-green-400 font-black uppercase">Optimized</span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </SectionCard>


            {/* ═══ 8. ACHIEVEMENTS ═══ */}
            <SectionCard title="Achievements & Honors" icon={Award} onAdd={() => { setEditingAch(null); setShowAchForm(true); }} addLabel="Add" updatedAt={timestamps.Achievements}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {(profile.achievements || []).map(ach => (
                        <motion.div key={ach.id} whileHover={{ scale: 1.02 }}
                            className="flex items-center gap-4 p-5 rounded-2xl bg-gradient-to-r from-amber-50/60 to-orange-50/40 dark:from-amber-900/10 dark:to-orange-900/10 border border-orange-100/60 dark:border-orange-800/30 group relative transition-all hover:shadow-lg">
                            <div className="text-3xl drop-shadow-sm">{ach.icon}</div>
                            <div className="flex-1 min-w-0">
                                <h4 className="font-black text-gray-800 dark:text-gray-100 text-sm truncate tracking-tight">{ach.title}</h4>
                                <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mt-0.5">{ach.issuer} • {ach.date}</p>
                            </div>
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => { setEditingAch(ach); setShowAchForm(true); }}
                                    className="p-1.5 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg hover:bg-white/80 dark:hover:bg-gray-800 shadow-sm transition-all"><Edit3 size={13} /></button>
                                <button onClick={() => confirmDeleteAch(ach.id)}
                                    className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-white/80 dark:hover:bg-gray-800 shadow-sm transition-all"><Trash2 size={13} /></button>
                            </div>
                        </motion.div>
                    ))}
                    {(profile.achievements || []).length === 0 && <p className="text-sm text-gray-400 dark:text-gray-500 font-medium">Add your certificates and awards.</p>}
                </div>
                <AchFormModal show={showAchForm} onClose={() => { setShowAchForm(false); setEditingAch(null); }} onSave={saveAchievement} initial={editingAch} saving={saving.Achievements} />
            </SectionCard>


            {/* ═══ 9. SOCIAL LINKS ═══ */}
            <SectionCard title="Digital Presence" icon={Link2} onEdit={() => { setSocialDraft({ ...(profile.social || {}) }); setEditingSocial(true); }} updatedAt={timestamps.Social}>
                <AnimatePresence mode="wait">
                    {editingSocial ? (
                        <motion.div key="edit" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
                            {[{ key: 'linkedin', icon: Linkedin, label: 'LinkedIn', color: 'text-blue-600 dark:text-blue-400' },
                            { key: 'github', icon: Github, label: 'GitHub', color: 'text-gray-800 dark:text-gray-200' },
                            { key: 'portfolio', icon: Globe, label: 'Portfolio', color: 'text-emerald-600 dark:text-emerald-400' }].map(s => (
                                <div key={s.key} className="flex items-center gap-4 group">
                                    <div className={`p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800 transition-colors group-focus-within:bg-indigo-50 dark:group-focus-within:bg-indigo-900/30 ${s.color}`}>
                                        <s.icon size={20} />
                                    </div>
                                    <input value={socialDraft[s.key] || ''} onChange={e => setSocialDraft(d => ({ ...d, [s.key]: e.target.value }))}
                                        className={`flex-1 ${inputCls}`} placeholder={`${s.label} Profile URL`} />
                                </div>
                            ))}
                            <div className="flex justify-end gap-3 pt-4">
                                <button onClick={() => { setSocialDraft({ ...profile.social }); setEditingSocial(false); }} className="px-5 py-2.5 text-sm font-black text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition-all">CANCEL</button>
                                <button onClick={saveSocial} disabled={!socialChanged || saving.Social} className={`px-6 py-2.5 text-sm font-black rounded-xl transition-all flex items-center gap-2 ${(!socialChanged || saving.Social) ? 'bg-gray-200 dark:bg-gray-800 text-gray-400 cursor-not-allowed' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg'}`}>{saving.Social ? 'SAVING...' : 'SAVE CHANGES'}</button>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div key="view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                            <div className="flex flex-wrap gap-4">
                                {[{ key: 'linkedin', icon: Linkedin, label: 'LinkedIn', hoverColor: 'hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-200 dark:hover:border-blue-800' },
                                { key: 'github', icon: Github, label: 'GitHub', hoverColor: 'hover:bg-gray-100 dark:hover:bg-gray-700/50 hover:text-gray-800 dark:hover:text-gray-200 hover:border-gray-300 dark:hover:border-gray-600' },
                                { key: 'portfolio', icon: Globe, label: 'Portfolio', hoverColor: 'hover:bg-emerald-50 dark:hover:bg-emerald-900/30 hover:text-emerald-600 dark:hover:text-emerald-400 hover:border-emerald-200 dark:hover:border-emerald-800' }].map(s => (
                                    (profile.social || {})[s.key] && (
                                        <a key={s.key} href={profile.social[s.key]} target="_blank" rel="noreferrer"
                                            className={`flex items-center gap-3 px-5 py-3 rounded-2xl border border-gray-200 dark:border-gray-700 text-sm font-black text-gray-600 dark:text-gray-300 transition-all shadow-sm active:scale-95 ${s.hoverColor}`}>
                                            <s.icon size={18} /> {s.label.toUpperCase()}
                                        </a>
                                    )
                                ))}
                                {!profile.social?.linkedin && !profile.social?.github && !profile.social?.portfolio && (
                                    <p className="text-sm text-gray-400 dark:text-gray-500 font-medium">Link your social profiles to improve visibility.</p>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </SectionCard>

        </div>
    );
};

// ─── FORM MODALS ─────────────────────────────────────────────

const EduFormModal = ({ show, onClose, onSave, initial, saving }) => {
    const [form, setForm] = useState(initial || { college: '', degree: '', branch: '', cgpa: '', startYear: '', endYear: '' });
    const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
    const valid = form.college && form.degree && form.branch;
    return (
        <FormModal show={show} onClose={onClose} title={`${initial ? 'Edit' : 'Add'} Education`}>
            <div className="space-y-4">
                <input value={form.college} onChange={e => set('college', e.target.value)} placeholder="College / University Name *" className={inputCls} autoFocus />
                <div className="grid grid-cols-2 gap-3">
                    <input value={form.degree} onChange={e => set('degree', e.target.value)} placeholder="Degree *" className={inputClsHalf} />
                    <input value={form.branch} onChange={e => set('branch', e.target.value)} placeholder="Branch *" className={inputClsHalf} />
                </div>
                <div className="grid grid-cols-3 gap-3">
                    <input value={form.cgpa} onChange={e => set('cgpa', e.target.value)} placeholder="CGPA" className={inputClsHalf} />
                    <input value={form.startYear} onChange={e => set('startYear', e.target.value)} placeholder="Start Year" className={inputClsHalf} />
                    <input value={form.endYear} onChange={e => set('endYear', e.target.value)} placeholder="End Year" className={inputClsHalf} />
                </div>
                {!valid && form.college !== undefined && <p className="text-xs text-red-400">* College, Degree, and Branch are required.</p>}
            </div>
            <div className="flex justify-end gap-2 mt-6">
                <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors">Cancel</button>
                <button onClick={() => onSave({ ...form, id: initial?.id })} disabled={!valid || saving} className={`px-4 py-2 text-sm font-medium rounded-xl transition-all flex items-center gap-2 ${(!valid || saving) ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm'}`}>{saving ? 'Saving...' : 'Save'}</button>
            </div>
        </FormModal>
    );
};

const ExpFormModal = ({ show, onClose, onSave, initial, saving }) => {
    const [form, setForm] = useState(initial || { company: '', role: '', duration: '', responsibilities: '' });
    const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
    const valid = form.company && form.role;
    return (
        <FormModal show={show} onClose={onClose} title={`${initial ? 'Edit' : 'Add'} Experience`}>
            <div className="space-y-4">
                <input value={form.company} onChange={e => set('company', e.target.value)} placeholder="Company Name *" className={inputCls} autoFocus />
                <input value={form.role} onChange={e => set('role', e.target.value)} placeholder="Role / Position *" className={inputCls} />
                <input value={form.duration} onChange={e => set('duration', e.target.value)} placeholder="Duration (e.g. Jun 2025 – Aug 2025)" className={inputCls} />
                <textarea value={form.responsibilities} onChange={e => set('responsibilities', e.target.value)} placeholder="Key Responsibilities"
                    className={`${inputCls} resize-none`} rows={3} />
                {!valid && <p className="text-xs text-red-400">* Company and Role are required.</p>}
            </div>
            <div className="flex justify-end gap-2 mt-6">
                <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors">Cancel</button>
                <button onClick={() => onSave({ ...form, id: initial?.id })} disabled={!valid || saving} className={`px-4 py-2 text-sm font-medium rounded-xl transition-all flex items-center gap-2 ${(!valid || saving) ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm'}`}>{saving ? 'Saving...' : 'Save'}</button>
            </div>
        </FormModal>
    );
};

const ProjectFormModal = ({ show, onClose, onSave, initial, saving }) => {
    const [form, setForm] = useState(initial ? { ...initial, techStack: initial.techStack.join(', ') } : { title: '', description: '', techStack: '', github: '', live: '' });
    const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
    const valid = form.title && form.description;
    return (
        <FormModal show={show} onClose={onClose} title={`${initial ? 'Edit' : 'Add'} Project`}>
            <div className="space-y-4">
                <input value={form.title} onChange={e => set('title', e.target.value)} placeholder="Project Title *" className={inputCls} autoFocus />
                <textarea value={form.description} onChange={e => set('description', e.target.value)} placeholder="Short Description *"
                    className={`${inputCls} resize-none`} rows={3} />
                <input value={form.techStack} onChange={e => set('techStack', e.target.value)} placeholder="Tech Stack (comma separated)" className={inputCls} />
                <div className="grid grid-cols-2 gap-3">
                    <input value={form.github} onChange={e => set('github', e.target.value)} placeholder="GitHub Link" className={inputClsHalf} />
                    <input value={form.live} onChange={e => set('live', e.target.value)} placeholder="Live Demo Link" className={inputClsHalf} />
                </div>
                {!valid && <p className="text-xs text-red-400">* Title and Description are required.</p>}
            </div>
            <div className="flex justify-end gap-2 mt-6">
                <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors">Cancel</button>
                <button onClick={() => onSave({ ...form, techStack: form.techStack.split(',').map(s => s.trim()).filter(Boolean), id: initial?.id })} disabled={!valid || saving} className={`px-4 py-2 text-sm font-medium rounded-xl transition-all flex items-center gap-2 ${(!valid || saving) ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm'}`}>{saving ? 'Saving...' : 'Save'}</button>
            </div>
        </FormModal>
    );
};

const AchFormModal = ({ show, onClose, onSave, initial, saving }) => {
    const [form, setForm] = useState(initial || { title: '', issuer: '', date: '', icon: '🏆' });
    const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
    const valid = form.title && form.issuer;
    const emojis = ['🏆', '🎖️', '☁️', '⚛️', '💻', '🎓', '📜', '🌟', '🚀', '🔬'];
    return (
        <FormModal show={show} onClose={onClose} title={`${initial ? 'Edit' : 'Add'} Achievement`}>
            <div className="space-y-4">
                <div className="flex gap-2 flex-wrap">
                    {emojis.map(e => (
                        <button key={e} onClick={() => set('icon', e)}
                            className={`w-10 h-10 rounded-lg text-xl flex items-center justify-center border-2 transition-all ${form.icon === e ? 'border-indigo-400 bg-indigo-50 scale-110' : 'border-gray-100 hover:border-gray-200'}`}>{e}</button>
                    ))}
                </div>
                <input value={form.title} onChange={e => set('title', e.target.value)} placeholder="Title *" className={inputCls} autoFocus />
                <div className="grid grid-cols-2 gap-3">
                    <input value={form.issuer} onChange={e => set('issuer', e.target.value)} placeholder="Issuer *" className={inputClsHalf} />
                    <input value={form.date} onChange={e => set('date', e.target.value)} placeholder="Date" className={inputClsHalf} />
                </div>
                {!valid && <p className="text-xs text-red-400">* Title and Issuer are required.</p>}
            </div>
            <div className="flex justify-end gap-2 mt-6">
                <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors">Cancel</button>
                <button onClick={() => onSave({ ...form, id: initial?.id })} disabled={!valid || saving} className={`px-4 py-2 text-sm font-medium rounded-xl transition-all flex items-center gap-2 ${(!valid || saving) ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm'}`}>{saving ? 'Saving...' : 'Save'}</button>
            </div>
        </FormModal>
    );
};

export default Profile;


// ─── UTILITIES ─────────────────────────────────────────────
import { CheckCircle, AlertTriangle } from "lucide-react";

export const Toast = ({ message, type = 'success', onClose }) => {
    useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, [onClose]);
    return (
        <motion.div initial={{ opacity: 0, y: 50, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} exit={{ opacity: 0, y: 50, x: '-50%' }}
            className="fixed bottom-10 left-1/2 z-[100] flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl border backdrop-blur-md transition-all active:scale-95"
            style={{ 
                background: type === 'success' ? 'rgba(6,78,59,0.9)' : 'rgba(120,47,11,0.9)', 
                borderColor: type === 'success' ? '#065f46' : '#92400e',
                color: '#fff'
            }}>
            {type === 'success' ? <CheckCircle size={20} className="text-emerald-400" /> : <AlertTriangle size={20} className="text-amber-400" />}
            <span className="text-sm font-black uppercase tracking-wider">{message}</span>
            <button onClick={onClose} className="ml-4 text-white/60 hover:text-white transition-colors"><X size={16} /></button>
        </motion.div>
    );
};


export const UpdatedTimestamp = ({ time }) => {
    if (!time) return null;
    const diff = Math.floor((Date.now() - time) / 1000);
    let label = 'JUST NOW';
    if (diff > 60) label = `${Math.floor(diff / 60)}M AGO`;
    if (diff > 3600) label = `${Math.floor(diff / 3600)}H AGO`;
    return <span className="text-[10px] text-gray-400 dark:text-gray-500 font-black tracking-widest">{label}</span>;
};


export const SectionCard = ({ title, icon: Icon, children, onAdd, addLabel, onEdit, updatedAt }) => (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-900 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden group/card transition-all duration-300">
        <div className="flex items-center justify-between px-8 py-6 border-b border-gray-50 dark:border-gray-800 transition-colors">
            <div className="flex items-center gap-4">
                <div className="p-2.5 rounded-2xl bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 shadow-sm transition-colors group-hover/card:bg-indigo-100 dark:group-hover/card:bg-indigo-900/50"><Icon size={24} /></div>
                <div className="flex flex-col gap-0.5">
                    <h2 className="text-xl font-black text-gray-800 dark:text-gray-100 tracking-tight transition-colors">{title}</h2>
                    <UpdatedTimestamp time={updatedAt} />
                </div>
            </div>
            <div className="flex items-center gap-3">
                {onEdit && (
                    <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={onEdit}
                        className="p-2.5 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-900/40 opacity-0 group-hover/card:opacity-100 transition-all">
                        <Edit3 size={18} />
                    </motion.button>
                )}
                {onAdd && (
                    <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={onAdd}
                        className="flex items-center gap-2 px-5 py-2.5 text-[11px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 rounded-xl hover:bg-indigo-100 dark:hover:bg-indigo-900/50 shadow-sm transition-all active:scale-95">
                        <Plus size={18} /> {addLabel || 'Add'}
                    </motion.button>
                )}
            </div>
        </div>
        <div className="p-8">{children}</div>
    </motion.div>
);


export const computeCompletion = (p) => {
    let total = 0, filled = 0;
    const checks = [
        [p.first_name || p.username, 10], [p.headline, 10], [p.location, 5], [p.about, 15],
        [p.education?.length > 0, 15], [p.skills?.length > 0, 15],
        [p.experience?.length > 0, 10], [p.projects?.length > 0, 10],
        [p.profile_image || p.profile_picture, 5], [p.achievements?.length > 0, 5],
    ];
    checks.forEach(([val, weight]) => { total += weight; if (val) filled += weight; });
    return Math.round((filled / total) * 100) || 0;
};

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

export const FormModal = ({ show, onClose, title, children }) => {
    if (!show) return null;
    return (
        <AnimatePresence>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] flex items-center justify-center p-4 transition-all" onClick={onClose}>
                <motion.div initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }}
                    className="bg-white dark:bg-gray-900 rounded-[2rem] shadow-2xl w-full max-w-xl p-8 relative overflow-hidden transition-all duration-300" onClick={e => e.stopPropagation()}>
                    <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 via-blue-500 to-cyan-400" />
                    <div className="flex items-center justify-between mb-8">
                        <h3 className="text-2xl font-black text-gray-800 dark:text-gray-100 tracking-tight uppercase tracking-widest">{title}</h3>
                        <button onClick={onClose} className="p-2.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-2xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-all active:scale-90"><X size={24} /></button>
                    </div>
                    {children}
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};


export const inputCls = "w-full px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-bold text-gray-700 dark:text-gray-200 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 dark:focus:border-indigo-500 outline-none transition-all placeholder-gray-400";
export const inputClsHalf = "px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-bold text-gray-700 dark:text-gray-200 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 dark:focus:border-indigo-500 outline-none transition-all placeholder-gray-400";

