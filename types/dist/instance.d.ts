/**
 * Running a dedicated or self-hosted instance, from the web app's Instance
 * page. For the instance's owners; none of this exists on Nurama Prime.
 */
/** Whether the signed-in person owns this instance. `mfaEnabled` is null for anyone who does not. */
export interface InstanceAccess {
    owner: boolean;
    mfaEnabled: boolean | null;
    /** This person must set up two-factor authentication before they can use the instance. */
    mfaSetupRequired?: boolean;
    /** Adding a passkey meets that requirement too. */
    passkeysCountAsMfa?: boolean;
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
    /** Who runs the instance, and its support and legal links. Null where none is set. */
    operator: InstanceOperatorSettings;
    signIn: {
        /** Days a sign-in lasts without being used. */
        idleDays: number;
        /** Days after signing in when a person must sign in again whatever their use; null for never. */
        maxDays: number | null;
    };
    security: {
        /** Everyone with an account must have two-factor authentication on to use the instance. */
        requireMfa: boolean;
        /** A passkey on the account meets that requirement too. */
        passkeysCountAsMfa: boolean;
    };
    /** Finished features the owners have switched on or off for everyone here. One nobody has set is absent. */
    features: Partial<Record<InstanceFeatureSwitch, boolean>>;
    /** Switches the instance's licence withholds: off, and the owners cannot turn them on. */
    withheldFeatures: InstanceFeatureSwitch[];
}
export type InstanceFeatureSwitch = 'mediaPresenter' | 'convoRecording' | 'modelPins' | 'documentAnnotations';
export interface InstanceOperatorSettings {
    name: string | null;
    supportEmail: string | null;
    supportUrl: string | null;
    termsUrl: string | null;
    privacyUrl: string | null;
}
export interface UpdateInstanceSettingsBody {
    /** An empty value puts a field back to what the instance's environment says. */
    operator?: Partial<InstanceOperatorSettings>;
    registration?: InstanceSettings['registration'];
    signIn?: Partial<InstanceSettings['signIn']>;
    security?: Partial<InstanceSettings['security']>;
    /** Null puts a switch back to what the web app was built with. */
    features?: Partial<Record<InstanceFeatureSwitch, boolean | null>>;
}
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
/** A number of stored files and their size in bytes. */
export interface StorageAuditFigure {
    objects: number;
    bytes: number;
}
/** What the database believes one storage bucket holds, by where each file stands. */
export interface StorageAuditBucket {
    /** Files of active assets. */
    active: StorageAuditFigure;
    /** Files of assets still uploading or processing. */
    inProgress: StorageAuditFigure;
    /** Originals asked to be pruned and not yet removed. */
    pruning: StorageAuditFigure;
    /** Files of deleted assets the cleanup pass has not removed yet. */
    awaitingCleanup: StorageAuditFigure;
    /** Media bucket only: temporary files. */
    temporary?: StorageAuditFigure;
    /** Originals bucket only: convo recordings and transcripts kept with their convo, not as assets. */
    convoArtifacts?: StorageAuditFigure;
    /** The sum: what the storage provider should report for the bucket. */
    expected: StorageAuditFigure;
}
/** What the database believes is in storage, to hold against what the storage provider reports. */
export interface StorageAudit {
    /** Both buckets are one: the two figures are parts of a single total. */
    singleBucket: boolean;
    buckets: {
        original: StorageAuditBucket;
        media: StorageAuditBucket;
    };
    /** Active assets whose own size is not the sum of their files, and by how much in all. */
    sizeMismatches: {
        assets: number;
        bytes: number;
    };
}
export interface InstanceStorageCategory {
    key: string;
    count: number;
    bytes: number;
    originalBytes: number;
    processedBytes: number;
}
/** What an instance's storage is made of, the workspaces holding the most, and the bucket figures. */
export interface InstanceStorage {
    resourceType: 'instance';
    totalBytes: number;
    /** Largest first. */
    categories: InstanceStorageCategory[];
    /** The 50 workspaces holding the most, largest first. */
    workspaces: Array<{
        id: string;
        name: string | null;
        slug: string | null;
        status: string | null;
        count: number;
        bytes: number;
    }>;
    /** Every workspace beyond those listed, as one figure. */
    otherWorkspaces: {
        workspaces: number;
        count: number;
        bytes: number;
    };
    /** Storage in no workspace. */
    outsideWorkspaces: {
        count: number;
        bytes: number;
    };
    audit: StorageAudit;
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
/** A page of a list on the Instance page. */
export interface InstancePage<T> {
    results: T[];
    page: number;
    limit: number;
    totalPages: number;
    totalResults: number;
}
/** A person's account on the instance, as its owners see it. */
export interface InstanceUser {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
    displayName: string | null;
    /** `locked` when an owner has locked it; it cannot sign in. */
    status: 'active' | 'locked' | 'disabled' | string;
    accountType: 'standard' | 'guest';
    emailVerified: boolean;
    twoFactorOn: boolean;
    /** Whether the account is an owner of the instance. */
    owner: boolean;
    workspaceCount: number;
    lastSeen: string | null;
    createdAt: string;
}
export interface InstanceUserMembership {
    resourceType: 'workspace' | 'project';
    resourceId: string;
    resourceName: string | null;
    resourceStatus: string | null;
    /** The workspace itself, or the one a project is in. */
    workspaceId: string | null;
    roles: string[];
}
export interface InstanceUserDetail extends InstanceUser {
    memberships: InstanceUserMembership[];
}
export interface InstanceUserListParams {
    search?: string;
    status?: 'active' | 'locked' | 'disabled';
    accountType?: 'standard' | 'guest';
    page?: number;
    limit?: number;
}
/** A workspace on the instance, as its owners see it: what exists, never what is in it. */
export interface InstanceWorkspace {
    id: string;
    name: string;
    slug: string;
    status: string;
    createdAt: string;
    owners: Array<Pick<InstanceUser, 'id' | 'email' | 'firstName' | 'lastName' | 'displayName'>>;
    memberCount: number;
    projectCount: number;
    sizeInBytes: number;
}
export interface InstanceWorkspaceListParams {
    search?: string;
    status?: 'active' | 'pendingDelete' | 'deleted';
    page?: number;
    limit?: number;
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
