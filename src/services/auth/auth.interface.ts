/**
 * Future-ready Authentication Service Interface (Frontend Demo Phase).
 *
 * TODO: When Firebase Authentication is connected in a future phase:
 * - Implement GoogleAuthService using Firebase `signInWithPopup` / `GoogleAuthProvider`.
 * - Never simulate authentication success while provider mode is disconnected.
 */

export interface AuthUserProfile {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
  provider: 'google' | 'guest';
}

export interface AuthResult {
  success: boolean;
  connected: boolean;
  user?: AuthUserProfile;
  message?: string;
}

export interface IAuthService {
  readonly isConfigured: boolean;
  signInWithGoogle(): Promise<AuthResult>;
  continueAsGuest(): AuthUserProfile;
  signOut(): Promise<void>;
}

export const authServicePlaceholder: IAuthService = {
  isConfigured: false,

  async signInWithGoogle(): Promise<AuthResult> {
    // Deliberately does NOT simulate login success because Google Auth is not connected yet.
    return {
      success: false,
      connected: false,
      message: 'Google sign-in is not connected in this frontend demo phase.',
    };
  },

  continueAsGuest(): AuthUserProfile {
    return {
      uid: 'guest-local',
      displayName: 'Guest',
      email: null,
      photoURL: null,
      provider: 'guest',
    };
  },

  async signOut(): Promise<void> {
    // Future: call Firebase signOut(auth)
  },
};
