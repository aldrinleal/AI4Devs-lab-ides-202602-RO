import { Request, Response, NextFunction } from 'express';
import express from 'express';
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import cors from 'cors';
import candidateRoutes from './routes/candidateRoutes';

dotenv.config();
const prisma = new PrismaClient();

export const app = express();
export default prisma;

const port = 3010;

const allowedOrigins = process.env.CORS_ALLOWED_ORIGINS
  ? process.env.CORS_ALLOWED_ORIGINS.split(',').map((o) => o.trim())
  : ['http://localhost:3000'];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
  }),
);
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Hola LTI!');
});

app.use('/candidates', candidateRoutes);

app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(err.stack);
  res.type('text/plain');
  if (err.name === 'MulterError' || err.code === 'LIMIT_FILE_SIZE' || err.code === 'INVALID_FILE_TYPE') {
    res.status(400).send(err.message);
  } else {
    res.status(500).send('Something broke!');
  }
});

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});
