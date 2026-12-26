import { useState, useMemo } from 'react';
import { Navigate } from 'react-router-dom';
import {
  LayoutDashboard, Calendar, Users, BarChart2, Plus, Pencil, Trash2,
  CheckCircle, XCircle, TrendingUp, Ticket, Search, Download, QrCode, X
} from 'lucide-react';
import { format } from 'date-fns';
import { clsx } from 'clsx';
import { QRCodeSVG } from 'qrcode.react';
import { useAuth } from '../context/AuthContext';
import { useEvents } from '../context/EventContext';
import { sampleRegistrations, sampleUsers } from '../data/users';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Event, EventCategory, Registration } from '../types';

type Tab = 'overview' | 'events' | 'registrations' | 'analytics';

const CATEGORIES: EventCategory[] = [
  'Academic', 'Cultural', 'Sports', 'Tech', 'Workshop', 'Social', 'Career', 'Arts',
];

const blankForm = {
  title: '', category: 'Tech' as EventCategory,
  date: '', endDate: '', location: '', building: '',
  capacity: 100, price: 0, description: '', longDescription: '',
  organizer: '', imageUrl: '', tags: '', featured: false,
};

export function Admin() {
  const { user, isAuthenticated } = useAuth();
  const { events } = useEvents();
  const [tab, setTab] = useState<Tab>('overview');
  const [createOpen, setCreateOpen] = useState(false);
  const [editEvent, setEditEvent] = useState<Event | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState(blankForm);
  const [regSearch, setRegSearch] = useState('');
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [verifyCode, setVerifyCode] = useState('');
  const [verifyResult, setVerifyResult] = useState<'found' | 'not-found' | null>(null);
  const [attendedIds, setAttendedIds] = useState<Set<string>>(new Set());

  if (!isAuthenticated || !user) return <Navigate to="/login" replace />;
  if (user.role !== 'admin') return <Navigate to="/dashboard" replace />;

  const allRegistrations = sampleRegistrations;
  const totalRegistrations = events.reduce((s, e) => s + e.registeredCount, 0);
  const freeEvents = events.filter((e) => e.price === 0).length;
  const paidEvents = events.filter((e) => e.price > 0).length;
  const avgFill = events.length
    ? Math.round(events.reduce((s, e) => s + (e.registeredCount / e.capacity) * 100, 0) / events.length)
    : 0;

  const filteredRegs = useMemo(() => {
    if (!regSearch) return allRegistrations;
    const q = regSearch.toLowerCase();
    return allRegistrations.filter((r) => {
      const ev = events.find((e) => e.id === r.eventId);
      return (
        r.ticketCode.toLowerCase().includes(q) ||
        r.userId.toLowerCase().includes(q) ||
        ev?.title.toLowerCase().includes(q)
      );
    });
  }, [regSearch, allRegistrations, events]);

  const setF = (k: keyof typeof blankForm, v: string | number | boolean) =>
    setForm((p) => ({ ...p, [k]: v }));

  const openCreate = () => { setForm(blankForm); setCreateOpen(true); };
  const openEdit = (event: Event) => {
    setForm({
      title: event.title, category: event.category,
      date: event.date.slice(0, 16), endDate: event.endDate.slice(0, 16),
      location: event.location, building: event.building,
      capacity: event.capacity, price: event.price,
      description: event.description, longDescription: event.longDescription,
      organizer: event.organizer, imageUrl: event.imageUrl,
      tags: event.tags.join(', '), featured: event.featured,
    });
    setEditEvent(event);
  };
  const closeForm = () => { setCreateOpen(false); setEditEvent(null); };

  const handleVerify = () => {
    const found = allRegistrations.find(
      (r) => r.ticketCode.toLowerCase() === verifyCode.trim().toLowerCase()
    );
    setVerifyResult(found ? 'found' : 'not-found');
    if (found) setAttendedIds((prev) => new Set([...prev, found.id]));
  };

  const exportCSV = () => {
    const header = 'Ticket,Event,User,Registered,Status,Attended';
    const rows = allRegistrations.map((r) => {
      const ev = events.find((e) => e.id === r.eventId);
      return [
        r.ticketCode,
        `"${ev?.title ?? ''}"`,
        r.userId,
        format(new Date(r.registeredAt), 'yyyy-MM-dd HH:mm'),
        r.status,
        attendedIds.has(r.id) ? 'Yes' : 'No',
      ].join(',');
    });
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'registrations.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  const tabs = [
    { id: 'overview'      as Tab, label: 'Overview',      icon: LayoutDashboard },
    { id: 'events'        as Tab, label: 'Events',         icon: Calendar        },
    { id: 'registrations' as Tab, label: 'Registrations',  icon: Users           },
    { id: 'analytics'     as Tab, label: 'Analytics',      icon: BarChart2       },
  ];

  return (
    <main className="bg-ivory min-h-screen-safe overflow-x-hidden">

      {/* Header */}
      <div className="bg-charcoal">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-8">
          <div className="flex items-start sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-2xs font-mono text-ivory/30 uppercase tracking-widest mb-1">Admin</p>
              <h1 className="font-heading font-bold text-xl sm:text-2xl text-ivory">CampusEvents</h1>
              <p className="text-xs font-mono text-ivory/35 mt-0.5 truncate">{user.email}</p>
            </div>
            <Button variant="primary" size="sm" onClick={openCreate} className="flex-shrink-0">
              <Plus size={14} /> New event
            </Button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-ivory border-b border-border sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex overflow-x-auto scrollbar-none">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={clsx(
                  'flex items-center gap-2 px-4 py-3.5 text-sm font-body font-medium border-b-2 transition-colors whitespace-nowrap',
                  tab === t.id
                    ? 'border-vermilion text-charcoal'
                    : 'border-transparent text-muted-grey hover:text-charcoal'
                )}
              >
                <t.icon size={14} />
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* ── Overview ── */}
        {tab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { icon: Calendar,   label: 'Total events',      value: events.length,       color: 'bg-soft-blue/50' },
                { icon: Users,      label: 'Registrations',     value: totalRegistrations,  color: 'bg-lime/30'      },
                { icon: Ticket,     label: 'Free / Paid',       value: `${freeEvents} / ${paidEvents}`, color: 'bg-vermilion/8' },
                { icon: TrendingUp, label: 'Avg fill rate',     value: `${avgFill}%`,       color: 'bg-border/60'    },
              ].map(({ icon: Icon, label, value, color }) => (
                <div key={label} className={`${color} rounded-2xl p-5`}>
                  <p className="font-heading font-bold text-2xl sm:text-3xl text-charcoal">{value}</p>
                  <p className="text-xs font-mono text-muted-grey mt-1">{label}</p>
                </div>
              ))}
            </div>

            <div>
              <h2 className="font-heading font-semibold text-base text-charcoal mb-4">Top events by registrations</h2>
              <div className="bg-surface border border-border rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm min-w-[560px]">
                    <thead>
                      <tr className="border-b border-border">
                        {['Event', 'Category', 'Date', 'Fill'].map((h) => (
                          <th key={h} className="text-left px-5 py-3 text-2xs font-mono uppercase tracking-wider text-muted-grey font-normal">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {[...events]
                        .sort((a, b) => b.registeredCount - a.registeredCount)
                        .slice(0, 6)
                        .map((event) => {
                          const fill = Math.round((event.registeredCount / event.capacity) * 100);
                          return (
                            <tr key={event.id} className="border-b border-border last:border-0 hover:bg-border/20">
                              <td className="px-5 py-3 font-body text-charcoal font-medium text-sm">{event.title}</td>
                              <td className="px-5 py-3"><Badge label={event.category} variant={event.category} /></td>
                              <td className="px-5 py-3 font-mono text-xs text-muted-grey">{format(new Date(event.date), 'MMM d')}</td>
                              <td className="px-5 py-3">
                                <div className="flex items-center gap-2">
                                  <div className="w-16 h-[3px] bg-border rounded-full overflow-hidden">
                                    <div
                                      className={fill > 80 ? 'bg-vermilion h-full rounded-full' : 'bg-lime/70 h-full rounded-full'}
                                      style={{ width: `${fill}%` }}
                                    />
                                  </div>
                                  <span className="font-mono text-xs text-muted-grey">{fill}%</span>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Events ── */}
        {tab === 'events' && (
          <div>
            <div className="flex justify-between items-center mb-5">
              <p className="text-xs font-mono text-muted-grey">{events.length} events</p>
              <Button variant="primary" size="sm" onClick={openCreate}>
                <Plus size={13} /> New event
              </Button>
            </div>
            <div className="bg-surface border border-border rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm min-w-[640px]">
                  <thead>
                    <tr className="border-b border-border">
                      {['Event', 'Category', 'Date', 'Capacity', 'Price', ''].map((h) => (
                        <th key={h} className="text-left px-5 py-3 text-2xs font-mono uppercase tracking-wider text-muted-grey font-normal">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {events.map((event) => (
                      <tr key={event.id} className="border-b border-border last:border-0 hover:bg-border/20">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <img src={event.imageUrl} alt="" className="w-9 h-9 rounded-lg object-cover flex-shrink-0 bg-border" />
                            <span className="font-body text-charcoal font-medium line-clamp-1 max-w-[200px]">{event.title}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3"><Badge label={event.category} variant={event.category} /></td>
                        <td className="px-5 py-3 font-mono text-xs text-muted-grey whitespace-nowrap">{format(new Date(event.date), 'MMM d, yyyy')}</td>
                        <td className="px-5 py-3 font-mono text-xs text-muted-grey">{event.registeredCount}/{event.capacity}</td>
                        <td className="px-5 py-3 font-mono text-xs text-charcoal">{event.price === 0 ? 'Free' : `₹${event.price}`}</td>
                        <td className="px-5 py-3">
                          <div className="flex gap-1">
                            <button
                              onClick={() => openEdit(event)}
                              className="p-1.5 rounded-lg text-muted-grey hover:text-charcoal hover:bg-border/60 transition-colors"
                              aria-label="Edit"
                            >
                              <Pencil size={13} />
                            </button>
                            <button
                              onClick={() => setDeleteId(event.id)}
                              className="p-1.5 rounded-lg text-muted-grey hover:text-red-500 hover:bg-red-50 transition-colors"
                              aria-label="Delete"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── Registrations ── */}
        {tab === 'registrations' && (
          <div>
            <div className="flex flex-col sm:flex-row gap-3 mb-5">
              <div className="relative flex-1">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-grey pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search by ticket, event or user…"
                  value={regSearch}
                  onChange={(e) => setRegSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-border bg-surface text-sm font-body text-charcoal
                    placeholder:text-muted-grey/50 focus:outline-none focus:border-charcoal/40 transition-colors"
                />
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => setVerifyOpen(true)}>
                  <QrCode size={13} /> Verify ticket
                </Button>
                <Button variant="ghost" size="sm" onClick={exportCSV}>
                  <Download size={13} /> Export CSV
                </Button>
              </div>
            </div>

            <p className="text-xs font-mono text-muted-grey mb-4">{filteredRegs.length} registrations</p>

            <div className="bg-surface border border-border rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm min-w-[600px]">
                  <thead>
                    <tr className="border-b border-border">
                      {['Ticket', 'Event', 'Registered', 'Status', 'Attended'].map((h) => (
                        <th key={h} className="text-left px-5 py-3 text-2xs font-mono uppercase tracking-wider text-muted-grey font-normal">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRegs.map((reg) => {
                      const event = events.find((e) => e.id === reg.eventId);
                      const isAttended = attendedIds.has(reg.id) || reg.attended;
                      return (
                        <tr key={reg.id} className="border-b border-border last:border-0 hover:bg-border/20">
                          <td className="px-5 py-3 font-mono text-xs text-muted-grey whitespace-nowrap">{reg.ticketCode}</td>
                          <td className="px-5 py-3 font-body text-charcoal text-sm max-w-[160px]">
                            <span className="line-clamp-1">{event?.title ?? '—'}</span>
                          </td>
                          <td className="px-5 py-3 font-mono text-xs text-muted-grey whitespace-nowrap">
                            {format(new Date(reg.registeredAt), 'MMM d, h:mm a')}
                          </td>
                          <td className="px-5 py-3">
                            <span className={clsx(
                              'text-2xs font-mono px-2 py-0.5 rounded-md',
                              reg.status === 'confirmed' ? 'bg-lime/30 text-charcoal' : 'bg-border text-muted-grey'
                            )}>
                              {reg.status}
                            </span>
                          </td>
                          <td className="px-5 py-3">
                            <button
                              onClick={() => {
                                if (!isAttended) setAttendedIds((prev) => new Set([...prev, reg.id]));
                              }}
                              className="transition-colors"
                              title={isAttended ? 'Attended' : 'Mark as attended'}
                            >
                              {isAttended
                                ? <CheckCircle size={15} className="text-lime" />
                                : <XCircle size={15} className="text-muted-grey/30 hover:text-muted-grey transition-colors" />}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── Analytics ── */}
        {tab === 'analytics' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Category bar chart */}
              <div className="bg-surface border border-border rounded-2xl p-6">
                <h3 className="font-heading font-semibold text-sm text-charcoal mb-5">Events by category</h3>
                <div className="space-y-3">
                  {CATEGORIES.map((cat) => {
                    const count = events.filter((e) => e.category === cat).length;
                    if (count === 0) return null;
                    const pct = Math.round((count / events.length) * 100);
                    return (
                      <div key={cat}>
                        <div className="flex justify-between text-xs font-mono text-muted-grey mb-1">
                          <span>{cat}</span>
                          <span>{count}</span>
                        </div>
                        <div className="h-[3px] bg-border rounded-full overflow-hidden">
                          <div className="h-full bg-vermilion/70 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Fill rate */}
              <div className="bg-surface border border-border rounded-2xl p-6">
                <h3 className="font-heading font-semibold text-sm text-charcoal mb-5">Fill rate per event</h3>
                <div className="space-y-3">
                  {[...events]
                    .sort((a, b) => (b.registeredCount / b.capacity) - (a.registeredCount / a.capacity))
                    .slice(0, 7)
                    .map((event) => {
                      const fill = Math.round((event.registeredCount / event.capacity) * 100);
                      return (
                        <div key={event.id}>
                          <div className="flex justify-between text-xs font-mono text-muted-grey mb-1">
                            <span className="truncate max-w-[180px]">{event.title}</span>
                            <span className="flex-shrink-0 ml-2">{fill}%</span>
                          </div>
                          <div className="h-[3px] bg-border rounded-full overflow-hidden">
                            <div
                              className={clsx(
                                'h-full rounded-full',
                                fill >= 90 ? 'bg-vermilion' : fill >= 60 ? 'bg-lime/70' : 'bg-soft-blue'
                              )}
                              style={{ width: `${fill}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>

            {/* Summary row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: 'Total capacity',  value: events.reduce((s, e) => s + e.capacity, 0).toLocaleString() },
                { label: 'Total going',     value: totalRegistrations.toLocaleString() },
                { label: 'Overall fill',    value: `${avgFill}%` },
                { label: 'Featured',        value: events.filter((e) => e.featured).length },
              ].map(({ label, value }) => (
                <div key={label} className="bg-surface border border-border rounded-2xl p-5">
                  <p className="font-heading font-bold text-2xl text-charcoal">{value}</p>
                  <p className="text-xs font-mono text-muted-grey mt-1">{label}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── Create / Edit modal ── */}
      <Modal
        isOpen={createOpen || !!editEvent}
        onClose={closeForm}
        title={editEvent ? 'Edit event' : 'New event'}
        size="lg"
      >
        <div className="space-y-4">
          <Input
            label="Title"
            value={form.title}
            onChange={(e) => setF('title', e.target.value)}
            placeholder="TechFest 2025"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-charcoal font-body block mb-1.5">Category</label>
              <select
                value={form.category}
                onChange={(e) => setF('category', e.target.value)}
                className="w-full rounded-lg border border-border bg-ivory text-charcoal font-body text-sm px-3 py-2.5 focus:outline-none focus:border-charcoal/50 transition-colors"
              >
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <Input label="Organiser" value={form.organizer} onChange={(e) => setF('organizer', e.target.value)} placeholder="Student Council" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-charcoal font-body block mb-1.5">Start</label>
              <input type="datetime-local" value={form.date} onChange={(e) => setF('date', e.target.value)}
                className="w-full rounded-lg border border-border bg-ivory text-charcoal font-body text-sm px-3 py-2.5 focus:outline-none focus:border-charcoal/50 transition-colors" />
            </div>
            <div>
              <label className="text-sm font-medium text-charcoal font-body block mb-1.5">End</label>
              <input type="datetime-local" value={form.endDate} onChange={(e) => setF('endDate', e.target.value)}
                className="w-full rounded-lg border border-border bg-ivory text-charcoal font-body text-sm px-3 py-2.5 focus:outline-none focus:border-charcoal/50 transition-colors" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Location" value={form.location} onChange={(e) => setF('location', e.target.value)} placeholder="Main Auditorium" />
            <Input label="Building" value={form.building} onChange={(e) => setF('building', e.target.value)} placeholder="Academic Block" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Capacity" type="number" value={String(form.capacity)} onChange={(e) => setF('capacity', Number(e.target.value))} />
            <Input label="Price (₹)" type="number" value={String(form.price)} onChange={(e) => setF('price', Number(e.target.value))} hint="Set 0 for free" />
          </div>
          <div>
            <label className="text-sm font-medium text-charcoal font-body block mb-1.5">Short description</label>
            <textarea value={form.description} onChange={(e) => setF('description', e.target.value)}
              rows={2} placeholder="One-line summary"
              className="w-full rounded-lg border border-border bg-ivory text-charcoal font-body text-sm px-3 py-2.5 focus:outline-none focus:border-charcoal/50 resize-none transition-colors" />
          </div>
          <div>
            <label className="text-sm font-medium text-charcoal font-body block mb-1.5">Full description</label>
            <textarea value={form.longDescription} onChange={(e) => setF('longDescription', e.target.value)}
              rows={4} placeholder="Detailed event description…"
              className="w-full rounded-lg border border-border bg-ivory text-charcoal font-body text-sm px-3 py-2.5 focus:outline-none focus:border-charcoal/50 resize-none transition-colors" />
          </div>
          <Input label="Cover image URL" value={form.imageUrl} onChange={(e) => setF('imageUrl', e.target.value)} placeholder="https://…" />
          <Input label="Tags (comma-separated)" value={form.tags} onChange={(e) => setF('tags', e.target.value)} placeholder="AI, Workshop, Hackathon" />
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.featured} onChange={(e) => setF('featured', e.target.checked)}
              className="w-4 h-4 rounded border-border accent-vermilion" />
            <span className="text-sm font-body text-charcoal">Mark as featured</span>
          </label>
          <div className="flex gap-3 pt-2">
            <Button variant="primary" size="md" onClick={closeForm}>
              {editEvent ? 'Save changes' : 'Create event'}
            </Button>
            <Button variant="ghost" size="md" onClick={closeForm}>Cancel</Button>
          </div>
        </div>
      </Modal>

      {/* ── Delete confirmation ── */}
      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Delete event?" size="sm">
        <p className="font-body text-sm text-muted-grey mb-5 leading-relaxed">
          This will permanently remove the event and all associated registrations.
        </p>
        <div className="flex gap-3">
          <Button variant="danger" size="md" onClick={() => setDeleteId(null)}>Delete</Button>
          <Button variant="ghost" size="md" onClick={() => setDeleteId(null)}>Cancel</Button>
        </div>
      </Modal>

      {/* ── QR Verify modal ── */}
      <Modal isOpen={verifyOpen} onClose={() => { setVerifyOpen(false); setVerifyCode(''); setVerifyResult(null); }} title="Verify ticket" size="sm">
        <div className="space-y-4">
          <Input
            label="Ticket code"
            value={verifyCode}
            onChange={(e) => { setVerifyCode(e.target.value); setVerifyResult(null); }}
            placeholder="CE-0001-00001"
            hint="Enter the ticket code printed on the QR ticket"
          />
          <Button variant="primary" size="md" fullWidth onClick={handleVerify} disabled={!verifyCode.trim()}>
            Verify &amp; mark attended
          </Button>
          {verifyResult === 'found' && (
            <div className="flex items-center gap-2.5 bg-lime/20 border border-lime/50 rounded-lg px-4 py-3">
              <CheckCircle size={16} className="text-charcoal flex-shrink-0" />
              <div>
                <p className="text-sm font-heading font-semibold text-charcoal">Valid ticket</p>
                <p className="text-xs font-mono text-muted-grey mt-0.5">Marked as attended</p>
              </div>
            </div>
          )}
          {verifyResult === 'not-found' && (
            <div className="flex items-center gap-2.5 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
              <XCircle size={16} className="text-red-500 flex-shrink-0" />
              <p className="text-sm font-body text-red-600">Ticket not found</p>
            </div>
          )}
        </div>
      </Modal>
    </main>
  );
}
