Verify each finding against the current code and only fix it if needed.

Inline comments:
In @.envrc:
- Line 2: Guard the optional env load in .envrc by checking for the presence of
the .env.local file before calling the current source .env.local line; update
the .envrc logic around the "source .env.local" statement to only source when
the file exists (use a file-existence test) so shell initialization won't fail
on fresh setups.

In `@backend/src/controllers/candidateController.ts`:
- Around line 9-10: Wrap the JSON.parse calls for body.education and
body.workExperience in a try-catch inside the request handler in
candidateController.ts so malformed JSON returns a 400 instead of throwing; on
catch detect a SyntaxError and respond with res.status(400).json(...) with a
clear message like "Invalid JSON in education" or "Invalid JSON in
workExperience" (or a combined message if both fail) and do not rethrow the
error; keep the parsing logic for the string inputs (the lines handling typeof
body.education === 'string' and typeof body.workExperience === 'string') but
move them into the guarded try block.

In `@backend/src/index.ts`:
- Line 16: Replace the open CORS configuration used by app.use(cors()) with a
restricted allowlist sourced from an environment variable (e.g.,
CORS_ALLOWED_ORIGINS); parse that variable into an array (split on commas), then
pass a cors options object to cors() using either the array or an origin
callback that checks the request origin against the allowlist and calls the
callback with an error or true; keep a safe default (deny or allow only
localhost) when the env var is missing and update the app.use call to use the
constructed options instead of the unrestricted cors() invocation.
- Around line 25-29: The global error handler defined as app.use((err: any, req:
Request, res: Response, next: NextFunction) => { ... }) currently returns 500
for all errors; update it to treat client-side file validation errors
(MulterError and errors thrown by your fileFilter) as 400. Specifically, detect
err.name === 'MulterError' or err.code === 'LIMIT_FILE_SIZE' and any custom
fileFilter error marker (e.g. a message/code you set like 'INVALID_FILE_TYPE'),
and respond with res.status(400).send(...) including the validation message; for
all other errors keep res.status(500).send('Something broke!') so server errors
remain 500. Ensure this logic lives in the existing global error handler
middleware so multer/fileFilter errors that bypass controllers are classified
correctly.

In `@CLAUDE.md`:
- Line 51: The documentation currently exposes database credentials in the
README text referencing backend/prisma/schema.prisma, backend/.env and
docker-compose.yml (showing LTIdbUser / D1ymf8wyQEGthFR1E9xhCq); remove the
plaintext credentials from CLAUDE.md and replace them with instructions to use
environment variables or a secrets manager (e.g., DB_USER, DB_PASSWORD, DB_NAME,
DB_PORT) and example placeholder values or .env.template guidance, and update
any mention of docker-compose.yml to reference those env vars instead of
hardcoded strings so credentials are no longer stored in the doc.

In `@docker-compose.yml`:
- Around line 7-8: Update the docker-compose env_file entry: replace the
referenced file "backend/.env" under the env_file key with "backend/.env.local"
so Docker Compose uses the project's .env.local convention (update the env_file
list item where "backend/.env" appears).

In `@frontend/src/components/CandidateForm/WorkExperienceSection.tsx`:
- Around line 29-30: The map uses the loop index as key (entries.map((exp, i) =>
... key={i}) ), which can break state when items are reordered/removed; update
WorkExperienceInput to include a stable unique id (e.g., add an id or _id
property when creating new entries) or generate a client-side UUID when pushing
entries, then change the rendering to use that stable identifier (e.g.,
key={exp._id} or key={exp.id}) instead of i to ensure correct React
reconciliation for add/remove operations.

In `@frontend/src/types/candidate.ts`:
- Around line 17-26: The CandidateFormData interface requires phone and address
but the Prisma Candidate model marks them optional; update the CandidateFormData
type by changing the phone and address properties to optional (e.g., phone?:
string and address?: string) so it matches the backend schema and existing
nested types like EducationInput and WorkExperienceInput remain unchanged.
- Around line 1-15: The EducationInput and WorkExperienceInput interfaces
currently mark fieldOfStudy, description, and endDate as required; update those
properties to be optional to match the backend (Prisma/validator) by changing
fieldOfStudy, description, and endDate to optional properties on EducationInput
and WorkExperienceInput (i.e., use the TypeScript optional property syntax on
those symbols) so the frontend types align with the backend schema.

In `@specs/01-intro.md`:
- Line 1: Remove the draft note "hay este user story. hacer un plan (salvarlo en
specs/) de lo que hay que implementar en frontend/backend y base de datos -
salvarlo en specs/" from the top of the document and replace it with a concise,
finalized introduction explaining the purpose of the specs; if there is a
separate implementation plan, move that content into a dedicated spec file
(saved under specs/) and ensure the intro references that plan and outlines what
should be implemented in frontend, backend, and database.

---

Nitpick comments:
In `@backend/package.json`:
- Around line 20-22: The listed type packages ("@types/cors", "@types/multer",
"@types/validator") are compile-time-only and should be moved out of
dependencies into devDependencies; remove these three entries from the
dependencies section in package.json and add them with the same version strings
under devDependencies (or run npm/yarn add --save-dev `@types/cors`@^2.8.19
`@types/multer`@^2.1.0 `@types/validator`@^13.15.10) so they are not shipped at
runtime.

