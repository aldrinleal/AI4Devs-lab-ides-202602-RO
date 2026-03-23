import multer from 'multer';
import path from 'path';
import fs from 'fs';

const uploadsDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});

const fileFilter = (_req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowed = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];
  if (!allowed.includes(file.mimetype)) {
    const err: any = new Error('Solo se permiten archivos PDF o DOCX');
    err.code = 'INVALID_FILE_TYPE';
    cb(err);
  } else {
    cb(null, true);
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

export function validateMagicBytes(req: any, res: any, next: any) {
  if (!req.file) return next();

  const buf = Buffer.alloc(5);
  const fd = fs.openSync(req.file.path, 'r');
  fs.readSync(fd, buf, 0, 5, 0);
  fs.closeSync(fd);

  // PDF: %PDF- (0x25 0x50 0x44 0x46 0x2D)
  const isPDF = buf[0] === 0x25 && buf[1] === 0x50 && buf[2] === 0x44 && buf[3] === 0x46 && buf[4] === 0x2D;
  // DOCX: ZIP header (0x50 0x4B 0x03 0x04)
  const isDOCX = buf[0] === 0x50 && buf[1] === 0x4B && buf[2] === 0x03 && buf[3] === 0x04;

  if (!isPDF && !isDOCX) {
    fs.unlinkSync(req.file.path);
    return res.status(400).json({ errors: ['Tipo de archivo no válido'] });
  }

  next();
}
