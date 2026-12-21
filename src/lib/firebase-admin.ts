import fs from 'fs';
import path from 'path';
import {getApp, getApps, initializeApp} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';

function resolveFirebaseProjectId(): string | undefined {
  const fromEnv =
    process.env['FIREBASE_PROJECT_ID']?.trim() ||
    process.env['GCLOUD_PROJECT']?.trim() ||
    process.env['GOOGLE_CLOUD_PROJECT']?.trim();
  if (fromEnv) return fromEnv;

  const candidatePaths = [
    path.resolve(process.cwd(), 'firebase-applet-config.json'),
    new URL('../../firebase-applet-config.json', import.meta.url),
  ];

  for (const target of candidatePaths) {
    try {
      const raw = fs.readFileSync(target, 'utf8');
      const parsed = JSON.parse(raw) as {projectId?: string};
      if (parsed.projectId) return parsed.projectId;
    } catch {
      // Try next candidate path
    }
  }
  return undefined;
}

const projectId = resolveFirebaseProjectId();

const adminApp = getApps().length
  ? getApp()
  : initializeApp(projectId ? {projectId} : undefined);

export const adminAuth = getAuth(adminApp);
