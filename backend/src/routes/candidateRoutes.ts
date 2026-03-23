import { Router } from 'express';
import { upload } from '../middleware/uploadMiddleware';
import { addCandidate } from '../controllers/candidateController';

const router = Router();

router.post('/', upload.single('cv'), addCandidate);

export default router;
