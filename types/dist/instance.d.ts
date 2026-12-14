/**
 * Running a dedicated or self-hosted instance, from the web app's Instance
 * page. For the instance's owners; none of this exists on Nurama Prime.
 */
/** Whether the signed-in person owns this instance. `mfaEnabled` is null for anyone who does not. */
export interface InstanceAccess {
    owner: boolean;
    mfaEnabled: boolean | null;
}
/**
 * Who may create an account: `open` anyone; `approved` listed addresses and
 * domains, and anyone invited; `invite` only someone holding an invitation;
 * `closed` nobody.
 */
export type InstanceRegistrationMode = 'open' | 'approved' | 'invite' | 'closed';
export interface InstanceSettings {
    registration: {
        mode: InstanceRegistrationMode;
    };
}
export type UpdateInstanceSettingsBody = Partial<InstanceSettings>;
export interface InstanceLicenceDetail {
    /** active, softSuspended, suspended, or unlicensed when none is in force. */
    status: string;
    termEndsAt: string | null;
    expiresAt: string | null;
    /** When the licence in force was last fetched from Nurama. */
    fetchedAt: string | null;
    /** Why the last fetch failed, if it did. */
    lastError: string | null;
    lastErrorAt: string | null;
}
export interface InstanceMediaProcessingHealth {
    mediaType: 'image' | 'video' | 'audio' | '3d' | 'document';
    handler: string | null;
    /** True when the type goes to the process-media container and has its address. */
    ok: boolean;
}
export interface InstanceOverview {
    instance: {
        slug: string | null;
        name: string | null;
        hosting: 'dedicated' | 'self-hosted';
        operatorName: string | null;
        apiVersion: string;
    };
    /** Null where the instance is not connected to Nurama. */
    licence: InstanceLicenceDetail | null;
    /** The limits of the instance's plan; null for a limit means none. */
    plan: {
        seats: number | null;
        maxWorkspaces: number | null;
        storageSizeInGB: number | null;
    } | null;
    usage: {
        workspaces: number;
        users: number;
        guests: number;
    };
    health: {
        mediaProcessing: InstanceMediaProcessingHealth[];
        email: {
            provider: string | null;
        };
        relay: {
            connected: boolean;
            push: boolean;
            ai: boolean;
            convos: boolean;
        };
        webPush: boolean;
    };
}
export interface InstanceApprovedEmail {
    id: string;
    /** An address, or a domain such as example.com. */
    value: string;
    type: 'exact' | 'domain';
    /** `admin` when an owner listed it, `invite` when an invitation did. */
    addedBy: string;
    createdAt: string;
}
export interface InstanceOwner {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
    displayName: string | null;
    mfaEnabled: boolean;
    /** `operator`: named in the instance's own settings and cannot be removed in the app. `app`: made an owner by another owner. */
    source: 'licence' | 'operator' | 'app';
}
/** An account that could be made an owner. */
export type InstanceOwnerCandidate = Omit<InstanceOwner, 'source'>;
export interface InstanceOwnerList {
    owners: InstanceOwner[];
    /** Addresses the operator named that no verified account holds yet. */
    awaiting: string[];
}
export interface InstanceAuditEntry {
    id: string;
    actorId: string | null;
    actorEmail: string;
    action: string;
    targetType: string | null;
    targetId: string | null;
    details: Record<string, unknown> | null;
    /** `failure` for something tried and refused, or that did not work. */
    result: 'success' | 'failure';
    /** Why it failed: the error's type. */
    errorMessage: string | null;
    ipAddress: string | null;
    userAgent: string | null;
    createdAt: string;
}
export interface InstanceAuditLogPage {
    results: InstanceAuditEntry[];
    nextCursor: string | null;
}
