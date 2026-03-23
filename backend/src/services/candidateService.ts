import prisma from '../index';
import { CandidateInput } from '../validators/candidateValidator';

export async function createCandidate(data: CandidateInput, cvFilePath?: string) {
  return prisma.$transaction(async (tx) => {
    const candidate = await tx.candidate.create({
      data: {
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        email: data.email.trim(),
        phone: data.phone?.trim() || null,
        address: data.address?.trim() || null,
        cvFilePath: cvFilePath || null,
        education: {
          create: (data.education || []).map((edu) => ({
            institution: edu.institution.trim(),
            degree: edu.degree.trim(),
            fieldOfStudy: edu.fieldOfStudy?.trim() || null,
            startDate: new Date(edu.startDate),
            endDate: edu.endDate ? new Date(edu.endDate) : null,
          })),
        },
        workExperience: {
          create: (data.workExperience || []).map((exp) => ({
            company: exp.company.trim(),
            position: exp.position.trim(),
            description: exp.description?.trim() || null,
            startDate: new Date(exp.startDate),
            endDate: exp.endDate ? new Date(exp.endDate) : null,
          })),
        },
      },
      include: { education: true, workExperience: true },
    });
    return candidate;
  });
}
