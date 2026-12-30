import NuramaClient from '../NuramaClient.js';
import { type InstanceAccess, type InstanceApprovedEmail, type InstanceAuditLogPage, type InstanceLicenceDetail, type InstanceOverview, type InstanceOwner, type InstanceStorage, type InstanceOwnerCandidate, type InstanceOwnerList, type InstancePage, type InstanceUser, type InstanceUserDetail, type InstanceUserListParams, type InstanceWorkspace, type InstanceWorkspaceListParams, type InstanceSettings, type UpdateInstanceSettingsBody } from '@nurama/types';
/**
 * Running a dedicated or self-hosted instance. Everything except `getAccess`
 * is for an owner of the instance with two-factor authentication on, in their
 * own session; an API key or a connected app is refused. On Nurama Prime these
 * answer 404.
 * @param {NuramaClient} client - The NuramaClient instance.
 */
export default function createInstanceMethods(client: NuramaClient): {
    /** Whether the signed-in person owns this instance. Always `owner: false` on Nurama Prime. */
    getAccess(): Promise<InstanceAccess>;
    /** What the instance is, its licence, plan, usage and health. */
    getOverview(): Promise<InstanceOverview>;
    /** What the instance's storage is made of, the workspaces holding the most, and what each bucket should hold. No file is named. */
    getStorage(): Promise<InstanceStorage>;
    /** Fetches the instance's licence from Nurama now. Rejects when it could not be fetched. */
    refreshLicence(): Promise<{
        licence: InstanceLicenceDetail | null;
    }>;
    getSettings(): Promise<InstanceSettings>;
    updateSettings(body: UpdateInstanceSettingsBody): Promise<InstanceSettings>;
    /** The addresses and domains that may register while registration is `approved`. */
    getApprovedEmails(): Promise<{
        results: InstanceApprovedEmail[];
    }>;
    /** Adds an address, or a domain such as example.com. */
    addApprovedEmail(value: string): Promise<InstanceApprovedEmail>;
    removeApprovedEmail(approvedEmailId: string): Promise<void>;
    getOwners(): Promise<InstanceOwnerList>;
    /** Accounts that could be made an owner: active people who are not one already. */
    getOwnerCandidates(params?: {
        search?: string;
        limit?: number;
    }): Promise<{
        results: InstanceOwnerCandidate[];
    }>;
    /** Makes the account with this email an owner. The account must already exist. */
    addOwner(email: string): Promise<InstanceOwner>;
    /** Refused for an owner the operator named, and for the last owner. */
    removeOwner(userId: string): Promise<void>;
    /** The people with an account on the instance, newest first. Bots are left out. */
    getUsers(params?: InstanceUserListParams): Promise<InstancePage<InstanceUser>>;
    /** One account, with the workspaces and projects it belongs to. */
    getUser(userId: string): Promise<InstanceUserDetail>;
    /** Signs the account out everywhere and stops it signing in. Refused for your own account and for an owner. */
    lockUser(userId: string): Promise<InstanceUser>;
    unlockUser(userId: string): Promise<InstanceUser>;
    /** Clears the account's two-factor authentication so it can be set up again. Refused for your own account. */
    resetUserMfa(userId: string): Promise<InstanceUser>;
    /** Signs the account out on every device; it can sign in again at once. Refused for your own account. */
    signOutUser(userId: string): Promise<InstanceUser>;
    /** Sends the account's verification email again. Refused once the address is verified. */
    resendUserVerification(userId: string): Promise<InstanceUser>;
    /** The workspaces on the instance, with owners, counts and size. */
    getWorkspaces(params?: InstanceWorkspaceListParams): Promise<InstancePage<InstanceWorkspace>>;
    /** What owners have done, newest first. Pass the last id shown as `before` for the next page. */
    getAuditLog(params?: {
        limit?: number;
        before?: string;
    }): Promise<InstanceAuditLogPage>;
};
//# sourceMappingURL=instance.d.ts.map