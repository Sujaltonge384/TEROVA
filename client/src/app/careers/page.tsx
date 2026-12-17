// client/src/app/careers/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { Briefcase, CheckCircle2, MapPin, Upload, X, ArrowRight } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { apiFetch } from '@/services/api';

export default function CareersPage() {
  const [careers, setCareers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deptFilter, setDeptFilter] = useState('All');
  const [selectedJob, setSelectedJob] = useState<any | null>(null);

  const [form, setForm] = useState({
    applicantName: '',
    email: '',
    phone: '',
    yearsOfExperience: '',
    linkedinUrl: '',
    portfolioUrl: '',
    resumeUrl: '',
    coverNote: '',
  });
  const [uploadingResume, setUploadingResume] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedMsg, setSubmittedMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    apiFetch<{ careers: any[] }>('/cms/careers')
      .then((res) => setCareers(res.careers || []))
      .catch(() => setCareers([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedJob) {
      document.body.style.overflow = '';
      return;
    }
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedJob(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedJob]);

  const departments = ['All', ...Array.from(new Set(careers.map((c) => c.department)))];
  const visibleCareers = careers.filter(
    (c) => deptFilter === 'All' || c.department === deptFilter
  );

  const handleResumeUpload = async (file?: File) => {
    if (!file) return;
    setUploadingResume(true);
    setErrorMsg('');
    try {
      const fd = new FormData();
      fd.append('resume', file);
      const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
      const res = await fetch(`${apiBase}/cms/careers/upload-resume`, {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        throw new Error(data.message || 'Resume upload unavailable—please paste a Drive/Cloud link.');
      }
      setForm((prev) => ({ ...prev, resumeUrl: data.url }));
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setUploadingResume(false);
    }
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob) return;
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await apiFetch<{ message: string }>(`/cms/careers/${selectedJob._id}/apply`, {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setSubmittedMsg(res.message);
      setForm({
        applicantName: '',
        email: '',
        phone: '',
        yearsOfExperience: '',
        linkedinUrl: '',
        portfolioUrl: '',
        resumeUrl: '',
        coverNote: '',
      });
    } catch (err: any) {
      setErrorMsg(err.message || 'Could not submit application');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F7F5EE] text-[#1D2921]">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 pt-28 pb-20 px-6 md:px-12 space-y-12">
        <section className="max-w-3xl space-y-4">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-[#5A6344]">
            <Briefcase className="h-3.5 w-3.5" /> Careers at TEROVA Atelier
          </span>
          <h1 className="text-4xl font-black leading-tight md:text-6xl">
            Build the Post-Animal{' '}
            <span
              className="italic font-normal text-[#132617]"
              style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}
            >
              Luxury Standard.
            </span>
          </h1>
          <p className="text-base text-neutral-600 leading-relaxed">
            Join pattern engineers, material scientists, marketplace operators, and digital builders shaping India’s transparent plant-based leather house.
          </p>
        </section>

        {/* Department Filter Pills */}
        {departments.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {departments.map((d) => (
              <button
                key={d}
                onClick={() => setDeptFilter(d)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                  deptFilter === d
                    ? 'bg-[#132617] text-[#F7F5EE]'
                    : 'bg-white border border-black/10 text-neutral-600 hover:bg-neutral-100'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="h-36 rounded-3xl bg-white/70 animate-pulse" />
            ))}
          </div>
        ) : visibleCareers.length === 0 ? (
          <div className="rounded-3xl bg-white p-12 text-center border border-black/10 space-y-3">
            <h2 className="text-xl font-black">No open roles in this department right now</h2>
            <p className="text-sm text-neutral-500">
              Send your portfolio anytime via our Contact &amp; Concierge desk.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {visibleCareers.map((job) => (
              <div
                key={job._id}
                className="rounded-3xl bg-white p-6 md:p-8 border border-black/10 shadow-2xs flex flex-col md:flex-row md:items-center md:justify-between gap-6 hover:border-[#132617]/40 transition"
              >
                <div className="space-y-2 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                    <span className="rounded-full bg-[#E6EBE0] text-[#132617] px-3 py-1">
                      {job.department}
                    </span>
                    <span className="rounded-full bg-neutral-100 px-3 py-1 text-neutral-600">
                      {job.employmentType}
                    </span>
                    <span className="inline-flex items-center gap-1 text-neutral-500">
                      <MapPin className="h-3.5 w-3.5" /> {job.location}
                    </span>
                  </div>
                  <h2 className="text-2xl font-black text-[#132617]">{job.title}</h2>
                  <p className="text-sm text-neutral-600 leading-relaxed">{job.summary}</p>
                  <p className="text-xs font-semibold text-neutral-500">
                    Experience: {job.experienceLevel} · Compensation: {job.salaryRange}
                  </p>
                </div>

                <button
                  onClick={() => {
                    setSelectedJob(job);
                    setSubmittedMsg('');
                    setErrorMsg('');
                  }}
                  className="shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-[#132617] px-7 py-3.5 text-xs font-bold uppercase tracking-widest text-[#F7F5EE] hover:opacity-95"
                >
                  View &amp; Apply <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />

      {/* JOB DETAIL & APPLICATION MODAL */}
      {selectedJob && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Apply for ${selectedJob.title}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedJob(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-3xl rounded-3xl bg-white p-6 md:p-8 shadow-2xl max-h-[90vh] overflow-y-auto no-scrollbar space-y-6">
            <div className="flex items-start justify-between border-b pb-4">
              <div>
                <span className="text-xs font-bold uppercase text-[#5A6344]">
                  {selectedJob.department} · {selectedJob.location}
                </span>
                <h2 className="text-2xl font-black mt-1">{selectedJob.title}</h2>
              </div>
              <button
                type="button"
                aria-label="Close application dialog"
                onClick={() => setSelectedJob(null)}
                className="p-2 rounded-full hover:bg-neutral-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {submittedMsg ? (
              <div className="py-10 text-center space-y-4">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
                <h3 className="text-2xl font-black">Application Submitted</h3>
                <p className="text-sm text-neutral-600 max-w-md mx-auto">{submittedMsg}</p>
                <button
                  type="button"
                  onClick={() => setSelectedJob(null)}
                  className="rounded-full bg-[#132617] px-6 py-3 text-xs font-bold text-white"
                >
                  Back to Open Roles
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 text-xs text-neutral-600 bg-[#F7F5EE] p-5 rounded-2xl">
                  {selectedJob.responsibilities?.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="font-black uppercase text-[#132617]">Responsibilities</h3>
                      <ul className="list-disc pl-4 space-y-1">
                        {selectedJob.responsibilities.map((r: string, i: number) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {selectedJob.requirements?.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="font-black uppercase text-[#132617]">Requirements</h3>
                      <ul className="list-disc pl-4 space-y-1">
                        {selectedJob.requirements.map((r: string, i: number) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <form onSubmit={handleApply} className="space-y-4 text-sm">
                  <h3 className="text-base font-black">Submit Your Application</h3>
                  {errorMsg && (
                    <p className="rounded-xl bg-rose-50 p-3 text-xs font-bold text-rose-700">
                      {errorMsg}
                    </p>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      required
                      value={form.applicantName}
                      onChange={(e) => setForm({ ...form, applicantName: e.target.value })}
                      placeholder="Full Name *"
                      className="rounded-xl border px-3.5 py-2.5"
                    />
                    <input
                      required
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="Email Address *"
                      className="rounded-xl border px-3.5 py-2.5"
                    />
                    <input
                      required
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="Phone Number *"
                      className="rounded-xl border px-3.5 py-2.5"
                    />
                    <input
                      value={form.yearsOfExperience}
                      onChange={(e) => setForm({ ...form, yearsOfExperience: e.target.value })}
                      placeholder="Years of Experience (e.g. 3 years)"
                      className="rounded-xl border px-3.5 py-2.5"
                    />
                    <input
                      value={form.linkedinUrl}
                      onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
                      placeholder="LinkedIn URL (optional)"
                      className="rounded-xl border px-3.5 py-2.5"
                    />
                    <input
                      value={form.portfolioUrl}
                      onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })}
                      placeholder="Portfolio / Behance / GitHub URL"
                      className="rounded-xl border px-3.5 py-2.5"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      required
                      value={form.resumeUrl}
                      onChange={(e) => setForm({ ...form, resumeUrl: e.target.value })}
                      placeholder="Resume URL * (or upload PDF →)"
                      className="sm:col-span-2 rounded-xl border px-3.5 py-2.5 text-xs"
                    />
                    <label className="flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-black/30 px-3 py-2.5 text-xs font-bold cursor-pointer hover:bg-neutral-50">
                      <Upload className="h-3.5 w-3.5" />
                      {uploadingResume ? 'Uploading...' : 'Upload PDF/DOCX'}
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        className="hidden"
                        onChange={(e) => handleResumeUpload(e.target.files?.[0])}
                      />
                    </label>
                  </div>

                  <textarea
                    rows={3}
                    value={form.coverNote}
                    onChange={(e) => setForm({ ...form, coverNote: e.target.value })}
                    placeholder="Tell us why you want to craft with TEROVA..."
                    className="w-full rounded-xl border px-3.5 py-2.5"
                  />

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-full bg-[#132617] py-3.5 text-xs font-bold uppercase tracking-widest text-white"
                  >
                    {submitting ? 'Submitting Application...' : 'Submit Application'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}