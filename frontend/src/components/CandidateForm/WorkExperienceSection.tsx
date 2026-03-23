import React from 'react';
import { WorkExperienceInput } from '../../types/candidate';

interface Props {
  entries: WorkExperienceInput[];
  onChange: (entries: WorkExperienceInput[]) => void;
}

const emptyEntry = (): WorkExperienceInput => ({
  company: '',
  position: '',
  description: '',
  startDate: '',
  endDate: '',
});

export default function WorkExperienceSection({ entries, onChange }: Props) {
  const update = (index: number, field: keyof WorkExperienceInput, value: string) => {
    const updated = entries.map((e, i) => (i === index ? { ...e, [field]: value } : e));
    onChange(updated);
  };

  const add = () => onChange([...entries, emptyEntry()]);
  const remove = (index: number) => onChange(entries.filter((_, i) => i !== index));

  return (
    <fieldset>
      <legend>Experiencia Laboral</legend>
      {entries.map((exp, i) => (
        <div key={i} className="entry-block">
          <div className="form-group">
            <label>Empresa *</label>
            <input value={exp.company} onChange={(e) => update(i, 'company', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Cargo *</label>
            <input value={exp.position} onChange={(e) => update(i, 'position', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Descripción</label>
            <textarea value={exp.description} onChange={(e) => update(i, 'description', e.target.value)} rows={3} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Fecha inicio *</label>
              <input type="date" value={exp.startDate} onChange={(e) => update(i, 'startDate', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Fecha fin</label>
              <input type="date" value={exp.endDate} onChange={(e) => update(i, 'endDate', e.target.value)} />
            </div>
          </div>
          <button type="button" className="btn-remove" onClick={() => remove(i)}>Eliminar</button>
        </div>
      ))}
      <button type="button" className="btn-add" onClick={add}>+ Agregar experiencia</button>
    </fieldset>
  );
}
