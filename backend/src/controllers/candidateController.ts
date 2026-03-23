import { Request, Response } from 'express';
import { validateCandidate, CandidateInput } from '../validators/candidateValidator';
import { createCandidate } from '../services/candidateService';

export async function addCandidate(req: Request, res: Response): Promise<void> {
  try {
    const body = req.body as CandidateInput;

    try {
      if (typeof body.education === 'string') body.education = JSON.parse(body.education);
    } catch (e) {
      if (e instanceof SyntaxError) {
        res.status(400).json({ errors: ['Invalid JSON in education'] });
        return;
      }
      throw e;
    }
    try {
      if (typeof body.workExperience === 'string') body.workExperience = JSON.parse(body.workExperience);
    } catch (e) {
      if (e instanceof SyntaxError) {
        res.status(400).json({ errors: ['Invalid JSON in workExperience'] });
        return;
      }
      throw e;
    }

    const errors = validateCandidate(body);
    if (errors.length > 0) {
      res.status(400).json({ errors });
      return;
    }

    const cvFilePath = req.file?.path;
    const candidate = await createCandidate(body, cvFilePath);
    res.status(201).json(candidate);
  } catch (error: any) {
    if (error.code === 'P2002') {
      res.status(400).json({ errors: ['Ya existe un candidato con ese email'] });
      return;
    }
    console.error(error);
    res.status(500).json({ errors: ['Error interno del servidor'] });
  }
}
