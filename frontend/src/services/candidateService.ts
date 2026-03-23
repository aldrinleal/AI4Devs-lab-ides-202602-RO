import { CandidateFormData, Candidate } from '../types/candidate';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3010';

export async function addCandidate(data: CandidateFormData): Promise<Candidate> {
  const formData = new FormData();
  formData.append('firstName', data.firstName);
  formData.append('lastName', data.lastName);
  formData.append('email', data.email);
  if (data.phone) formData.append('phone', data.phone);
  if (data.address) formData.append('address', data.address);
  formData.append('education', JSON.stringify(data.education));
  formData.append('workExperience', JSON.stringify(data.workExperience));
  if (data.cv) formData.append('cv', data.cv);

  const response = await fetch(`${API_URL}/candidates`, {
    method: 'POST',
    body: formData,
  });

  const json = await response.json();
  if (!response.ok) {
    const errors: string[] = json.errors || ['Error desconocido'];
    throw new Error(errors.join(', '));
  }
  return json as Candidate;
}
