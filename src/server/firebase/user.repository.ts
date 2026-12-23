import { z } from 'zod';
import { getAdminFirestore } from './admin.ts';
import { AppApiError } from '../utils/errors.ts';
import { parseStationCode, parseTrainNumber } from '../utils/validation.ts';

/**
 * UID-scoped server-side Firestore repository using the approved unified structure:
 *   users/{uid}
 *     saved_trains/{trainNumber}
 *     saved_stations/{stationCode}
 *     settings/{settingId}
 *
 * SECURITY:
 * - Admin SDK bypasses Security Rules; callers MUST pass only the verified `uid`
 *   returned by `requireAuthenticatedUser(...)`.
 * - Explicit Zod schemas prevent mass assignment and unexpected fields.
 * - Never stores PNR numbers, passenger data, or railway API keys.
 */

const preferencesPatchSchema = z.object({
  displayName: z.string().trim().min(1).max(60).optional(),
  preferences: z
    .object({
      language: z.enum(['en', 'bn', 'hi']).optional(),
      theme: z.enum(['light', 'dark']).optional(),
      defaultCameraMode: z.enum(['isometric', 'top']).optional(),
      defaultMapView: z.enum(['map', '3d']).optional(),
      animationsEnabled: z.boolean().optional(),
    })
    .optional(),
});

const savedItemLabelSchema = z.string().trim().max(80).optional();

const notificationSettingsSchema = z.object({
  enabled: z.boolean(),
  subscribedTrainNumbers: z
    .array(z.string().trim().regex(/^\d{5}$/))
    .max(25),
});

function assertSafeUid(uid: string): string {
  const clean = uid.trim();
  if (!clean || clean.length > 128 || clean.includes('/')) {
    throw new AppApiError({
      statusCode: 401,
      code: 'AUTH_INVALID',
      message: 'Invalid authenticated user identifier.',
    });
  }
  return clean;
}

