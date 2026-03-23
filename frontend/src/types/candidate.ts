export interface EducationInput {
  _id?: string;
  institution: string;
  degree: string;
  fieldOfStudy?: string;
  startDate: string;
  endDate?: string;
}

export interface WorkExperienceInput {
  _id?: string;
  company: string;
  position: string;
  description?: string;
  startDate: string;
  endDate?: string;
}

export interface CandidateFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;
  education: EducationInput[];
  workExperience: WorkExperienceInput[];
  cv?: File;
}

export interface Candidate extends Omit<CandidateFormData, 'cv'> {
  id: number;
  cvFilePath?: string;
  createdAt: string;
  updatedAt: string;
}
