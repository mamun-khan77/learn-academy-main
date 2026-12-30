import crypto from 'crypto';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import { Request } from 'express';
import { BadRequestError } from '../errors/AppError';

export const INSTRUCTOR_PHOTOS_DIR = path.resolve(process.cwd(), 'uploads', 'instructor-photos');
export const LESSON_MATERIALS_DIR = path.resolve(process.cwd(), 'uploads', 'lesson-materials');

for (const directory of [INSTRUCTOR_PHOTOS_DIR, LESSON_MATERIALS_DIR]) {
  if (!fs.existsSync(directory)) fs.mkdirSync(directory, { recursive: true });
}

function createStorage(directory: string, prefix: string) {
  return multer.diskStorage({
    destination: (_req, _file, callback) => callback(null, directory),
    filename: (_req, file, callback) => {
      const extension = path.extname(file.originalname).toLowerCase();
      callback(null, `${prefix}-${crypto.randomUUID()}${extension}`);
    },
  });
}

const imageFilter = (_req: Request, file: Express.Multer.File, callback: multer.FileFilterCallback) => {
  if (['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
    callback(null, true);
    return;
  }
  callback(new BadRequestError('Only JPG, PNG, and WEBP image files are supported.'));
};

const pdfFilter = (_req: Request, file: Express.Multer.File, callback: multer.FileFilterCallback) => {
  if (file.mimetype === 'application/pdf') {
    callback(null, true);
    return;
  }
  callback(new BadRequestError('Only PDF learning materials are supported.'));
};

export const uploadInstructorPhoto = multer({
  storage: createStorage(INSTRUCTOR_PHOTOS_DIR, 'instructor'),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: imageFilter,
});

export const uploadLessonMaterial = multer({
  storage: createStorage(LESSON_MATERIALS_DIR, 'lesson'),
  limits: { fileSize: 20 * 1024 * 1024, files: 1 },
  fileFilter: pdfFilter,
});

export function hasValidFileSignature(filePath: string, expectedType: 'image' | 'pdf'): boolean {
  const descriptor = fs.openSync(filePath, 'r');
  try {
    const header = Buffer.alloc(12);
    const bytesRead = fs.readSync(descriptor, header, 0, header.length, 0);
    if (expectedType === 'pdf') {
      return bytesRead >= 4 && header.toString('ascii', 0, 4) === '%PDF';
    }
    return (
      (bytesRead >= 3 && header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff) ||
      (bytesRead >= 4 && header[0] === 0x89 && header.toString('ascii', 1, 4) === 'PNG') ||
      (bytesRead >= 12 &&
        header.toString('ascii', 0, 4) === 'RIFF' &&
        header.toString('ascii', 8, 12) === 'WEBP')
    );
  } finally {
    fs.closeSync(descriptor);
  }
}
