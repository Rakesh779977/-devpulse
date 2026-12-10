import { useState } from 'react';
import { X } from 'lucide-react';

export default function DeploymentModal({ onClose, onSave, saving }) {
  const [form, setForm] = useState({ service: 'Checkout API', version: '', environment: 'staging', status: 'in-progress', deployedBy: '', notes: '' });
  const [formError, setFormError] = useState('');
  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  async function submit(event) {
    event.preventDefault();
    setFormError('');
    if (form.service.trim().length < 2 || !form.version.trim()) return setFormError('Service and version are required.');
    await onSave({ ...form, deployedBy: form.deployedBy.trim() || 'Engineering team' });
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="deployment-modal-title">
        <div className="modal-head"><div><span className="eyebrow">RELEASE MANAGEMENT</span><h2 id="deployment-modal-title">Record deployment</h2></div><button className="icon-button" type="button" onClick={onClose} aria-label="Close dialog"><X size={18} /></button></div>
        <form onSubmit={submit} className="form-grid">
          <label className="field">Service<input value={form.service} maxLength={60} onChange={(e) => update('service', e.target.value)} required /></label>
          <label className="field">Version<input value={form.version} maxLength={40} onChange={(e) => update('version', e.target.value)} placeholder="v2.4.0" required /></label>
          <label className="field">Environment<select value={form.environment} onChange={(e) => update('environment', e.target.value)}><option value="development">Development</option><option value="staging">Staging</option><option value="production">Production</option></select></label>
          <label className="field">Initial status<select value={form.status} onChange={(e) => update('status', e.target.value)}><option value="in-progress">In progress</option><option value="succeeded">Succeeded</option><option value="failed">Failed</option><option value="rolled-back">Rolled back</option></select></label>
          <label className="field field-full">Deployed by<input value={form.deployedBy} maxLength={80} onChange={(e) => update('deployedBy', e.target.value)} placeholder="Engineering team" /></label>
          <label className="field field-full">Release notes<textarea rows="3" value={form.notes} maxLength={500} onChange={(e) => update('notes', e.target.value)} placeholder="What changed in this release?" /></label>
          {formError && <p className="form-error field-full">{formError}</p>}
          <div className="modal-actions field-full"><button className="button button-quiet" type="button" onClick={onClose}>Cancel</button><button className="button button-primary" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Record deployment'}</button></div>
        </form>
      </section>
    </div>
  );
}
