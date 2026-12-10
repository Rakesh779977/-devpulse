import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const emptyIncident = {
  title: '',
  description: '',
  service: 'Checkout API',
  severity: 'P2',
  status: 'open',
  assignee: '',
};

export default function IncidentModal({ incident, onClose, onSave, saving }) {
  const [form, setForm] = useState(emptyIncident);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (incident) {
      setForm({
        title: incident.title || '',
        description: incident.description || '',
        service: incident.service || 'Checkout API',
        severity: incident.severity || 'P2',
        status: incident.status || 'open',
        assignee: incident.assignee === 'Unassigned' ? '' : (incident.assignee || ''),
      });
    }
  }, [incident]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setFormError('');
    if (form.title.trim().length < 3) return setFormError('Enter a title with at least 3 characters.');
    if (form.service.trim().length < 2) return setFormError('Enter a service name.');
    await onSave({ ...form, assignee: form.assignee.trim() || 'Unassigned' });
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="incident-modal-title">
        <div className="modal-head">
          <div>
            <span className="eyebrow">INCIDENT MANAGEMENT</span>
            <h2 id="incident-modal-title">{incident ? 'Update incident' : 'Create incident'}</h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close dialog"><X size={18} /></button>
        </div>
        <form onSubmit={submit} className="form-grid">
          <label className="field field-full">Incident title<input autoFocus maxLength={100} value={form.title} onChange={(e) => update('title', e.target.value)} placeholder="e.g. Checkout API latency spike" required /></label>
          <label className="field">Service<input maxLength={60} value={form.service} onChange={(e) => update('service', e.target.value)} placeholder="Service name" required /></label>
          <label className="field">Assignee<input maxLength={80} value={form.assignee} onChange={(e) => update('assignee', e.target.value)} placeholder="Unassigned" /></label>
          <label className="field">Severity<select value={form.severity} onChange={(e) => update('severity', e.target.value)}><option value="P0">P0 · Critical</option><option value="P1">P1 · High</option><option value="P2">P2 · Medium</option><option value="P3">P3 · Low</option></select></label>
          <label className="field">Status<select value={form.status} onChange={(e) => update('status', e.target.value)}><option value="open">Open</option><option value="investigating">Investigating</option><option value="resolved">Resolved</option></select></label>
          <label className="field field-full">Description<textarea rows="4" maxLength={1000} value={form.description} onChange={(e) => update('description', e.target.value)} placeholder="What happened? Include useful context for the team." /></label>
          {formError && <p className="form-error field-full">{formError}</p>}
          <div className="modal-actions field-full"><button className="button button-quiet" type="button" onClick={onClose}>Cancel</button><button className="button button-primary" type="submit" disabled={saving}>{saving ? 'Saving…' : incident ? 'Save changes' : 'Create incident'}</button></div>
        </form>
      </section>
    </div>
  );
}
