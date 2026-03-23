import React from 'react';

interface Props {
  onChange: (file: File | undefined) => void;
  error?: string;
}

export default function FileUpload({ onChange, error }: Props) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    onChange(file);
  };

  return (
    <div className="form-group">
      <label htmlFor="cv">CV (PDF o DOCX, máx 5MB)</label>
      <input
        id="cv"
        type="file"
        accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        onChange={handleChange}
      />
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}
