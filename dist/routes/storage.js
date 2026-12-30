// --- Method Definitions ---
/**
 * Defines storage-related methods for the NuramaClient.
 * @param {NuramaClient} client - The NuramaClient instance.
 * @returns {object} An object containing the storage-related methods.
 */
export default function createStorageMethods(client) {
    return {
        /**
             * Retrieves storage usage chart data for a specific resource.
             * Requires authentication and permission.
             * @param {ResourceType} resourceType - The type of the resource.
             * @param {string} resourceId - The ID of the resource.
             * @param {GetStorageChartParams} [params] - Optional query parameters for date range and aggregation.
             * @returns {Promise<ChartDataResponse>} An array of chart data entries.
             */
        async getStorageChart(resourceType, resourceId, params) {
            if (!resourceType)
                throw new Error('resourceType is required.');
            if (!resourceId)
                throw new Error('resourceId is required.');
            return client._request({
                method: 'GET',
                endpoint: `/v1/storage/chart/${resourceType}/${resourceId}`,
                params,
                sendJWT: true,
            });
        },
        /**
             * What a workspace's or project's storage is made of, by category.
             * The categories add up to the figure the storage quota is checked against.
             * Requires `canGetWorkspaceStorage` or `canGetProjectStorage` on the resource.
             * @param {'workspace'|'project'} resourceType - Which kind of resource.
             * @param {string} resourceId - The workspace's or project's id.
             * @returns {Promise<StorageBreakdown>} The breakdown.
             */
        async getStorageBreakdown(resourceType, resourceId) {
            if (!resourceType)
                throw new Error('resourceType is required.');
            if (!resourceId)
                throw new Error('resourceId is required.');
            return client._request({
                method: 'GET',
                endpoint: `/v1/storage/breakdown/${resourceType}/${resourceId}`,
                sendJWT: true,
            });
        },
        /**
             * A project's files, largest first unless asked otherwise. Lists the assets the
             * storage breakdown counts. At most 200 come back; `total` and `totalBytes` are of
             * every file matching. Requires permission to read the project's storage.
             * @param {string} projectId - The project's id.
             * @param {StorageFilesParams} [params] - Order, category and how many.
             * @returns {Promise<StorageFiles>} The files.
             */
        async getStorageFiles(projectId, params = {}) {
            if (!projectId)
                throw new Error('projectId is required.');
            return client._request({
                method: 'GET',
                endpoint: `/v1/storage/files/project/${projectId}`,
                params,
                sendJWT: true,
            });
        },
        /**
             * A workspace's files across its projects and outside them, largest first unless asked
             * otherwise. Each says where it is (`place`); `project` narrows the list to one project's
             * or, with `outside`, to those in none. A file in a member chat the reader is not in is
             * `private` and comes without its name. At most 200 come back. Requires permission to
             * read the workspace's storage.
             * @param {string} workspaceId - The workspace's id.
             * @param {WorkspaceStorageFilesParams} [params] - Order, category, project and how many.
             * @returns {Promise<WorkspaceStorageFiles>} The files.
             */
        async getWorkspaceStorageFiles(workspaceId, params = {}) {
            if (!workspaceId)
                throw new Error('workspaceId is required.');
            return client._request({
                method: 'GET',
                endpoint: `/v1/storage/files/workspace/${workspaceId}`,
                params,
                sendJWT: true,
            });
        },
        /**
             * Retrieves the latest storage record for a specific resource.
             * Requires authentication and permission.
             * @param {ResourceType} resourceType - The type of the resource.
             * @param {string} resourceId - The ID of the resource.
             * @returns {Promise<StorageRecord>} The latest storage record for the resource.
             */
        async getStorageRecord(resourceType, resourceId) {
            if (!resourceType)
                throw new Error('resourceType is required.');
            if (!resourceId)
                throw new Error('resourceId is required.');
            return client._request({
                method: 'GET',
                endpoint: `/v1/storage/${resourceType}/${resourceId}`,
                sendJWT: true,
            });
        },
    };
}
//# sourceMappingURL=storage.js.map