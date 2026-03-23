import isEmail from 'validator/lib/isEmail';

interface EducationInput {
  institution: string;
  degree: string;
  fieldOfStudy?: string;
  startDate: string;
  endDate?: string;
}

interface WorkExperienceInput {
  company: string;
  position: string;
  description?: string;
  startDate: string;
  endDate?: string;
}

export interface CandidateInput {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;
  education?: EducationInput[];
  workExperience?: WorkExperienceInput[];
}

export function validateCandidate(data: CandidateInput): string[] {
  const errors: string[] = [];

  if (!data.firstName?.trim()) errors.push('firstName es requerido');
  if (!data.lastName?.trim()) errors.push('lastName es requerido');
  if (!data.email?.trim()) {
    errors.push('email es requerido');
  } else if (!isEmail(data.email)) {
    errors.push('email no tiene un formato válido');
  }

  if (data.education) {
    data.education.forEach((edu, i) => {
      if (!edu.institution?.trim()) errors.push(`education[${i}].institution es requerido`);
      if (!edu.degree?.trim()) errors.push(`education[${i}].degree es requerido`);
      if (!edu.startDate) errors.push(`education[${i}].startDate es requerido`);
    });
  }

  if (data.workExperience) {
    data.workExperience.forEach((exp, i) => {
      if (!exp.company?.trim()) errors.push(`workExperience[${i}].company es requerido`);
      if (!exp.position?.trim()) errors.push(`workExperience[${i}].position es requerido`);
      if (!exp.startDate) errors.push(`workExperience[${i}].startDate es requerido`);
    });
  }

  return errors;
}
