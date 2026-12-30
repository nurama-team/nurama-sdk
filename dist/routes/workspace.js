/**
 * Defines workspace-related methods for the NuramaClient.
 * @param {NuramaClient} client - The NuramaClient instance.
 * @returns {object} An object containing the workspace methods.
 */
export default function createWorkspaceMethods(client) {
    // Specify return type more accurately if possible, using WorkspaceMethods interface
    return {
        /**
         * Creates a new workspace.
         * Requires authentication.
         * @param data - Workspace data.
         * @returns {Promise<object>} The created workspace object.
         */
        async createWorkspace(data) {
            return client._request({
                endpoint: '/v1/workspaces',
                method: 'POST',
                body: data,
                sendJWT: true,
            });
        },
        /**
         * Record that the workspace's owner has been through first-run onboarding (create the first project, Getting
         * Started), so it isn't run again. Idempotent. Returns the workspace with `onboardedAt` set.
         * @param {string} workspaceId
         */
        async markOnboarded(workspaceId) {
            return client._request({
                endpoint: `/v1/workspaces/${workspaceId}/onboarded`,
                method: 'POST',
                sendJWT: true,
            });
        },
        /**
         * Retrieves a specific workspace by its ID.
         * Requires authentication.
         * @param {string} workspaceId - The ID of the workspace to retrieve.
         * @returns {Promise<object>} The workspace object.
         */
        async getWorkspace(workspaceId) {
            if (!workspaceId)
                throw new Error('workspaceId is required.');
            return client._request({
                endpoint: `/v1/workspaces/${workspaceId}`,
                method: 'GET',
                sendJWT: true,
            });
        },
        /**
         * Lists all workspaces the authenticated user has access to.
         * Requires authentication.
         * @param {object} [sortParams] - Optional sorting. Keys are field names (`id`, `name`, `createdAt`, `updatedAt`);
         *   values are 1 for ascending or -1 for descending. Sent as `?sort[name]=1&sort[createdAt]=-1`.
         * @returns {Promise<Array<object>>} Workspaces with the caller's `roles` and the workspace `capabilities`.
         */
        async listWorkspaces(sortParams = {}) {
            return client._request({
                endpoint: '/v1/workspaces',
                method: 'GET',
                params: Object.keys(sortParams).length > 0 ? { sort: sortParams } : undefined,
                sendJWT: true,
            });
        },
        /**
         * Request signed URL data to upload a workspace logo.
         * Caller then multipart-uploads the file using the returned `signedUrlData`
         * and calls `client.asset.completeUpload(...)` to finalize.
         *
         * @param {string} fileData.checksum - The MD5 checksum.
         * @param {number} fileData.sizeInMB - The file size in MB.
         * @returns {Promise<object>} Response containing signed URL data and workspace info.
         */
        async createLogo(workspaceId, fileData) {
            if (!workspaceId)
                throw new Error('workspaceId is required.');
            return client._request({
                endpoint: `/v1/workspaces/${workspaceId}/logo`,
                method: 'POST',
                body: fileData,
                sendJWT: true,
            });
        },
        /**
         * Request signed URL data to replace the workspace logo. Same upload
         * shape as `createLogo`; existing logo is replaced once `completeUpload`
         * lands.
         *
         * @param {string} fileData.checksum - The MD5 checksum.
         * @param {number} fileData.sizeInMB - The file size in MB.
         * @returns {Promise<object>} Response containing signed URL data and workspace info.
         */
        async updateLogo(workspaceId, fileData) {
            if (!workspaceId)
                throw new Error('workspaceId is required.');
            return client._request({
                endpoint: `/v1/workspaces/${workspaceId}/logo`,
                method: 'PUT',
                body: fileData,
                sendJWT: true,
            });
        },
        /**
         * Request signed URL data to upload a workspace icon (the small square
         * shown in sidebars and tabs — distinct from the logo).
         *
         * @param {string} fileData.checksum - The MD5 checksum.
         * @param {number} fileData.sizeInMB - The file size in MB.
         * @returns {Promise<object>} Response containing signed URL data and workspace info.
         */
        async createIcon(workspaceId, fileData) {
            if (!workspaceId)
                throw new Error('workspaceId is required.');
            return client._request({
                endpoint: `/v1/workspaces/${workspaceId}/icon`,
                method: 'POST',
                body: fileData,
                sendJWT: true,
            });
        },
        /**
         * Request signed URL data to replace the workspace icon. Same upload
         * shape as `createIcon`.
         *
         * @param {string} fileData.checksum - The MD5 checksum.
         * @param {number} fileData.sizeInMB - The file size in MB.
         * @returns {Promise<object>} Response containing signed URL data and workspace info.
         */
        async updateIcon(workspaceId, fileData) {
            if (!workspaceId)
                throw new Error('workspaceId is required.');
            return client._request({
                endpoint: `/v1/workspaces/${workspaceId}/icon`,
                method: 'PUT',
                body: fileData,
                sendJWT: true,
            });
        },
        /**
         * List the projects inside a workspace that the calling user has
         * access to.
         *
         * @param {string} workspaceId - The ID of the workspace.
         * @returns {Promise<Array<object>>} An array of project objects.
         */
        async listProjects(workspaceId) {
            if (!workspaceId)
                throw new Error('workspaceId is required.');
            return client._request({
                endpoint: `/v1/workspaces/${workspaceId}/projects`,
                method: 'GET',
                sendJWT: true,
            });
        },
        /**
         * Update workspace metadata (name, description, etc.).
         *
         * @param {boolean} [updateData.updateSlug] - Whether to update the slug based on the new name.
         * @returns {Promise<object>} The updated workspace object.
         */
        async updateWorkspace(workspaceId, updateData) {
            if (!workspaceId)
                throw new Error('workspaceId is required.');
            return client._request({
                endpoint: `/v1/workspaces/${workspaceId}`,
                method: 'PUT',
                body: updateData,
                sendJWT: true,
            });
        },
        /**
         * Soft-delete a workspace. All nested resources (projects, chats,
         * assets) become inaccessible; bytes are reclaimed by the cleanup
         * cron.
         *
         * @param {string} workspaceId - The ID of the workspace to delete.
         * @returns {Promise<object>} Object confirming the status change.
         */
        async deleteWorkspace(workspaceId) {
            if (!workspaceId)
                throw new Error('workspaceId is required.');
            return client._request({
                endpoint: `/v1/workspaces/${workspaceId}`,
                method: 'DELETE',
                sendJWT: true,
            });
        },
        /**
         * Toggle a single workspace boolean setting (e.g. an `enableX` feature
         * flag).
         *
         * @param {string} workspaceId - The ID of the workspace.
         * @param {string} settingName - The name of the setting.
         * @param {boolean} value - The new value for the setting.
         * @returns {Promise<object>} The updated workspace object with new settings.
         */
        async updateSetting(workspaceId, settingName, value) {
            if (!workspaceId)
                throw new Error('workspaceId is required.');
            if (!settingName)
                throw new Error('settingName is required.');
            return client._request({
                endpoint: `/v1/workspaces/${workspaceId}/settings/${settingName}`,
                method: 'PUT',
                body: { value },
                sendJWT: true,
            });
        },
        // --- The workspace's own files ---
        // One tree with folders, owned by the workspace. Paths are relative to its
        // root; the requests and answers are those of a project's creator files.
        /**
         * Lists the folders and files at a path in the workspace's files.
         * @param {string} workspaceId - The ID of the workspace.
         * @param {string} [path] - Folder path below the root. Omit for the root.
         * @param {GetItemsAtPathParams} [params] - Filters, sorting and paging.
         */
        async getFiles(workspaceId, path, params) {
            if (!workspaceId)
                throw new Error('workspaceId is required.');
            const segments = (path || '').split('/').filter(Boolean).map(encodeURIComponent);
            return client._request({
                method: 'GET',
                endpoint: `/v1/workspaces/${workspaceId}/files${segments.length ? `/${segments.join('/')}` : ''}`,
                params,
                sendJWT: true,
                // Always read fresh. The tree changes through other routes too (a file
                // or folder renamed by its own id), which do not clear this listing
                // from the cache, and it is re-read to pick up other people's changes.
                bypassCache: true,
            });
        },
        /**
         * Creates a workspace-owned asset for each file and returns its upload links.
         * @param {string} workspaceId - The ID of the workspace.
         * @param {ProjectFileUploadBody} fileUploadBody - The files, and the folder they go to.
         */
        async createFiles(workspaceId, fileUploadBody) {
            if (!workspaceId)
                throw new Error('workspaceId is required.');
            return client._request({
                method: 'POST',
                endpoint: `/v1/workspaces/${workspaceId}/files`,
                body: fileUploadBody,
                sendJWT: true,
            });
        },
        /** Creates a folder in the workspace's files. */
        async createFilesFolder(workspaceId, folderData) {
            if (!workspaceId)
                throw new Error('workspaceId is required.');
            return client._request({
                method: 'POST',
                endpoint: `/v1/workspaces/${workspaceId}/files/create-folder`,
                body: folderData,
                sendJWT: true,
            });
        },
        /** Moves files and folders to another folder of the workspace's files. */
        async moveFiles(workspaceId, moveData) {
            if (!workspaceId)
                throw new Error('workspaceId is required.');
            return client._request({
                method: 'PUT',
                endpoint: `/v1/workspaces/${workspaceId}/files/move`,
                body: moveData,
                sendJWT: true,
            });
        },
        /**
         * Sends workspace files and folders to a project of the workspace. Nothing
         * is copied: the project's creator files get a reference to each file.
         * `destinationPath` is a folder below the project's creator files; leave it
         * out for the top folder.
         */
        async sendFilesToProject(workspaceId, sendData) {
            if (!workspaceId)
                throw new Error('workspaceId is required.');
            return client._request({
                method: 'POST',
                endpoint: `/v1/workspaces/${workspaceId}/files/send-to-project`,
                body: sendData,
                sendJWT: true,
            });
        },
        /** Asks what deleting these paths would reach, without deleting anything. */
        async previewDeleteFiles(workspaceId, deleteData) {
            if (!workspaceId)
                throw new Error('workspaceId is required.');
            return client._request({
                method: 'POST',
                endpoint: `/v1/workspaces/${workspaceId}/files/delete-preview`,
                body: deleteData,
                sendJWT: true,
            });
        },
        /** Deletes files and folders from the workspace's files, wherever they are used. */
        async deleteFiles(workspaceId, deleteData) {
            if (!workspaceId)
                throw new Error('workspaceId is required.');
            return client._request({
                method: 'PUT',
                endpoint: `/v1/workspaces/${workspaceId}/files/delete`,
                body: deleteData,
                sendJWT: true,
            });
        },
        /**
         * What pruning the originals of a selection of the workspace's assets would do,
         * without doing it. The assets may be in any of its projects or in none.
         * Needs `canPruneAsset` on the workspace.
         */
        async previewPruneOriginals(workspaceId, selection) {
            if (!workspaceId)
                throw new Error('workspaceId is required.');
            return client._request({
                method: 'POST',
                endpoint: `/v1/workspaces/${workspaceId}/original-pruning/preview`,
                body: selection,
                sendJWT: true,
            });
        },
        /** Requests prunes for every asset in the selection that can be pruned. Needs `canPruneAsset` on the workspace. */
        async pruneOriginals(workspaceId, selection) {
            if (!workspaceId)
                throw new Error('workspaceId is required.');
            return client._request({
                method: 'POST',
                endpoint: `/v1/workspaces/${workspaceId}/original-pruning/prune`,
                body: selection,
                sendJWT: true,
            });
        },
        /** Cancels every waiting prune in the selection. Needs `canPruneAsset` on the workspace. */
        async cancelPruneOriginals(workspaceId, selection) {
            if (!workspaceId)
                throw new Error('workspaceId is required.');
            return client._request({
                method: 'POST',
                endpoint: `/v1/workspaces/${workspaceId}/original-pruning/cancel`,
                body: selection,
                sendJWT: true,
            });
        },
    };
}
//# sourceMappingURL=workspace.js.map