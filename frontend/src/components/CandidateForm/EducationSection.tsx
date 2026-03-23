import React from 'react';
import { EducationInput } from '../../types/candidate';

interface Props {
  entries: EducationInput[];
  onChange: (entries: EducationInput[]) => void;
}

const emptyEntry = (): EducationInput => ({
  _id: crypto.randomUUID(),
  institution: '',
  degree: '',
  fieldOfStudy: '',
  startDate: '',
  endDate: '',
});

export default function EducationSection({ entries, onChange }: Props) {
  const update = (index: number, field: keyof EducationInput, value: string) => {
    const updated = entries.map((e, i) => (i === index ? { ...e, [field]: value } : e));
    onChange(updated);
  };

  const add = () => onChange([...entries, emptyEntry()]);
  const remove = (index: number) => onChange(entries.filter((_, i) => i !== index));

  return (
    <fieldset>
      <legend>Educación</legend>
      {entries.map((edu, i) => (
        <div key={edu._id ?? i} className="entry-block">
          <div className="form-group">
            <label htmlFor={`edu-${i}-institution`}>Institución *</label>
            <input id={`edu-${i}-institution`} value={edu.institution} onChange={(e) => update(i, 'institution', e.target.value)} />
          </div>
          <div className="form-group">
            <label htmlFor={`edu-${i}-degree`}>Título *</label>
            <input id={`edu-${i}-degree`} value={edu.degree} onChange={(e) => update(i, 'degree', e.target.value)} />
          </div>
          <div className="form-group">
            <label htmlFor={`edu-${i}-fieldOfStudy`}>Campo de estudio</label>
            <input id={`edu-${i}-fieldOfStudy`} value={edu.fieldOfStudy} onChange={(e) => update(i, 'fieldOfStudy', e.target.value)} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor={`edu-${i}-startDate`}>Fecha inicio *</label>
              <input id={`edu-${i}-startDate`} type="date" value={edu.startDate} onChange={(e) => update(i, 'startDate', e.target.value)} />
            </div>
            <div className="form-group">
              <label htmlFor={`edu-${i}-endDate`}>Fecha fin</label>
              <input id={`edu-${i}-endDate`} type="date" value={edu.endDate} onChange={(e) => update(i, 'endDate', e.target.value)} />
            </div>
          </div>
          <button type="button" className="btn-remove" onClick={() => remove(i)}>Eliminar</button>
        </div>
      ))}
      <button type="button" className="btn-add" onClick={add}>+ Agregar educación</button>
    </fieldset>
  );
}
