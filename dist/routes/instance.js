/**
 * Running a dedicated or self-hosted instance. Everything except `getAccess`
 * is for an owner of the instance with two-factor authentication on, in their
 * own session; an API key or a connected app is refused. On Nurama Prime these
 * answer 404.
 * @param {NuramaClient} client - The NuramaClient instance.
 */
export default function createInstanceMethods(client) {
    return {
        /** Whether the signed-in person owns this instance. Always `owner: false` on Nurama Prime. */
        async getAccess() {
            return client._request({ method: 'GET', endpoint: '/v1/instance/access', sendJWT: true });
        },
        /** What the instance is, its licence, plan, usage and health. */
        async getOverview() {
            return client._request({ method: 'GET', endpoint: '/v1/instance/overview', sendJWT: true });
        },
        /** Fetches the instance's licence from Nurama now. Rejects when it could not be fetched. */
        async refreshLicence() {
            return client._request({
                method: 'POST',
                endpoint: '/v1/instance/licence/refresh',
                sendJWT: true,
            });
        },
        async getSettings() {
            return client._request({ method: 'GET', endpoint: '/v1/instance/settings', sendJWT: true });
        },
        async updateSettings(body) {
            return client._request({
                method: 'PATCH',
                endpoint: '/v1/instance/settings',
                body,
                sendJWT: true,
            });
        },
        /** The addresses and domains that may register while registration is `approved`. */
        async getApprovedEmails() {
            return client._request({
                method: 'GET',
                endpoint: '/v1/instance/approved-emails',
                sendJWT: true,
            });
        },
        /** Adds an address, or a domain such as example.com. */
        async addApprovedEmail(value) {
            return client._request({
                method: 'POST',
                endpoint: '/v1/instance/approved-emails',
                body: { value },
                sendJWT: true,
            });
        },
        async removeApprovedEmail(approvedEmailId) {
            return client._request({
                method: 'DELETE',
                endpoint: `/v1/instance/approved-emails/${approvedEmailId}`,
                sendJWT: true,
            });
        },
        async getOwners() {
            return client._request({ method: 'GET', endpoint: '/v1/instance/owners', sendJWT: true });
        },
        /** Accounts that could be made an owner: active people who are not one already. */
        async getOwnerCandidates(params) {
            return client._request({
                method: 'GET',
                endpoint: '/v1/instance/owners/candidates',
                params,
                sendJWT: true,
            });
        },
        /** Makes the account with this email an owner. The account must already exist. */
        async addOwner(email) {
            return client._request({
                method: 'POST',
                endpoint: '/v1/instance/owners',
                body: { email },
                sendJWT: true,
            });
        },
        /** Refused for an owner the operator named, and for the last owner. */
        async removeOwner(userId) {
            return client._request({ method: 'DELETE', endpoint: `/v1/instance/owners/${userId}`, sendJWT: true });
        },
        /** What owners have done, newest first. Pass the last id shown as `before` for the next page. */
        async getAuditLog(params) {
            return client._request({
                method: 'GET',
                endpoint: '/v1/instance/audit-log',
                params,
                sendJWT: true,
            });
        },
    };
}
//# sourceMappingURL=instance.js.map