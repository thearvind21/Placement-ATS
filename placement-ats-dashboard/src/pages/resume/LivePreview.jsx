import { motion } from 'framer-motion';
import { TEMPLATES } from './ResumeUtils';

const LivePreview = ({ resume, templateId, previewRef }) => {
    const template = TEMPLATES.find(t => t.id === templateId) || TEMPLATES[0];
    const accent = template.accent;
    const isSerif = template.font.includes('Georgia');
    const isCreative = templateId === 'creative';
    const isMinimal = templateId === 'minimal';
    const p = resume.personal;

    const isATS = templateId === 'ats_pro';
    const grays = {
        900: '#111827', 800: '#1f2937', 700: '#374151', 600: '#4b5563',
        500: '#6b7280', 400: '#9ca3af', 300: '#d1d5db', 200: '#e5e7eb',
        100: '#f3f4f6', 50: '#f9fafb'
    };

    const sectionTitle = (text) => {
        if (isATS) return (
            <div className="mb-2 mt-4 first:mt-0">
                <h3 style={{ color: accent, fontFamily: template.font }} className="text-[11px] font-bold uppercase tracking-[1px]">{text}</h3>
                <div className="h-[1px] mt-0.5" style={{ backgroundColor: '#000000' }} />
            </div>
        );
        if (isCreative) return (
            <div className="mb-2 mt-4 first:mt-0">
                <h3 style={{ color: accent, fontFamily: template.font }} className="text-[11px] font-bold uppercase tracking-[2px]">{text}</h3>
                <div className="h-[2px] mt-1 rounded-full" style={{ background: `linear-gradient(90deg, ${accent}, transparent)`, width: '60px' }} />
            </div>
        );
        if (isMinimal) return (
            <div className="mb-2 mt-4 first:mt-0 border-b pb-1" style={{ borderColor: grays[300] }}>
                <h3 className="text-[11px] font-bold uppercase tracking-[1.5px]" style={{ color: grays[700] }}>{text}</h3>
            </div>
        );
        return (
            <div className="mb-2 mt-4 first:mt-0">
                <h3 style={{ color: accent, fontFamily: template.font }} className="text-[11px] font-bold uppercase tracking-[1.5px]">{text}</h3>
                <div className="h-[1.5px] mt-0.5" style={{ backgroundColor: accent, opacity: 0.3 }} />
            </div>
        );
    };

    const ordered = (resume.sectionOrder || ['personal', 'education', 'skills', 'experience', 'projects', 'certifications'])
        .filter(s => s !== 'personal');

    const renderSection = (sectionId) => {
        switch (sectionId) {
            case 'education':
                if (resume.education.length === 0) return null;
                return (
                    <div key="education">
                        {sectionTitle('Education')}
                        {resume.education.map((edu, i) => (
                            <div key={i} className="mb-2">
                                <div className="flex justify-between items-baseline">
                                    <span className="text-[10px] font-bold" style={{ color: '#000000' }}>{edu.college || 'University Name'}</span>
                                    {isATS ? (
                                        <span className="text-[9px] font-bold" style={{ color: '#000000' }}>CGPA: {edu.cgpa}/10</span>
                                    ) : (
                                        <span className="text-[8px]" style={{ color: grays[500] }}>{edu.startYear} – {edu.endYear}</span>
                                    )}
                                </div>
                                <div className="flex justify-between items-baseline">
                                    <div className="text-[9px]" style={{ color: grays[800], fontStyle: isATS ? 'italic' : 'normal' }}>
                                        {edu.degree} {edu.branch ? `– ${edu.branch}` : ''}
                                    </div>
                                    {isATS && <span className="text-[9px]" style={{ color: grays[800], fontStyle: 'italic' }}>{edu.startYear} – {edu.endYear}</span>}
                                </div>
                            </div>
                        ))}
                    </div>
                );
            case 'skills':
                if (resume.skills.length === 0) return null;
                return (
                    <div key="skills">
                        {sectionTitle(isATS ? 'Technical Skills' : 'Skills')}
                        <div className={isATS ? "space-y-1" : "flex flex-wrap gap-1"}>
                            {isATS ? (
                                <div className="text-[9px] flex gap-1" style={{ color: grays[800] }}>
                                    <span className="font-bold">• Skills:</span>
                                    <span>{resume.skills.join(', ')}</span>
                                </div>
                            ) : (
                                resume.skills.map((s, i) => (
                                    <span key={i} className="px-1.5 py-0.5 rounded text-[8px] font-medium"
                                        style={{ backgroundColor: `${accent}12`, color: accent, border: `1px solid ${accent}25` }}>{s}</span>
                                ))
                            )}
                        </div>
                    </div>
                );
            case 'experience':
                if (resume.experience.length === 0) return null;
                const expHeader = isATS ? 'Internship' : 'Experience';
                return (
                    <div key="experience">
                        {sectionTitle(expHeader)}
                        {resume.experience.map((exp, i) => (
                            <div key={i} className="mb-2">
                                <div className="flex justify-between items-baseline">
                                    <span className="text-[10px] font-bold" style={{ color: '#000000' }}>{exp.company || 'Company'}</span>
                                    <span className="text-[9px] font-bold" style={{ color: '#000000' }}>{exp.duration}</span>
                                </div>
                                <div className="text-[9px] font-bold" style={{ color: grays[800], fontStyle: 'italic' }}>{exp.role || 'Role'}</div>
                                {exp.bullets && exp.bullets.length > 0 && (
                                    <ul className="mt-1 space-y-0.5">
                                        {exp.bullets.map((b, j) => b && (
                                            <li key={j} className="text-[9px] flex gap-1 items-start" style={{ color: '#000000' }}>
                                                <span className="mt-0.5">–</span>
                                                <span>{b}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        ))}
                    </div>
                );
            case 'projects':
                if (resume.projects.length === 0) return null;
                return (
                    <div key="projects">
                        {sectionTitle('Projects')}
                        {resume.projects.map((proj, i) => (
                            <div key={i} className="mb-2">
                                <div className="flex justify-between items-baseline">
                                    <span className="text-[10px] font-bold" style={{ color: '#000000' }}>{proj.title || 'Project'}</span>
                                    {proj.link && <a href={proj.link.startsWith('http') ? proj.link : `https://${proj.link}`} target="_blank" rel="noreferrer" className="text-[9px] font-bold" style={{ color: accent, textDecoration: 'none' }}>Link</a>}
                                </div>
                                {isATS ? (
                                    <div className="text-[8.5px] italic font-medium" style={{ color: grays[700] }}>
                                        {proj.description.split('\n')[0]}
                                    </div>
                                ) : (
                                    <div className="text-[8.5px]" style={{ color: grays[600] }}>{proj.description}</div>
                                )}
                                {isATS && proj.techStack && <div className="text-[8.5px]" style={{ color: '#000000' }}>• {proj.techStack}</div>}
                                {!isATS && proj.techStack && <div className="text-[8px] font-medium mt-0.5" style={{ color: accent }}>Tech: {proj.techStack}</div>}
                            </div>
                        ))}
                    </div>
                );
            case 'certifications':
                if (resume.certifications.length === 0) return null;
                return (
                    <div key="certifications">
                        {sectionTitle(isATS ? 'Achievements' : 'Certifications')}
                        {isATS ? (
                           <ul className="space-y-1 mt-1">
                               {resume.certifications.map((c, i) => (
                                   <li key={i} className="text-[9px] flex gap-2 items-start" style={{ color: '#000000' }}>
                                       <span>•</span>
                                       <span><span className="font-bold">{c.title}</span> {c.issuer ? `– ${c.issuer}` : ''} {c.date ? `(${c.date})` : ''}</span>
                                   </li>
                               ))}
                           </ul>
                        ) : (
                                resume.certifications.map((c, i) => (
                                    <div key={i} className="flex justify-between items-baseline mb-0.5">
                                        <span className="text-[9px] font-medium" style={{ color: grays[700] }}>{c.title}</span>
                                        <span className="text-[8px]" style={{ color: grays[500] }}>{c.issuer} • {c.date}</span>
                                    </div>
                                ))
                        )}
                    </div>
                );
            default: return null;
        }
    };

    return (
        <motion.div ref={previewRef} layout className="bg-white shadow-xl rounded-lg overflow-hidden border"
            style={{ 
                width: '100%', 
                aspectRatio: '210/297', 
                fontFamily: template.font, 
                fontSize: '10px',
                borderColor: grays[200],
                backgroundColor: '#ffffff'
            }}>
            <div className="p-5 h-full overflow-y-auto" style={{ lineHeight: 1.5 }}>
                {/* Header */}
                {isATS ? (
                    <div className="text-center pb-2 mb-2 border-b-0">
                        <h1 className="text-[18px] font-bold" style={{ color: '#000000', fontFamily: template.font }}>{p.name || 'Your Name'}</h1>
                        <div className="flex items-center justify-center gap-2 mt-1 text-[9px] flex-wrap" style={{ color: '#000000' }}>
                            {p.phone && <span>{p.phone}</span>}
                            {p.email && <span style={{ color: accent }}>{p.email}</span>}
                            {p.linkedin && <span style={{ color: accent }}>LinkedIn</span>}
                            {p.github && <span style={{ color: accent }}>GitHub</span>}
                            {p.location && <span>{p.location}</span>}
                        </div>
                    </div>
                ) : isCreative ? (
                    <div className="text-center pb-3 mb-1" style={{ borderBottom: `2px solid ${accent}` }}>
                        <h1 className="text-[16px] font-bold tracking-wide" style={{ color: grays[900] }}>{p.name || 'Your Name'}</h1>
                        <div className="flex items-center justify-center gap-2 mt-1 text-[8px] flex-wrap" style={{ color: grays[500] }}>
                            {p.email && <span>{p.email}</span>}
                            {p.phone && <><span>•</span><span>{p.phone}</span></>}
                            {p.location && <><span>•</span><span>{p.location}</span></>}
                        </div>
                        <div className="flex items-center justify-center gap-2 mt-0.5 text-[8px] flex-wrap" style={{ color: accent }}>
                            {p.linkedin && <span>{p.linkedin}</span>}
                            {p.github && <><span>|</span><span>{p.github}</span></>}
                            {p.portfolio && <><span>|</span><span>{p.portfolio}</span></>}
                        </div>
                    </div>
                ) : (
                    <div className="pb-3 mb-1" style={{ 
                        borderBottom: isMinimal ? `2px solid ${grays[800]}` : `2px solid ${accent}`
                    }}>
                        <h1 className="text-[16px] font-bold"
                            style={{ 
                                color: grays[900],
                                fontFamily: template.font, 
                                letterSpacing: isSerif ? '0.5px' : 'normal' 
                            }}>{p.name || 'Your Name'}</h1>
                        <div className="flex items-center gap-2 mt-0.5 text-[8px] flex-wrap" style={{ color: grays[500] }}>
                            {p.email && <span>{p.email}</span>}
                            {p.phone && <><span>|</span><span>{p.phone}</span></>}
                            {p.location && <><span>|</span><span>{p.location}</span></>}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5 text-[8px] flex-wrap" style={{ color: accent }}>
                            {p.linkedin && <span>{p.linkedin}</span>}
                            {p.github && <><span>|</span><span>{p.github}</span></>}
                        </div>
                    </div>
                )}

                {/* Summary */}
                {p.summary && (
                    <div>
                        {sectionTitle('Summary')}
                        <p className="text-[8.5px] leading-relaxed" style={{ color: grays[600] }}>{p.summary}</p>
                    </div>
                )}

                {/* Ordered sections */}
                {ordered.map(sId => renderSection(sId))}
            </div>

            {/* Page break indicator */}
            <div className="absolute bottom-0 left-0 right-0 h-6 pointer-events-none flex items-end justify-center pb-1"
                style={{ background: `linear-gradient(to top, ${grays[100]}80, transparent)` }}>
                <span className="text-[7px] font-medium" style={{ color: grays[400] }}>Page 1</span>
            </div>
        </motion.div>
    );
};

export default LivePreview;
