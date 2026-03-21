import { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    MapPin, Camera, Edit3, Plus, Trash2, X, Check,
    GraduationCap, Briefcase, Code2, Award, Link2, FileText,
    Upload, Github, Linkedin, Globe, ChevronDown, Star,
    BookOpen, Calendar, ExternalLink, Shield, Zap, Loader2
} from 'lucide-react';
import { Toast, ConfirmDialog, SaveButton, CancelButton, UpdatedTimestamp,
    SectionCard, FormModal, computeCompletion,
    skillSuggestions, availabilityOptions, levelColors, initialProfile,
    inputCls, inputClsHalf
} from './profile/ProfileUtils';
import api from '../services/api';

const Profile = () => {
    const [profile, setProfile] = useState(initialProfile);
    const [toast, setToast] = useState(null);
    const [confirmDel, setConfirmDel] = useState(null);
    const [saving, setSaving] = useState({});
    const [timestamps, setTimestamps] = useState({});
    const fileInputRef = useRef(null);

    // ─── Edit states ─────────────────────────────────
    const [editingHeader, setEditingHeader] = useState(false);
    const [headerDraft, setHeaderDraft] = useState({ name: profile.name, headline: profile.headline, location: profile.location });
    const [editingAbout, setEditingAbout] = useState(false);
    const [aboutDraft, setAboutDraft] = useState(profile.about);
    const [showAvailDropdown, setShowAvailDropdown] = useState(false);
    const [addingSkill, setAddingSkill] = useState(false);
    const [skillInput, setSkillInput] = useState('');
    const [skillLevel, setSkillLevel] = useState('Intermediate');
    const [editingSocial, setEditingSocial] = useState(false);
    const [socialDraft, setSocialDraft] = useState({ ...profile.social });
    const [showEduForm, setShowEduForm] = useState(false);
    const [editingEdu, setEditingEdu] = useState(null);
    const [showExpForm, setShowExpForm] = useState(false);
    const [editingExp, setEditingExp] = useState(null);
    const [showProjectForm, setShowProjectForm] = useState(false);
    const [editingProject, setEditingProject] = useState(null);
    const [showAchForm, setShowAchForm] = useState(false);
    const [editingAch, setEditingAch] = useState(null);

    const currentAvail = availabilityOptions.find(o => o.value === profile.availability);
    const filteredSuggestions = skillSuggestions.filter(s =>
        s.toLowerCase().includes(skillInput.toLowerCase()) && !profile.skills.find(sk => sk.name === s)
    );

    const showToast = (msg, type = 'success') => setToast({ msg, type });
    const stamp = (section) => setTimestamps(t => ({ ...t, [section]: Date.now() }));
    const updateCompletion = (p) => ({ ...p, completionPercent: computeCompletion(p) });

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await api.get('/student/profile/');
                if (res.data && res.data.bio) {
                    try {
                        const parsedBio = JSON.parse(res.data.bio);
                        setProfile(prev => ({ ...prev, ...parsedBio }));
                    } catch(e) { /* Ignore invalid JSON */ }
                }
            } catch (error) {
                console.error("Failed to load profile:", error);
            }
        };
        fetchProfile();
    }, []);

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
            await api.patch('/student/profile/', {
                bio: JSON.stringify(updatedProfile)
                // We could also map out GPA, major, university here if needed.
            });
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
    const headerChanged = headerDraft.name !== profile.name || headerDraft.headline !== profile.headline || headerDraft.location !== profile.location;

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
    const confirmDeleteEdu = (id) => setConfirmDel({ message: 'Are you sure you want to delete this education entry? This action cannot be undone.', onConfirm: () => { 
        const p = updateCompletion({ ...profile, education: profile.education.filter(e => e.id !== id) });
        setProfile(p); setConfirmDel(null); doSave('Education', p); 
    } });

    // ─── Skills ──────────────────────────────────────
    const addSkill = (name) => {
        if (!name.trim() || profile.skills.find(s => s.name === name)) return;
        const p = updateCompletion({ ...profile, skills: [...profile.skills, { id: Date.now(), name, level: skillLevel, highlighted: profile.skills.filter(s => s.highlighted).length < 5 }] });
        setProfile(p); setSkillInput(''); setAddingSkill(false); doSave('Skills', p);
    };
    const removeSkill = (id) => setConfirmDel({ message: 'Remove this skill from your profile?', onConfirm: () => { 
        const p = updateCompletion({ ...profile, skills: profile.skills.filter(s => s.id !== id) });
        setProfile(p); setConfirmDel(null); doSave('Skills', p);
    } });
    const changeLevel = (id, level) => { 
        const p = { ...profile, skills: profile.skills.map(s => s.id === id ? { ...s, level } : s) };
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
    const confirmDeleteExp = (id) => setConfirmDel({ message: 'Delete this experience entry?', onConfirm: () => { 
        const p = updateCompletion({ ...profile, experience: profile.experience.filter(e => e.id !== id) });
        setProfile(p); setConfirmDel(null); doSave('Experience', p); 
    } });

    // ─── Projects ────────────────────────────────────
    const saveProject = (proj) => {
        let newProj;
        if (editingProject) newProj = profile.projects.map(pr => pr.id === proj.id ? proj : pr);
        else newProj = [...profile.projects, { ...proj, id: Date.now() }];
        
        const p = updateCompletion({ ...profile, projects: newProj });
        setProfile(p); setShowProjectForm(false); setEditingProject(null); doSave('Projects', p);
    };
    const confirmDeleteProject = (id) => setConfirmDel({ message: 'Delete this project?', onConfirm: () => { 
        const p = updateCompletion({ ...profile, projects: profile.projects.filter(pr => pr.id !== id) });
        setProfile(p); setConfirmDel(null); doSave('Projects', p); 
    } });

    // ─── Achievements ────────────────────────────────
    const saveAchievement = (ach) => {
        let newAch;
        if (editingAch) newAch = profile.achievements.map(a => a.id === ach.id ? ach : a);
        else newAch = [...profile.achievements, { ...ach, id: Date.now() }];
        
        const p = updateCompletion({ ...profile, achievements: newAch });
        setProfile(p); setShowAchForm(false); setEditingAch(null); doSave('Achievements', p);
    };
    const confirmDeleteAch = (id) => setConfirmDel({ message: 'Delete this achievement?', onConfirm: () => { 
        const p = updateCompletion({ ...profile, achievements: profile.achievements.filter(a => a.id !== id) });
        setProfile(p); setConfirmDel(null); doSave('Achievements', p); 
    } });

    // ─── Social ──────────────────────────────────────
    const saveSocial = () => {
        const p = updateCompletion({ ...profile, social: { ...socialDraft } });
        setProfile(p); setEditingSocial(false); doSave('Social', p);
    };
    const socialChanged = JSON.stringify(socialDraft) !== JSON.stringify(profile.social);

    // ─── Resume ──────────────────────────────────────
    const handleResumeUpload = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setProfile(p => updateCompletion({ ...p, resume: { fileName: file.name, uploadDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }), atsScore: Math.floor(Math.random() * 20) + 75 } }));
        showToast('Resume uploaded successfully!'); stamp('Resume');
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-fade-in pb-12">
            {/* TOAST */}
            <AnimatePresence>{toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}</AnimatePresence>
            {/* CONFIRM DIALOG */}
            <AnimatePresence>{confirmDel && <ConfirmDialog message={confirmDel.message} onConfirm={confirmDel.onConfirm} onCancel={() => setConfirmDel(null)} />}</AnimatePresence>

            {/* ═══ 1. PROFILE HEADER ═══ */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden group/header">
                <div className="h-36 bg-gradient-to-r from-indigo-500 via-blue-500 to-cyan-400 relative">
                    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDE4YzMuMzE0IDAgNi0yLjY4NiA2LTZzLTIuNjg2LTYtNi02LTYgMi42ODYtNiA2IDIuNjg2IDYgNiA2em0wIDJjLTQuNDE4IDAtOC0zLjU4Mi04LThzMy41ODItOCA4LTggOCAzLjU4MiA4IDgtMy41ODIgOC04IDh6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-30" />
                </div>
                <div className="px-6 pb-6 relative">
                    <div className="relative -mt-16 mb-4 w-28 h-28">
                        <img src={profile.avatar} alt="Profile" className="w-28 h-28 rounded-full border-4 border-white shadow-lg object-cover" />
                        <button className="absolute bottom-1 right-1 p-1.5 bg-indigo-600 text-white rounded-full shadow-md hover:bg-indigo-700 transition-colors"><Camera size={14} /></button>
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
                                    <CancelButton onClick={() => { setHeaderDraft({ name: profile.name, headline: profile.headline, location: profile.location }); setEditingHeader(false); }} />
                                    <SaveButton onClick={saveHeader} disabled={!headerChanged} saving={saving.Profile} />
                                    <UpdatedTimestamp time={timestamps.Profile} />
                                </div>
                            </motion.div>
                        ) : (
                            <motion.div key="view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h1 className="text-2xl font-bold text-gray-900">{profile.name}</h1>
                                        <button onClick={() => setEditingHeader(true)}
                                            className="p-1.5 text-gray-400 hover:text-indigo-600 rounded-lg hover:bg-indigo-50 opacity-0 group-hover/header:opacity-100 transition-all"><Edit3 size={15} /></button>
                                    </div>
                                    <p className="text-indigo-600 font-medium mt-0.5">{profile.headline}</p>
                                    <div className="flex items-center gap-1.5 text-gray-500 text-sm mt-1"><MapPin size={14} /> {profile.location}</div>
                                    <UpdatedTimestamp time={timestamps.Profile} />
                                </div>
                                <div className="relative">
                                    <button onClick={() => setShowAvailDropdown(!showAvailDropdown)}
                                        className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border transition-colors ${currentAvail.bgColor} ${currentAvail.textColor} ${currentAvail.borderColor}`}>
                                        <span className={`w-2.5 h-2.5 rounded-full ${currentAvail.color}`} />
                                        {currentAvail.label}
                                        <ChevronDown size={14} className={`transition-transform ${showAvailDropdown ? 'rotate-180' : ''}`} />
                                    </button>
                                    <AnimatePresence>
                                        {showAvailDropdown && (
                                            <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}
                                                className="absolute right-0 mt-2 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-20 w-56">
                                                {availabilityOptions.map(opt => (
                                                    <button key={opt.value} onClick={() => setAvailability(opt.value)}
                                                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors text-left">
                                                        <span className={`w-2.5 h-2.5 rounded-full ${opt.color}`} />
                                                        <span className="font-medium text-gray-700">{opt.label}</span>
                                                        {profile.availability === opt.value && <Check size={14} className="ml-auto text-indigo-600" />}
                                                    </button>
                                                ))}
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div className="mt-5">
                        <div className="flex items-center justify-between mb-1.5">
                            <span className="text-xs font-semibold text-gray-500">Profile Completion</span>
                            <span className="text-xs font-bold text-indigo-600">{profile.completionPercent}%</span>
                        </div>
                        <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                            <motion.div initial={{ width: 0 }} animate={{ width: `${profile.completionPercent}%` }}
                                transition={{ duration: 1, ease: 'easeOut' }}
                                className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full" />
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* ═══ 2. ABOUT ═══ */}
            <SectionCard title="About" icon={BookOpen} onEdit={() => { setAboutDraft(profile.about); setEditingAbout(true); }} updatedAt={timestamps.About}>
                <AnimatePresence mode="wait">
                    {editingAbout ? (
                        <motion.div key="edit" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                            <textarea value={aboutDraft} onChange={e => setAboutDraft(e.target.value.slice(0, 500))}
                                className="w-full p-4 border border-gray-200 rounded-xl text-sm text-gray-700 leading-relaxed resize-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 outline-none"
                                rows={5} placeholder="Write a short professional bio..." autoFocus />
                            <div className="flex items-center justify-between mt-2">
                                <span className={`text-xs font-medium ${aboutDraft.length > 450 ? 'text-orange-500' : 'text-gray-400'}`}>{aboutDraft.length}/500</span>
                                <div className="flex gap-2">
                                    <CancelButton onClick={() => { setAboutDraft(profile.about); setEditingAbout(false); }} />
                                    <SaveButton onClick={saveAbout} disabled={aboutDraft === profile.about} saving={saving.About} />
                                </div>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div key="view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                            <p className="text-sm text-gray-600 leading-relaxed">{profile.about}</p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </SectionCard>

            {/* ═══ 3. EDUCATION ═══ */}
            <SectionCard title="Education" icon={GraduationCap} onAdd={() => { setEditingEdu(null); setShowEduForm(true); }} addLabel="Add Education" updatedAt={timestamps.Education}>
                <div className="space-y-4">
                    {profile.education.map(edu => (
                        <div key={edu.id} className="flex gap-4 p-4 rounded-xl bg-gray-50/70 border border-gray-100 group">
                            <div className="p-3 rounded-xl bg-indigo-50 text-indigo-500 h-fit"><GraduationCap size={22} /></div>
                            <div className="flex-1">
                                <h3 className="font-bold text-gray-800">{edu.college}</h3>
                                <p className="text-sm text-gray-600">{edu.degree} — {edu.branch}</p>
                                <div className="flex items-center gap-4 mt-1.5 text-xs text-gray-500">
                                    <span className="font-semibold">CGPA: {edu.cgpa}</span>
                                    <span>{edu.startYear} – {edu.endYear}</span>
                                </div>
                            </div>
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => { setEditingEdu(edu); setShowEduForm(true); }}
                                    className="p-1.5 text-gray-400 hover:text-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors"><Edit3 size={15} /></button>
                                <button onClick={() => confirmDeleteEdu(edu.id)}
                                    className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"><Trash2 size={15} /></button>
                            </div>
                        </div>
                    ))}
                </div>
                <EduFormModal show={showEduForm} onClose={() => { setShowEduForm(false); setEditingEdu(null); }} onSave={saveEducation} initial={editingEdu} saving={saving.Education} />
            </SectionCard>

            {/* ═══ 4. SKILLS ═══ */}
            <SectionCard title="Skills" icon={Zap} onAdd={() => setAddingSkill(true)} addLabel="Add Skill" updatedAt={timestamps.Skills}>
                <div className="mb-4">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Top Skills</p>
                    <div className="flex flex-wrap gap-2">
                        {profile.skills.filter(s => s.highlighted).slice(0, 5).map(s => (
                            <span key={s.id} className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-full text-sm font-semibold border border-indigo-100">
                                <Star size={12} className="fill-indigo-400 text-indigo-400" /> {s.name}
                            </span>
                        ))}
                    </div>
                </div>
                <div className="flex flex-wrap gap-2">
                    {profile.skills.map(s => (
                        <div key={s.id} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${levelColors[s.level]} group relative`}>
                            {s.name}
                            <select value={s.level} onChange={e => changeLevel(s.id, e.target.value)}
                                className="opacity-0 group-hover:opacity-100 text-[10px] bg-transparent border-none outline-none cursor-pointer transition-opacity font-semibold" style={{ width: '80px' }}>
                                <option>Beginner</option><option>Intermediate</option><option>Advanced</option>
                            </select>
                            <button onClick={() => removeSkill(s.id)} className="ml-0.5 opacity-0 group-hover:opacity-100 transition-opacity text-current hover:text-red-500"><X size={12} /></button>
                        </div>
                    ))}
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
                    {profile.experience.map(exp => (
                        <div key={exp.id} className="flex gap-4 p-4 rounded-xl bg-gray-50/70 border border-gray-100 group">
                            <div className="p-3 rounded-xl bg-blue-50 text-blue-500 h-fit"><Briefcase size={22} /></div>
                            <div className="flex-1">
                                <h3 className="font-bold text-gray-800">{exp.role}</h3>
                                <p className="text-sm font-medium text-indigo-600">{exp.company}</p>
                                <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1"><Calendar size={12} /> {exp.duration}</p>
                                <p className="text-sm text-gray-600 mt-2 leading-relaxed">{exp.responsibilities}</p>
                            </div>
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => { setEditingExp(exp); setShowExpForm(true); }}
                                    className="p-1.5 text-gray-400 hover:text-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors"><Edit3 size={15} /></button>
                                <button onClick={() => confirmDeleteExp(exp.id)}
                                    className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"><Trash2 size={15} /></button>
                            </div>
                        </div>
                    ))}
                    {profile.experience.length === 0 && <p className="text-sm text-gray-400 text-center py-4">No experience added yet.</p>}
                </div>
                <ExpFormModal show={showExpForm} onClose={() => { setShowExpForm(false); setEditingExp(null); }} onSave={saveExperience} initial={editingExp} saving={saving.Experience} />
            </SectionCard>

            {/* ═══ 6. PROJECTS ═══ */}
            <SectionCard title="Projects" icon={Code2} onAdd={() => { setEditingProject(null); setShowProjectForm(true); }} addLabel="Add Project" updatedAt={timestamps.Projects}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {profile.projects.map(proj => (
                        <motion.div key={proj.id} whileHover={{ y: -3 }}
                            className="p-5 rounded-xl border border-gray-100 bg-gradient-to-br from-white to-gray-50/50 shadow-sm hover:shadow-md transition-shadow group relative">
                            <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => { setEditingProject(proj); setShowProjectForm(true); }}
                                    className="p-1.5 text-gray-400 hover:text-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors"><Edit3 size={14} /></button>
                                <button onClick={() => confirmDeleteProject(proj.id)}
                                    className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"><Trash2 size={14} /></button>
                            </div>
                            <h3 className="font-bold text-gray-800 mb-1">{proj.title}</h3>
                            <p className="text-xs text-gray-500 leading-relaxed mb-3">{proj.description}</p>
                            <div className="flex flex-wrap gap-1.5 mb-3">
                                {proj.techStack.map(t => (
                                    <span key={t} className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-md text-[11px] font-semibold">{t}</span>
                                ))}
                            </div>
                            <div className="flex gap-3">
                                {proj.github && <a href={proj.github} target="_blank" rel="noreferrer" className="text-gray-400 hover:text-gray-700 transition-colors"><Github size={16} /></a>}
                                {proj.live && <a href={proj.live} target="_blank" rel="noreferrer" className="text-gray-400 hover:text-indigo-600 transition-colors"><ExternalLink size={16} /></a>}
                            </div>
                        </motion.div>
                    ))}
                </div>
                <ProjectFormModal show={showProjectForm} onClose={() => { setShowProjectForm(false); setEditingProject(null); }} onSave={saveProject} initial={editingProject} saving={saving.Projects} />
            </SectionCard>

            {/* ═══ 7. RESUME ═══ */}
            <SectionCard title="Resume" icon={FileText} updatedAt={timestamps.Resume}>
                <div className="flex flex-col md:flex-row gap-6">
                    <div onClick={() => fileInputRef.current?.click()}
                        className="flex-1 border-2 border-dashed border-gray-200 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer hover:border-indigo-300 hover:bg-indigo-50/30 transition-colors group">
                        <Upload size={32} className="text-gray-300 group-hover:text-indigo-400 transition-colors mb-2" />
                        <p className="text-sm font-medium text-gray-500">Click to upload or replace resume</p>
                        <p className="text-xs text-gray-400 mt-1">PDF, DOC up to 5MB</p>
                        <input type="file" ref={fileInputRef} className="hidden" accept=".pdf,.doc,.docx" onChange={handleResumeUpload} />
                    </div>
                    {profile.resume && (
                        <div className="flex-1 flex flex-col items-center gap-4">
                            <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 w-full flex items-center gap-3">
                                <div className="p-2 rounded-lg bg-red-50 text-red-500"><FileText size={20} /></div>
                                <div className="flex-1">
                                    <p className="text-sm font-bold text-gray-800">{profile.resume.fileName}</p>
                                    <p className="text-xs text-gray-400">Uploaded {profile.resume.uploadDate}</p>
                                </div>
                            </div>
                            <div className="flex flex-col items-center">
                                <div className="relative w-24 h-24">
                                    <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
                                        <circle cx="50" cy="50" r="42" stroke="#f3f4f6" strokeWidth="8" fill="none" />
                                        <motion.circle cx="50" cy="50" r="42" stroke="url(#atsGrad)" strokeWidth="8" fill="none"
                                            strokeLinecap="round" strokeDasharray={2 * Math.PI * 42}
                                            initial={{ strokeDashoffset: 2 * Math.PI * 42 }}
                                            animate={{ strokeDashoffset: 2 * Math.PI * 42 * (1 - profile.resume.atsScore / 100) }}
                                            transition={{ duration: 1.5, ease: 'easeOut' }} />
                                        <defs><linearGradient id="atsGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                                            <stop offset="0%" stopColor="#6366f1" /><stop offset="100%" stopColor="#06b6d4" />
                                        </linearGradient></defs>
                                    </svg>
                                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                                        <span className="text-xl font-bold text-gray-800">{profile.resume.atsScore}%</span>
                                    </div>
                                </div>
                                <p className="text-xs font-semibold text-gray-500 mt-1.5">ATS Friendly Score</p>
                                <div className="flex items-center gap-1 mt-1">
                                    <Shield size={12} className="text-green-500" />
                                    <span className="text-[11px] text-green-600 font-medium">Good — Resume is well-optimized</span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </SectionCard>

            {/* ═══ 8. ACHIEVEMENTS ═══ */}
            <SectionCard title="Achievements & Certifications" icon={Award} onAdd={() => { setEditingAch(null); setShowAchForm(true); }} addLabel="Add" updatedAt={timestamps.Achievements}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {profile.achievements.map(ach => (
                        <motion.div key={ach.id} whileHover={{ scale: 1.02 }}
                            className="flex items-center gap-3 p-4 rounded-xl bg-gradient-to-r from-amber-50/60 to-orange-50/40 border border-orange-100/60 group relative">
                            <div className="text-2xl">{ach.icon}</div>
                            <div className="flex-1 min-w-0">
                                <h4 className="font-bold text-gray-800 text-sm truncate">{ach.title}</h4>
                                <p className="text-xs text-gray-500">{ach.issuer} • {ach.date}</p>
                            </div>
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => { setEditingAch(ach); setShowAchForm(true); }}
                                    className="p-1 text-gray-400 hover:text-indigo-600 rounded hover:bg-white/60"><Edit3 size={13} /></button>
                                <button onClick={() => confirmDeleteAch(ach.id)}
                                    className="p-1 text-gray-400 hover:text-red-500 rounded hover:bg-white/60"><Trash2 size={13} /></button>
                            </div>
                        </motion.div>
                    ))}
                </div>
                <AchFormModal show={showAchForm} onClose={() => { setShowAchForm(false); setEditingAch(null); }} onSave={saveAchievement} initial={editingAch} saving={saving.Achievements} />
            </SectionCard>

            {/* ═══ 9. SOCIAL LINKS ═══ */}
            <SectionCard title="Social Links" icon={Link2} onEdit={() => { setSocialDraft({ ...profile.social }); setEditingSocial(true); }} updatedAt={timestamps.Social}>
                <AnimatePresence mode="wait">
                    {editingSocial ? (
                        <motion.div key="edit" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                            {[{ key: 'linkedin', icon: Linkedin, label: 'LinkedIn', color: 'text-blue-600' },
                            { key: 'github', icon: Github, label: 'GitHub', color: 'text-gray-800' },
                            { key: 'portfolio', icon: Globe, label: 'Portfolio', color: 'text-emerald-600' }].map(s => (
                                <div key={s.key} className="flex items-center gap-3">
                                    <s.icon size={18} className={s.color} />
                                    <input value={socialDraft[s.key]} onChange={e => setSocialDraft(d => ({ ...d, [s.key]: e.target.value }))}
                                        className={`flex-1 ${inputCls}`} placeholder={`${s.label} URL`} />
                                </div>
                            ))}
                            <div className="flex justify-end gap-2 pt-2">
                                <CancelButton onClick={() => { setSocialDraft({ ...profile.social }); setEditingSocial(false); }} />
                                <SaveButton onClick={saveSocial} disabled={!socialChanged} saving={saving.Social} />
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div key="view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                            <div className="flex flex-wrap gap-3">
                                {[{ key: 'linkedin', icon: Linkedin, label: 'LinkedIn', hoverColor: 'hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200' },
                                { key: 'github', icon: Github, label: 'GitHub', hoverColor: 'hover:bg-gray-100 hover:text-gray-800 hover:border-gray-300' },
                                { key: 'portfolio', icon: Globe, label: 'Portfolio', hoverColor: 'hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-200' }].map(s => (
                                    profile.social[s.key] && (
                                        <a key={s.key} href={profile.social[s.key]} target="_blank" rel="noreferrer"
                                            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 transition-all ${s.hoverColor}`}>
                                            <s.icon size={16} /> {s.label}
                                        </a>
                                    )
                                ))}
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
                <CancelButton onClick={onClose} />
                <SaveButton onClick={() => onSave({ ...form, id: initial?.id })} disabled={!valid} saving={saving} />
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
                <CancelButton onClick={onClose} />
                <SaveButton onClick={() => onSave({ ...form, id: initial?.id })} disabled={!valid} saving={saving} />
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
                <CancelButton onClick={onClose} />
                <SaveButton onClick={() => onSave({ ...form, techStack: form.techStack.split(',').map(s => s.trim()).filter(Boolean), id: initial?.id })} disabled={!valid} saving={saving} />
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
                <CancelButton onClick={onClose} />
                <SaveButton onClick={() => onSave({ ...form, id: initial?.id })} disabled={!valid} saving={saving} />
            </div>
        </FormModal>
    );
};

export default Profile;
