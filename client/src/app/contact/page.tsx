// client/src/app/contact/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { apiFetch } from '@/services/api';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function ContactPage() {
  const [cmsContact, setCmsContact] = useState<any>({});
  const [storeMeta, setStoreMeta] = useState<any>({
    supportEmail: 'support@terova.in',
    supportPhone: '+91 98765 43210',
    grievanceOfficer: 'Compliance Desk — TEROVA Atelier',
  });

  const [form, setForm] = useState({
    name: '',
    email: '',
    orderNumber: '',
    topic: 'Order Status',
    message: '',
  });
  const [ticket, setTicket] = useState<any>(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiFetch<{ siteContent: any; storeMeta: any }>('/cms/site')
      .then((res) => {
        if (res.siteContent?.contact) setCmsContact(res.siteContent.contact);
        if (res.storeMeta) setStoreMeta(res.storeMeta);
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await apiFetch<{ ticket: any }>('/support', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setTicket(res.ticket);
    } catch (err: any) {
      setError(err.message || 'Could not submit request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F7F5EE] text-[#1D2921]">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 pt-28 pb-20 px-6 md:px-12">
        <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#5A6344]">
          {cmsContact.heroEyebrow || 'CONCIERGE & GRIEVANCE DESK'}
        </span>
        <h1 className="mt-2 text-4xl font-black md:text-5xl text-[#132617]">
          {cmsContact.heroTitle || 'Contact & Support'}
        </h1>
        {cmsContact.heroSubtitle && (
          <p className="mt-3 max-w-2xl text-sm text-neutral-600 leading-relaxed">
            {cmsContact.heroSubtitle}
          </p>
        )}

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl bg-white p-6 border border-black/10 shadow-2xs space-y-3 text-sm">
              <h2 className="flex items-center gap-2 font-extrabold text-base text-[#132617]">
                <Mail className="h-4 w-4 text-[#5A6344]" /> Customer Care
              </h2>
              <p className="text-neutral-600">Support: {storeMeta.supportEmail}</p>
              {storeMeta.supportPhone && (
                <p className="flex items-center gap-2 text-neutral-600">
                  <Phone className="h-3.5 w-3.5 text-[#5A6344]" /> {storeMeta.supportPhone}
                </p>
              )}
              <p className="text-neutral-600">
                {cmsContact.studioHours || 'Mon–Sat, 10:00 AM – 6:30 PM IST'}
              </p>
              {cmsContact.studioAddress && (
                <p className="flex items-start gap-2 text-xs text-neutral-600 pt-1">
                  <MapPin className="h-4 w-4 shrink-0 text-[#5A6344]" />
                  <span>{cmsContact.studioAddress}</span>
                </p>
              )}
              <div className="pt-2 border-t border-black/5 text-xs text-neutral-500 space-y-1">
                {cmsContact.pressEmail && <p>Press: {cmsContact.pressEmail}</p>}
                {cmsContact.wholesaleEmail && <p>B2B &amp; Gifting: {cmsContact.wholesaleEmail}</p>}
                <p>
                  {cmsContact.responseSlaText ||
                    'Acknowledgement within 48 hours; resolution within 30 days under Consumer Protection (E-Commerce) Rules, 2020.'}
                </p>
              </div>
            </div>

            <div className="rounded-3xl bg-[#132617] text-[#F7F5EE] p-6 space-y-2 text-xs">
              <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#D4AF37]">
                <ShieldCheck className="h-4 w-4" /> Legal Entity &amp; Grievance Officer
              </h2>
              <p><strong>Platform Entity:</strong> TEROVA Atelier</p>
              <p>
                <strong>Officer:</strong>{' '}
                {cmsContact.grievanceOfficerName || storeMeta.grievanceOfficer}
              </p>
              {cmsContact.grievanceOfficerRole && (
                <p><strong>Designation:</strong> {cmsContact.grievanceOfficerRole}</p>
              )}
              <p><strong>Grievance Email:</strong> grievance@terova.in</p>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-3xl bg-white p-6 md:p-8 border border-black/10 shadow-2xs">
            {ticket ? (
              <div className="py-10 text-center space-y-4">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
                <h2 className="text-2xl font-black">Ticket Created</h2>
                <p className="text-sm text-neutral-600">
                  Reference ID: <strong className="font-mono text-black">{ticket.caseNumber}</strong>.
                  We have logged your enquiry and will respond within 48 hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-sm">
                <h2 className="text-lg font-extrabold">Submit an Enquiry or Return Request</h2>
                {error && <p className="rounded-xl bg-rose-50 p-3 text-xs font-bold text-rose-700">{error}</p>}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <input
                    id="sup-name"
                    name="name"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Your Full Name"
                    className="rounded-xl border border-black/15 px-4 py-3 outline-none"
                  />
                  <input
                    id="sup-email"
                    name="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="Email Address"
                    className="rounded-xl border border-black/15 px-4 py-3 outline-none"
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <select
                    value={form.topic}
                    onChange={(e) => setForm({ ...form, topic: e.target.value })}
                    className="rounded-xl border border-black/15 px-4 py-3 outline-none"
                  >
                    {['Order Status', 'Return / Exchange', 'Repair / Warranty', 'Material Query', 'Grievance', 'Other'].map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                  <input
                    id="sup-order"
                    name="orderNumber"
                    value={form.orderNumber}
                    onChange={(e) => setForm({ ...form, orderNumber: e.target.value })}
                    placeholder="Order # (optional, e.g. TRV-123456)"
                    className="rounded-xl border border-black/15 px-4 py-3 outline-none"
                  />
                </div>
                <textarea
                  id="sup-msg"
                  name="message"
                  required
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Describe your query or issue..."
                  className="w-full rounded-xl border border-black/15 px-4 py-3 outline-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-full bg-[#132617] py-3.5 text-xs font-bold uppercase tracking-widest text-white"
                >
                  {submitting ? 'Submitting...' : 'Submit Ticket'}
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}