import React, { useState } from 'react';
import { CandidateFormData } from '../../types/candidate';
import { addCandidate } from '../../services/candidateService';
import EducationSection from './EducationSection';
import WorkExperienceSection from './WorkExperienceSection';
import FileUpload from './FileUpload';
import './CandidateForm.css';

interface Props {
  onClose: () => void;
}

const initialForm = (): CandidateFormData => ({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  address: '',
  education: [],
  workExperience: [],
});

function validateForm(data: CandidateFormData): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!data.firstName.trim()) errors.firstName = 'Requerido';
  if (!data.lastName.trim()) errors.lastName = 'Requerido';
  if (!data.email.trim()) {
    errors.email = 'Requerido';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = 'Formato inválido';
  }
  if (data.cv) {
    const ext = data.cv.name.split('.').pop()?.toLowerCase();
    if (!['pdf', 'docx'].includes(ext || '')) errors.cv = 'Solo PDF o DOCX';
    if (data.cv.size > 5 * 1024 * 1024) errors.cv = 'Máximo 5MB';
  }
  return errors;
}

export default function CandidateForm({ onClose }: Props) {
  const [form, setForm] = useState<CandidateFormData>(initialForm());
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const setField = (field: keyof CandidateFormData, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateForm(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setLoading(true);
    setSubmitError('');
    try {
      await addCandidate(form);
      setSuccess(true);
    } catch (err: any) {
      setSubmitError(err.message || 'Error al guardar el candidato');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="cf-overlay">
        <div className="cf-modal">
          <div className="cf-success">
            <h2>Candidato añadido exitosamente</h2>
            <button className="btn-primary" onClick={onClose}>Cerrar</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cf-overlay">
      <div className="cf-modal">
        <div className="cf-header">
          <h2>Añadir Candidato</h2>
          <button className="cf-close" onClick={onClose} aria-label="Cerrar">&times;</button>
        </div>
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="firstName">Nombre *</label>
              <input
                id="firstName"
                value={form.firstName}
                onChange={(e) => setField('firstName', e.target.value)}
              />
              {fieldErrors.firstName && <span className="field-error">{fieldErrors.firstName}</span>}
            </div>
            <div className="form-group">
              <label htmlFor="lastName">Apellido *</label>
              <input
                id="lastName"
                value={form.lastName}
                onChange={(e) => setField('lastName', e.target.value)}
              />
              {fieldErrors.lastName && <span className="field-error">{fieldErrors.lastName}</span>}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="email">Email *</label>
            <input
              id="email"
              type="email"
              value={form.email}
              onChange={(e) => setField('email', e.target.value)}
            />
            {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="phone">Teléfono</label>
              <input
                id="phone"
                type="tel"
                value={form.phone}
                onChange={(e) => setField('phone', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="address">Dirección</label>
              <input
                id="address"
                value={form.address}
                onChange={(e) => setField('address', e.target.value)}
              />
            </div>
          </div>

          <EducationSection
            entries={form.education}
            onChange={(edu) => setField('education', edu)}
          />

          <WorkExperienceSection
            entries={form.workExperience}
            onChange={(exp) => setField('workExperience', exp)}
          />

          <FileUpload
            onChange={(file) => setField('cv', file)}
            error={fieldErrors.cv}
          />

          {submitError && <div className="submit-error">{submitError}</div>}

          <div className="cf-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Guardando...' : 'Guardar Candidato'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
