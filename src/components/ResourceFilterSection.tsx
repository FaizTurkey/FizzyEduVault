import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    ChevronDown,
    Download,
    FileText,
    RotateCcw,
    SlidersHorizontal,
} from 'lucide-react'
import { papers, type ResourceType } from '../data/papers'
import { SectionHeading } from './SearchSection'

interface DropdownProps {
    label: string
    value: string
    options: string[]
    onChange: (val: string) => void
}

function SmoothDropdown({ label, value, options, onChange }: DropdownProps) {
    const [open, setOpen] = useState(false)
    const ref = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const handleOutside = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                setOpen(false)
            }
        }
        document.addEventListener('mousedown', handleOutside)
        return () => document.removeEventListener('mousedown', handleOutside)
    }, [])

    const isSelected = value !== 'All'

    return (
        <div ref={ref} className={`relative ${open ? 'z-50' : 'z-10'}`}>
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-3 text-xs sm:text-sm font-medium transition-all ${isSelected
                    ? 'bg-gradient-to-r from-primary-500/20 to-secondary-500/20 border border-primary-400/50 text-white shadow-sm shadow-primary-500/15'
                    : 'glass-card text-slate-300 hover:border-primary-400/30 hover:text-white'
                    }`}
            >
                <span className="truncate">{isSelected ? value : label}</span>
                <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${open ? 'rotate-180 text-primary-400' : ''
                        }`}
                />
            </button>

            <AnimatePresence>
                {open && (
                    <motion.ul
                        initial={{ opacity: 0, y: -6, scale: 0.97 }}
                        animate={{ opacity: 1, y: 4, scale: 1 }}
                        exit={{ opacity: 0, y: -6, scale: 0.97 }}
                        transition={{ duration: 0.16, ease: 'easeOut' }}
                        className="absolute left-0 right-0 z-40 mt-1 max-h-56 overflow-y-auto rounded-xl border border-white/15 bg-[#0b1328]/95 p-1.5 shadow-2xl shadow-black/70 backdrop-blur-xl"
                    >
                        {['All', ...options].map((opt) => {
                            const active = value === opt
                            return (
                                <li key={opt}>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            onChange(opt)
                                            setOpen(false)
                                        }}
                                        className={`flex w-full items-center rounded-lg px-3 py-2 text-left text-xs sm:text-sm transition-colors ${active
                                            ? 'bg-gradient-to-r from-primary-500 to-secondary-500 font-semibold text-white'
                                            : 'text-slate-300 hover:bg-white/10 hover:text-white'
                                            }`}
                                    >
                                        <span className="truncate">
                                            {opt === 'All' ? `All ${label}s` : opt}
                                        </span>
                                    </button>
                                </li>
                            )
                        })}
                    </motion.ul>
                )}
            </AnimatePresence>
        </div>
    )
}

const TYPE_BADGES: Record<ResourceType, { label: string; style: string }> = {
    paper: {
        label: 'Paper',
        style: 'bg-blue-500/15 text-cyan-300 border-cyan-400/30',
    },
    assignment: {
        label: 'Assignment',
        style: 'bg-purple-500/15 text-purple-300 border-purple-400/30',
    },
    practical: {
        label: 'Practical',
        style: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
    },
}

