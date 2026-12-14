import NuramaClient from '../NuramaClient.js';
import { type InstanceAccess, type InstanceApprovedEmail, type InstanceAuditLogPage, type InstanceLicenceDetail, type InstanceOverview, type InstanceOwner, type InstanceOwnerCandidate, type InstanceOwnerList, type InstanceSettings, type UpdateInstanceSettingsBody } from '@nurama/types';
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
    /** What owners have done, newest first. Pass the last id shown as `before` for the next page. */
    getAuditLog(params?: {
        limit?: number;
        before?: string;
    }): Promise<InstanceAuditLogPage>;
};
//# sourceMappingURL=instance.d.ts.map