export const UserRepository = {
  async getProfile(verifiedUid: string) {
    const uid = assertSafeUid(verifiedUid);
    const snap = await getAdminFirestore().collection('users').doc(uid).get();
    if (!snap.exists) {
      return {
        uid,
        displayName: 'Guest Traveller',
        preferences: null,
        updatedAtIso: null,
      };
    }
    const data = snap.data() ?? {};
    return {
      uid,
      displayName: typeof data.displayName === 'string' ? data.displayName : 'Guest Traveller',
      preferences: data.preferences ?? null,
      updatedAtIso: typeof data.updatedAtIso === 'string' ? data.updatedAtIso : null,
    };
  },

  async updateProfile(verifiedUid: string, rawBody: unknown) {
    const uid = assertSafeUid(verifiedUid);
    const parsed = preferencesPatchSchema.safeParse(rawBody);
    if (!parsed.success) {
      throw new AppApiError({
        statusCode: 400,
        code: 'INVALID_QUERY',
        message: 'Invalid profile or preferences payload.',
      });
    }

    const updatedAtIso = new Date().toISOString();
    const updateDoc: Record<string, unknown> = {
      uid,
      updatedAtIso,
    };
    if (parsed.data.displayName !== undefined) {
      updateDoc.displayName = parsed.data.displayName;
    }
    if (parsed.data.preferences !== undefined) {
      updateDoc.preferences = parsed.data.preferences;
    }

    await getAdminFirestore()
      .collection('users')
      .doc(uid)
      .set(updateDoc, { merge: true });

    return this.getProfile(uid);
  },

  async listSavedTrains(verifiedUid: string) {
    const uid = assertSafeUid(verifiedUid);
    const snap = await getAdminFirestore()
      .collection('users')
      .doc(uid)
      .collection('saved_trains')
      .get();

    return snap.docs.map((d) => {
      const data = d.data();
      return {
        trainNumber: d.id,
        label: typeof data.label === 'string' ? data.label : null,
        addedAtIso: typeof data.addedAtIso === 'string' ? data.addedAtIso : null,
      };
    });
  },

  async saveTrain(verifiedUid: string, rawTrainNumber: unknown, rawLabel?: unknown) {
    const uid = assertSafeUid(verifiedUid);
    const trainNumber = parseTrainNumber(rawTrainNumber);
    const labelResult = savedItemLabelSchema.safeParse(rawLabel);
    const label = labelResult.success ? labelResult.data : undefined;

    const record = {
      trainNumber,
      ...(label ? { label } : {}),
      addedAtIso: new Date().toISOString(),
    };

    await getAdminFirestore()
      .collection('users')
      .doc(uid)
      .collection('saved_trains')
      .doc(trainNumber)
      .set(record, { merge: true });

    return record;
  },

  async deleteTrain(verifiedUid: string, rawTrainNumber: unknown) {
    const uid = assertSafeUid(verifiedUid);
    const trainNumber = parseTrainNumber(rawTrainNumber);
    await getAdminFirestore()
      .collection('users')
      .doc(uid)
      .collection('saved_trains')
      .doc(trainNumber)
      .delete();
    return { deleted: true, trainNumber };
  },

  async listSavedStations(verifiedUid: string) {
    const uid = assertSafeUid(verifiedUid);
    const snap = await getAdminFirestore()
      .collection('users')
      .doc(uid)
      .collection('saved_stations')
      .get();

    return snap.docs.map((d) => {
      const data = d.data();
      return {
        stationCode: d.id,
        label: typeof data.label === 'string' ? data.label : null,
        addedAtIso: typeof data.addedAtIso === 'string' ? data.addedAtIso : null,
      };
    });
  },

  async saveStation(verifiedUid: string, rawStationCode: unknown, rawLabel?: unknown) {
    const uid = assertSafeUid(verifiedUid);
    const stationCode = parseStationCode(rawStationCode, 'station code');
    const labelResult = savedItemLabelSchema.safeParse(rawLabel);
    const label = labelResult.success ? labelResult.data : undefined;

    const record = {
      stationCode,
      ...(label ? { label } : {}),
      addedAtIso: new Date().toISOString(),
    };

    await getAdminFirestore()
      .collection('users')
      .doc(uid)
      .collection('saved_stations')
      .doc(stationCode)
      .set(record, { merge: true });

    return record;
  },

  async deleteStation(verifiedUid: string, rawStationCode: unknown) {
    const uid = assertSafeUid(verifiedUid);
    const stationCode = parseStationCode(rawStationCode, 'station code');
    await getAdminFirestore()
      .collection('users')
      .doc(uid)
      .collection('saved_stations')
      .doc(stationCode)
      .delete();
    return { deleted: true, stationCode };
  },

  async getNotificationSettings(verifiedUid: string) {
    const uid = assertSafeUid(verifiedUid);
    const snap = await getAdminFirestore()
      .collection('users')
      .doc(uid)
      .collection('settings')
      .doc('notifications')
      .get();

    if (!snap.exists) {
      return {
        enabled: false,
        subscribedTrainNumbers: [] as string[],
        updatedAtIso: null,
      };
    }
    const data = snap.data() ?? {};
    return {
      enabled: Boolean(data.enabled),
      subscribedTrainNumbers: Array.isArray(data.subscribedTrainNumbers)
        ? data.subscribedTrainNumbers.filter((x): x is string => typeof x === 'string')
        : [],
      updatedAtIso: typeof data.updatedAtIso === 'string' ? data.updatedAtIso : null,
    };
  },

  async updateNotificationSettings(verifiedUid: string, rawBody: unknown) {
    const uid = assertSafeUid(verifiedUid);
    const parsed = notificationSettingsSchema.safeParse(rawBody);
    if (!parsed.success) {
      throw new AppApiError({
        statusCode: 400,
        code: 'INVALID_QUERY',
        message: 'Invalid notification settings payload.',
      });
    }

    const uniqueTrains = Array.from(new Set(parsed.data.subscribedTrainNumbers));
    const record = {
      enabled: parsed.data.enabled,
      subscribedTrainNumbers: uniqueTrains,
      updatedAtIso: new Date().toISOString(),
    };

    await getAdminFirestore()
      .collection('users')
      .doc(uid)
      .collection('settings')
      .doc('notifications')
      .set(record, { merge: true });

    return record;
  },
};
