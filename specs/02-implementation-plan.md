# Plan de Implementación: Añadir Candidato al Sistema

## Resumen

Implementar la funcionalidad completa para que un reclutador pueda añadir candidatos al ATS, incluyendo datos personales, educación, experiencia laboral y carga de CV.

---

## 1. Base de Datos (Prisma / PostgreSQL)

### Nuevos modelos en `backend/prisma/schema.prisma`

```prisma
model Candidate {
  id           Int              @id @default(autoincrement())
  firstName    String
  lastName     String
  email        String           @unique
  phone        String?
  address      String?
  cvFilePath   String?          // ruta local del archivo CV
  createdAt    DateTime         @default(now())
  updatedAt    DateTime         @updatedAt
  education    Education[]
  workExperience WorkExperience[]
}

model Education {
  id          Int       @id @default(autoincrement())
  institution String
  degree      String
  fieldOfStudy String?
  startDate   DateTime
  endDate     DateTime?
  candidateId Int
  candidate   Candidate @relation(fields: [candidateId], references: [id])
}

model WorkExperience {
  id          Int       @id @default(autoincrement())
  company     String
  position    String
  description String?
  startDate   DateTime
  endDate     DateTime?
  candidateId Int
  candidate   Candidate @relation(fields: [candidateId], references: [id])
}
```

### Migración
```bash
cd backend
npx prisma migrate dev --name add_candidate_models
npx prisma generate
```

---

## 2. Backend (Express / TypeScript)

### Estructura de archivos nuevos

```
backend/src/
  routes/
    candidateRoutes.ts      # Definición de rutas
  controllers/
    candidateController.ts  # Lógica de request/response
  services/
    candidateService.ts     # Lógica de negocio + llamadas a Prisma
  middleware/
    uploadMiddleware.ts     # Configuración de multer para CV
  validators/
    candidateValidator.ts   # Validaciones de entrada
```

### Endpoints

| Método | Ruta                  | Descripción                        |
|--------|-----------------------|------------------------------------|
| POST   | `/candidates`         | Crear nuevo candidato con CV       |

### Detalles de implementación

**`uploadMiddleware.ts`**
- Usar `multer` con almacenamiento en disco (`uploads/` directory)
- Filtro: solo `application/pdf` y `application/vnd.openxmlformats-officedocument.wordprocessingml.document`
- Límite de tamaño: 5 MB

**`candidateValidator.ts`**
- `firstName` y `lastName`: requeridos, no vacíos
- `email`: requerido, formato válido (regex o librería como `validator`)
- `phone`: opcional, formato numérico
- `address`: opcional
- `education[]`: array opcional, cada entrada requiere `institution`, `degree`, `startDate`
- `workExperience[]`: array opcional, cada entrada requiere `company`, `position`, `startDate`

**`candidateService.ts`**
- `createCandidate(data, filePath?)`: crea `Candidate` con `Education[]` y `WorkExperience[]` en una transacción Prisma (`prisma.$transaction`)

**`candidateController.ts`**
- Recibe request, invoca validación, llama al service
- Responde `201` con el candidato creado o errores de validación `400` / error de servidor `500`

**`candidateRoutes.ts`**
- Monta `uploadMiddleware` y `candidateController` en `POST /candidates`

**`index.ts`** — agregar:
```typescript
app.use(express.json());
app.use('/candidates', candidateRoutes);
```

### Dependencias a instalar
```bash
cd backend
npm install multer
npm install --save-dev @types/multer
npm install validator
npm install --save-dev @types/validator
```

---

## 3. Frontend (React / TypeScript)

### Estructura de archivos nuevos

```
frontend/src/
  components/
    AddCandidateButton.tsx       # Botón en el dashboard
    CandidateForm/
      CandidateForm.tsx          # Formulario principal
      EducationSection.tsx       # Sub-sección educación (lista dinámica)
      WorkExperienceSection.tsx  # Sub-sección experiencia (lista dinámica)
      FileUpload.tsx             # Campo de carga de CV
  services/
    candidateService.ts          # Llamadas a la API del backend
  types/
    candidate.ts                 # Interfaces TypeScript del dominio
```

### Componentes

**`App.tsx`** — modificar para mostrar el dashboard con el botón.

**`AddCandidateButton.tsx`**
- Botón visible en la página principal
- Al hacer click, muestra `CandidateForm` (modal o página nueva)

**`CandidateForm.tsx`**
- Campos: `firstName`*, `lastName`*, `email`*, `phone`, `address`
- Sección `EducationSection` (lista dinámica: agregar / eliminar entradas)
- Sección `WorkExperienceSection` (lista dinámica: agregar / eliminar entradas)
- Componente `FileUpload` para CV (PDF/DOCX)
- Botón **Guardar** que llama al servicio
- Mensaje de éxito al completar
- Mensaje de error si falla el servidor

**Validaciones en frontend (antes de enviar):**
- Campos requeridos no vacíos
- Email con formato válido
- Archivo CV con extensión `.pdf` o `.docx`

**`candidateService.ts`**
- `addCandidate(formData: FormData): Promise<Candidate>` — `POST /candidates` usando `multipart/form-data`

### Gestión de estado
- Estado local con `useState` (sin necesidad de Redux para este alcance)
- `education` y `workExperience` manejados como arrays en el estado del form

---

## 4. Almacenamiento de archivos

- Los CV se guardan en `backend/uploads/` (directorio creado en runtime si no existe)
- El campo `cvFilePath` en la BD guarda la ruta relativa del archivo
- El directorio `uploads/` debe ser añadido a `.gitignore`

---

## 5. Orden de implementación sugerido

1. **DB**: agregar modelos y ejecutar migración
2. **Backend**: middleware de upload → validator → service → controller → routes → registrar en `index.ts`
3. **Frontend**: tipos → service → `FileUpload` → `EducationSection` → `WorkExperienceSection` → `CandidateForm` → `AddCandidateButton` → integrar en `App.tsx`
4. **Tests**: casos de éxito y error para el endpoint `POST /candidates`

---

## 6. Criterios de aceptación cubiertos

| Criterio                              | Cobertura                                              |
|---------------------------------------|--------------------------------------------------------|
| Botón visible en dashboard            | `AddCandidateButton` en `App.tsx`                      |
| Formulario con todos los campos       | `CandidateForm` con todos los campos requeridos        |
| Validación de datos                   | Frontend + backend (`candidateValidator`)              |
| Carga de CV (PDF/DOCX)                | `multer` en backend + `FileUpload` en frontend         |
| Mensaje de confirmación               | Estado de éxito en `CandidateForm`                     |
| Manejo de errores                     | Try/catch + mensajes en UI + error handler en Express  |
| Accesibilidad / compatibilidad        | HTML semántico, labels en formularios, CSS responsivo  |