In `@backend/prisma/migrations/20260323011309_add_candidate_models/migration.sql`:
- Line 33: Add explicit indexes on the candidateId foreign-key columns to
improve read performance: after creating the Education and WorkExperience
tables, add CREATE INDEX statements for "Education"."candidateId" and
"WorkExperience"."candidateId" (use names like Education_candidateId_idx and
WorkExperience_candidateId_idx) so queries filtering by candidateId use these
indexes; update the migration to include those index creation statements
immediately following the respective CREATE TABLE blocks.

In `@backend/prisma/schema.prisma`:
- Around line 43-45: The Education and WorkExperience relations to Candidate
lack explicit delete behavior, which leaves Prisma's default (prevent deletion)
implicit; update the `@relation` attributes on the candidate relation fields
(e.g., the candidateId relation in model Education and the equivalent in
WorkExperience) to include an explicit onDelete rule (either onDelete: Cascade
if you want candidate deletions to remove related Education/WorkExperience rows,
or onDelete: Restrict to make the current behavior explicit).

In `@backend/src/middleware/uploadMiddleware.ts`:
- Around line 18-28: MIME type checks in fileFilter are insufficient because
clients can spoof mimetypes; update the fileFilter (function fileFilter) to also
validate file magic bytes: for memoryStorage, inspect file.buffer's first bytes
and allow if they match PDF ("%PDF-" -> bytes 0x25 0x50 0x44 0x46 0x2D) or DOCX
(ZIP signature 0x50 0x4B 0x03 0x04); for disk storage, open the uploaded file
and read the first 4–5 bytes to perform the same check, then call cb(null, true)
only if magic bytes match, otherwise cb(new Error(...)); keep the original
mimetype check as a fast-fail before doing the magic-byte validation.

In `@backend/src/validators/candidateValidator.ts`:
- Line 44: The education validation currently only checks presence (e.g.,
edu.startDate) but not format; update the validator in candidateValidator.ts
where the education loop pushes errors (references: edu, i, errors array) to
also validate date format for startDate and endDate by parsing the value (e.g.,
Date.parse or new Date(...).getTime()) or matching an ISO/date regex and pushing
a descriptive error like `education[${i}].startDate inválido` (and similarly for
endDate) when the parsed date is invalid or NaN so malformed dates are rejected
before reaching the service.

In `@frontend/src/components/CandidateForm/CandidateForm.css`:
- Around line 45-50: There are duplicate .form-group CSS rule blocks; open the
CandidateForm.css, locate both .form-group selectors and consolidate them into a
single rule (merge all unique properties from both blocks such as display,
flex-direction, gap, flex, etc.), remove the redundant block, and save so the
class has one authoritative declaration for easier maintenance and to avoid
accidental overrides.

In `@frontend/src/components/CandidateForm/EducationSection.tsx`:
- Around line 31-51: The labels in EducationSection.tsx are not associated with
their inputs; update the JSX in the EducationSection component to add unique id
attributes to each input (e.g., using the index i and field name for uniqueness)
and set the corresponding label htmlFor to that id for each field: institution,
degree, fieldOfStudy, startDate, endDate (and any other inputs in the same
block). Ensure the existing onChange/update handlers remain unchanged and that
ids are stable per-entry so screen readers can correctly map labels to inputs.
- Around line 29-30: The list uses the array index as React key (key={i}) in the
EducationSection map over entries which can cause stale DOM reuse; modify the
data model (EducationInput type) to include a stable unique id (e.g., id:
string) for each entry when created, update wherever entries are
initialized/added to generate and assign that id, and change the mapping to use
key={edu.id} instead of key={i}; ensure the id can be optional on the type if
you need to strip it before submission and update components that reference
entries (EducationSection, any add/remove handlers) to use the new id field.

In `@frontend/src/components/CandidateForm/WorkExperienceSection.tsx`:
- Around line 31-51: In WorkExperienceSection, add unique id attributes to each
input/textarea (e.g., using the entry index i and field name) and set the
corresponding label's htmlFor to that id so labels associate with inputs; update
the JSX for fields like company, position, description, startDate, endDate to
use ids derived from exp/index and ensure the onChange handlers (update(i, ...))
remain unchanged to preserve behavior.

In `@frontend/src/services/candidateService.ts`:
- Line 3: Replace the hardcoded API_URL constant with an environment-driven
value: read from the appropriate env var (e.g. use process.env.REACT_APP_API_URL
for Create React App or import.meta.env.VITE_API_URL for Vite) in the
candidateService module so API_URL is set from the environment with an optional
sensible fallback, and update your .env / .env.production files to define
VITE_API_URL (or REACT_APP_API_URL) for each environment; specifically, change
the API_URL definition in candidateService.ts to use the env var, ensure any
consumers still reference API_URL, and document the required .env key.

In `@package.json`:
- Around line 11-13: The package.json lists "concurrently" in devDependencies
but the project's start script uses "nf" (foreman), so remove the unused
dependency by deleting the "concurrently" entry from the "devDependencies"
object (or alternatively replace uses of "nf" in the start scripts with a
concurrently-based command if you prefer to keep it); update package.json
accordingly and run your package manager to sync (e.g., npm install / yarn) so
the lockfile and node_modules no longer contain the unused "concurrently"
package.
