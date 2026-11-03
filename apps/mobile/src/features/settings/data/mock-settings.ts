import type { AppSettingsState } from "../types";

export const INITIAL_SETTINGS: AppSettingsState = {
  profile: {
    name: "Alex Kiprono",
    email: "a.kiprono@tvet.ac.ke",
    initials: "AK",
    role: "Senior Registrar",
    department: "Academic Affairs & Compliance",
    staffId: "TVET-STF-2024-089",
    status: "active",
  },
  workspace: {
    id: "ws_nairobi_central",
    name: "TVET MEMO",
    campus: "Nairobi Main Campus • Block B",
    code: "TVET-NBI-01",
    memberCount: 148,
    role: "Institutional Administrator",
  },
  signature: {
    isRegistered: true,
    certificateId: "CERT-TVET-8839-RSA4096",
    issuedDate: "Jan 15, 2026",
    expiresDate: "Jan 15, 2027",
    algorithm: "SHA-256 with RSA-4096",
    status: "verified",
  },
  notifications: {
    pushDirectives: true,
    urgentMemos: true,
    emailDigest: false,
    signatureRequests: true,
    soundAndHaptics: true,
  },
  security: {
    biometricSigning: true,
    autoLockMinutes: 5,
    requirePinForUrgent: true,
  },
  storage: {
    offlineMode: true,
    wifiOnlySync: false,
    cachedMemosCount: 42,
    cacheSizeMb: "28.4 MB",
  },
};

