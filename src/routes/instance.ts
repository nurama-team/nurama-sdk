import NuramaClient from '../NuramaClient.js';
import {
  type InstanceAccess,
  type InstanceApprovedEmail,
  type InstanceAuditLogPage,
  type InstanceLicenceDetail,
  type InstanceOverview,
  type InstanceOwner,
  type InstanceOwnerCandidate,
  type InstanceOwnerList,
  type InstanceSettings,
  type UpdateInstanceSettingsBody,
} from '@nurama/types';

/**
 * Running a dedicated or self-hosted instance. Everything except `getAccess`
 * is for an owner of the instance with two-factor authentication on, in their
 * own session; an API key or a connected app is refused. On Nurama Prime these
 * answer 404.
 * @param {NuramaClient} client - The NuramaClient instance.
 */
export default function createInstanceMethods(client: NuramaClient) {
  return {
    /** Whether the signed-in person owns this instance. Always `owner: false` on Nurama Prime. */
    async getAccess(): Promise<InstanceAccess> {
      return client._request<InstanceAccess>({ method: 'GET', endpoint: '/v1/instance/access', sendJWT: true });
    },

    /** What the instance is, its licence, plan, usage and health. */
    async getOverview(): Promise<InstanceOverview> {
      return client._request<InstanceOverview>({ method: 'GET', endpoint: '/v1/instance/overview', sendJWT: true });
    },

    /** Fetches the instance's licence from Nurama now. Rejects when it could not be fetched. */
    async refreshLicence(): Promise<{ licence: InstanceLicenceDetail | null }> {
      return client._request<{ licence: InstanceLicenceDetail | null }>({
        method: 'POST',
        endpoint: '/v1/instance/licence/refresh',
        sendJWT: true,
      });
    },

    async getSettings(): Promise<InstanceSettings> {
      return client._request<InstanceSettings>({ method: 'GET', endpoint: '/v1/instance/settings', sendJWT: true });
    },

    async updateSettings(body: UpdateInstanceSettingsBody): Promise<InstanceSettings> {
      return client._request<InstanceSettings>({
        method: 'PATCH',
        endpoint: '/v1/instance/settings',
        body,
        sendJWT: true,
      });
    },

    /** The addresses and domains that may register while registration is `approved`. */
    async getApprovedEmails(): Promise<{ results: InstanceApprovedEmail[] }> {
      return client._request<{ results: InstanceApprovedEmail[] }>({
        method: 'GET',
        endpoint: '/v1/instance/approved-emails',
        sendJWT: true,
      });
    },

    /** Adds an address, or a domain such as example.com. */
    async addApprovedEmail(value: string): Promise<InstanceApprovedEmail> {
      return client._request<InstanceApprovedEmail>({
        method: 'POST',
        endpoint: '/v1/instance/approved-emails',
        body: { value },
        sendJWT: true,
      });
    },

    async removeApprovedEmail(approvedEmailId: string): Promise<void> {
      return client._request<void>({
        method: 'DELETE',
        endpoint: `/v1/instance/approved-emails/${approvedEmailId}`,
        sendJWT: true,
      });
    },

    async getOwners(): Promise<InstanceOwnerList> {
      return client._request<InstanceOwnerList>({ method: 'GET', endpoint: '/v1/instance/owners', sendJWT: true });
    },

    /** Accounts that could be made an owner: active people who are not one already. */
    async getOwnerCandidates(params?: { search?: string; limit?: number }): Promise<{ results: InstanceOwnerCandidate[] }> {
      return client._request<{ results: InstanceOwnerCandidate[] }>({
        method: 'GET',
        endpoint: '/v1/instance/owners/candidates',
        params,
        sendJWT: true,
      });
    },

    /** Makes the account with this email an owner. The account must already exist. */
    async addOwner(email: string): Promise<InstanceOwner> {
      return client._request<InstanceOwner>({
        method: 'POST',
        endpoint: '/v1/instance/owners',
        body: { email },
        sendJWT: true,
      });
    },

    /** Refused for an owner the operator named, and for the last owner. */
    async removeOwner(userId: string): Promise<void> {
      return client._request<void>({ method: 'DELETE', endpoint: `/v1/instance/owners/${userId}`, sendJWT: true });
    },

    /** What owners have done, newest first. Pass the last id shown as `before` for the next page. */
    async getAuditLog(params?: { limit?: number; before?: string }): Promise<InstanceAuditLogPage> {
      return client._request<InstanceAuditLogPage>({
        method: 'GET',
        endpoint: '/v1/instance/audit-log',
        params,
        sendJWT: true,
      });
    },
  };
}
