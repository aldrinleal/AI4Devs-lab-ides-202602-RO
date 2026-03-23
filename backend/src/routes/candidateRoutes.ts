import { Router } from 'express';
import { upload, validateMagicBytes } from '../middleware/uploadMiddleware';
import { addCandidate } from '../controllers/candidateController';

const router = Router();

router.post('/', upload.single('cv'), validateMagicBytes, addCandidate);

export default router;