export default function ResourceFilterSection() {
    const [course, setCourse] = useState('All')
    const [branch, setBranch] = useState('All')
    const [semester, setSemester] = useState('All')
    const [year, setYear] = useState('All')
    const [resourceType, setResourceType] = useState('All')

    const courseOptions = useMemo(() => {
        const set = new Set(['B.Tech', 'BCA', 'MBA', 'MCA'])
        papers.forEach((p) => p.course && set.add(p.course))
        return Array.from(set)
    }, [])

    const branchOptions = useMemo(() => {
        const set = new Set(['NONE', 'CSE', 'ASH', 'AIML', 'DS', 'IOT'])
        papers.forEach((p) => p.branch && set.add(p.branch))
        return Array.from(set)
    }, [])

    const ALL_SEMESTERS = [
        '1st Sem',
        '2nd Sem',
        '3rd Sem',
        '4th Sem',
        '5th Sem',
        '6th Sem',
        '7th Sem',
        '8th Sem',
    ]

    const semesterOptions = useMemo(() => {
        const c = course.toLowerCase()
        if (c === 'bca') return ALL_SEMESTERS.slice(0, 6) 
        if (c === 'mba' || c === 'mca') return ALL_SEMESTERS.slice(0, 4) 
        return ALL_SEMESTERS 
    }, [course])

    useEffect(() => {
        if (semester !== 'All' && !semesterOptions.includes(semester)) {
            setSemester('All')
        }
    }, [semesterOptions, semester])

    const yearOptions = useMemo(() => {
        const set = new Set(['2026', '2025'])
        papers.forEach((p) => p.year && set.add(String(p.year)))
        return Array.from(set).sort((a, b) => Number(b) - Number(a))
    }, [])

    const typeOptions = ['Papers', 'Assignments', 'Practical Files']

    const hasFilter =
        course !== 'All' ||
        branch !== 'All' ||
        semester !== 'All' ||
        year !== 'All' ||
        resourceType !== 'All'

    const resetAll = () => {
        setCourse('All')
        setBranch('All')
        setSemester('All')
        setYear('All')
        setResourceType('All')
    }

    const filteredResults = useMemo(() => {
        if (!hasFilter) return []

        return papers.filter((p) => {
            const pType: ResourceType = p.type ?? 'paper'

            if (resourceType === 'Papers' && pType !== 'paper') return false
            if (resourceType === 'Assignments' && pType !== 'assignment') return false
            if (resourceType === 'Practical Files' && pType !== 'practical') return false

            if (course !== 'All' && !(p.course || "").toLowerCase().includes(course.toLowerCase())) {
                return false
            }
            if (branch !== 'All' && (p.branch || '').toLowerCase() !== branch.toLowerCase()) {
                return false
            }
            if (semester !== 'All' && (p.semester || '').toLowerCase() !== semester.toLowerCase()) {
                return false
            }
            if (year !== 'All' && String(p.year) !== year) {
                return false
            }

            return true
        })
    }, [course, branch, semester, year, resourceType, hasFilter])

    return (
        <section id="browse-filter" className="section-pad relative pt-4">
            <div className="container-x">
                <SectionHeading
                    eyebrow="Quick Filter"
                    title="Browse by Course & Category"
                    subtitle="Select your Course, Branch, Semester, Year, or Resource Type to instantly filter papers, assignments & practical files."
                />

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-80px' }}
                    transition={{ duration: 0.45 }}
                    className="mx-auto max-w-4xl"
                >
                    {/* Dropdown Filter Card */}
                    <div className="relative z-30 rounded-2xl border border-white/10 bg-slate-900/50 p-4 sm:p-5 backdrop-blur-xl">
                        <div className="mb-4 flex items-center justify-between">
                            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                                <SlidersHorizontal className="h-3.5 w-3.5 text-primary-400" />
                                Select Filters
                            </span>

                            {hasFilter && (
                                <button
                                    type="button"
                                    onClick={resetAll}
                                    className="inline-flex items-center gap-1 rounded-lg bg-white/5 px-2.5 py-1 text-xs font-medium text-cyan-300 transition hover:bg-white/10"
                                >
                                    <RotateCcw className="h-3 w-3" />
                                    Reset All
                                </button>
                            )}
                        </div>

                        {/* Main Dropdowns: Course, Branch, Semester, Year */}
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 relative z-20">
                            <SmoothDropdown
                                label="Course"
                                value={course}
                                options={courseOptions}
                                onChange={setCourse}
                            />
                            <SmoothDropdown
                                label="Branch"
                                value={branch}
                                options={branchOptions}
                                onChange={setBranch}
                            />
                            <SmoothDropdown
                                label="Semester"
                                value={semester}
                                options={semesterOptions}
                                onChange={setSemester}
                            />
                            <SmoothDropdown
                                label="Year"
                                value={year}
                                options={yearOptions}
                                onChange={setYear}
                            />
                        </div>

                        {/* Minor Dropdown: Resource Type (Papers / Assignments / Practical Files) */}
                        <div className="mt-3 flex flex-col gap-2 border-t border-white/10 pt-3 sm:flex-row sm:items-center sm:justify-between">
                            <span className="text-xs font-medium text-slate-400">
                                Resource Type (Papers / Assignments / Practicals):
                            </span>
                            <div className="w-full sm:w-56">
                                <SmoothDropdown
                                    label="Resource Type"
                                    value={resourceType}
                                    options={typeOptions}
                                    onChange={setResourceType}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Instant Filtered Results */}
                    <div className="mt-5 relative z-10">
                        <AnimatePresence mode="popLayout">
                            {hasFilter && filteredResults.length === 0 && (
                                <motion.div
                                    key="empty"
                                    initial={{ opacity: 0, scale: 0.96 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.96 }}
                                    className="rounded-2xl border border-dashed border-white/15 bg-slate-900/30 py-10 text-center"
                                >
                                    <FileText className="mx-auto h-8 w-8 text-slate-500" />
                                    <p className="mt-2.5 text-sm font-semibold text-slate-200">
                                        No matching files found
                                    </p>
                                    <p className="mt-1 text-xs text-slate-400">
                                        Try changing the selected filters or click Reset All.
                                    </p>
                                </motion.div>
                            )}

                            {filteredResults.length > 0 && (
                                <motion.div
                                    key="results"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                >
                                    <p className="mb-3 text-xs font-medium text-slate-400">
                                        Showing{' '}
                                        <span className="font-bold text-white">
                                            {filteredResults.length}
                                        </span>{' '}
                                        matching {filteredResults.length === 1 ? 'resource' : 'resources'}
                                    </p>

                                    <ul className="space-y-2.5">
                                        {filteredResults.map((p) => {
                                            const badge = TYPE_BADGES[p.type ?? 'paper']
                                            return (
                                                <motion.li
                                                    key={p.id}
                                                    layout
                                                    initial={{ opacity: 0, y: 8 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    onClick={() => {
                                                        window.dispatchEvent(
                                                            new CustomEvent('reveal-paper', { detail: p.id })
                                                        )
                                                    }}
                                                    className="flex cursor-pointer items-center gap-3 rounded-xl glass-card p-3 sm:p-4 transition-all hover:scale-[1.01] hover:border-primary-400/40"
                                                >
                                                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-primary-500 to-secondary-500 text-white">
                                                        <FileText className="h-5 w-5" />
                                                    </span>

                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex items-center gap-2">
                                                            <span className="truncate text-sm font-semibold sm:text-base">
                                                                {p.subject}
                                                            </span>
                                                            <span
                                                                className={`shrink-0 rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${badge.style}`}
                                                            >
                                                                {badge.label}
                                                            </span>
                                                        </div>
                                                        <div className="mt-0.5 truncate text-xs text-slate-400 sm:text-sm">
                                                            {p.university} • {p.course}
                                                            {p.branch ? ` • ${p.branch}` : ''}
                                                            {p.semester ? ` • ${p.semester}` : ''} • {p.year}
                                                        </div>
                                                    </div>

                                                    <a
                                                        href={p.pdfUrl}
                                                        download={`${p.subject}.pdf`}
                                                        onClick={(e) => {
                                                            e.stopPropagation()
                                                            if (p.pdfUrl === '#') e.preventDefault()
                                                        }}
                                                        className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-primary-500/15 px-3 py-1.5 text-xs font-semibold text-primary-300 transition hover:bg-primary-500/25"
                                                    >
                                                        <Download className="h-3.5 w-3.5" />
                                                        <span className="hidden sm:inline">PDF</span>
                                                    </a>
                                                </motion.li>
                                            )
                                        })}
                                    </ul>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </motion.div>
            </div>
        </section>
    )
}