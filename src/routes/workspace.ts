import NuramaClient from '../NuramaClient.js';
import {
  type AssetPruneCancelResult,
  type AssetPrunePreview,
  type AssetPruneRequestResult,
  type DeleteImpact,
} from '@nurama/types';
import {
  type CreateFolderData,
  type DeleteItemsData,
  type FolderResponse,
  type GetItemsAtPathParams,
  type MoveItemsData,
  type MoveItemsResult,
  type PaginatedResponse,
  type ProjectFileUploadBody,
} from './project.js';

// Define specific types for workspace requests/responses if desired
export interface CreateWorkspaceData {
    name: string;
    description?: string;
    /** One of the approved colours (`Config.colors.approvedColors`). */
    color?: string;
    /** `try`: only on the free Try plan (once per account); refused with `tryNotAvailable` otherwise. */
    plan?: 'try';
}

export interface UpdateWorkspaceData {
    name?: string;
    description?: string;
    updateSlug?: boolean;
}

export interface FileData { 
    name: string;
    checksum: string;
    sizeInMB: number;
}

export interface SortParams {
    [key: string]: 1 | -1;
}

/**
 * Defines workspace-related methods for the NuramaClient.
 * @param {NuramaClient} client - The NuramaClient instance.
 * @returns {object} An object containing the workspace methods.
 */
export default function createWorkspaceMethods(client: NuramaClient) {
  // Specify return type more accurately if possible, using WorkspaceMethods interface
  return {
    /**
     * Creates a new workspace.
     * Requires authentication.
     * @param data - Workspace data.
     * @returns {Promise<object>} The created workspace object.
     */
    async createWorkspace(data: CreateWorkspaceData): Promise<any> {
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
    async markOnboarded(workspaceId: string): Promise<any> {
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
    async getWorkspace(workspaceId: string): Promise<any> {
      if (!workspaceId) throw new Error('workspaceId is required.');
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
    async listWorkspaces(sortParams: SortParams = {}): Promise<any[]> {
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
    async createLogo(workspaceId: string, fileData: FileData): Promise<any> {
      if (!workspaceId) throw new Error('workspaceId is required.');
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
    async updateLogo(workspaceId: string, fileData: FileData): Promise<any> {
      if (!workspaceId) throw new Error('workspaceId is required.');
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
    async createIcon(workspaceId: string, fileData: FileData): Promise<any> {
      if (!workspaceId) throw new Error('workspaceId is required.');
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
    async updateIcon(workspaceId: string, fileData: FileData): Promise<any> {
      if (!workspaceId) throw new Error('workspaceId is required.');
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
    async listProjects(workspaceId: string): Promise<any[]> {
      if (!workspaceId) throw new Error('workspaceId is required.');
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
    async updateWorkspace(workspaceId: string, updateData: UpdateWorkspaceData): Promise<any> {
      if (!workspaceId) throw new Error('workspaceId is required.');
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
    async deleteWorkspace(workspaceId: string): Promise<any> {
      if (!workspaceId) throw new Error('workspaceId is required.');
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
    async updateSetting(workspaceId: string, settingName: string, value: boolean): Promise<any> {
      if (!workspaceId) throw new Error('workspaceId is required.');
      if (!settingName) throw new Error('settingName is required.');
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
    async getFiles(workspaceId: string, path?: string, params?: GetItemsAtPathParams): Promise<PaginatedResponse<any>> {
      if (!workspaceId) throw new Error('workspaceId is required.');
      const segments = (path || '').split('/').filter(Boolean).map(encodeURIComponent);
      return client._request<PaginatedResponse<any>>({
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
    async createFiles(workspaceId: string, fileUploadBody: ProjectFileUploadBody): Promise<any[]> {
      if (!workspaceId) throw new Error('workspaceId is required.');
      return client._request<any[]>({
        method: 'POST',
        endpoint: `/v1/workspaces/${workspaceId}/files`,
        body: fileUploadBody,
        sendJWT: true,
      });
    },

    /** Creates a folder in the workspace's files. */
    async createFilesFolder(workspaceId: string, folderData: CreateFolderData): Promise<FolderResponse> {
      if (!workspaceId) throw new Error('workspaceId is required.');
      return client._request<FolderResponse>({
        method: 'POST',
        endpoint: `/v1/workspaces/${workspaceId}/files/create-folder`,
        body: folderData,
        sendJWT: true,
      });
    },

    /** Moves files and folders to another folder of the workspace's files. */
    async moveFiles(workspaceId: string, moveData: MoveItemsData): Promise<MoveItemsResult> {
      if (!workspaceId) throw new Error('workspaceId is required.');
      return client._request<MoveItemsResult>({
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
    async sendFilesToProject(
      workspaceId: string,
      sendData: { itemPaths: string[]; projectId: string; destinationPath?: string },
    ): Promise<{ count: number }> {
      if (!workspaceId) throw new Error('workspaceId is required.');
      return client._request<{ count: number }>({
        method: 'POST',
        endpoint: `/v1/workspaces/${workspaceId}/files/send-to-project`,
        body: sendData,
        sendJWT: true,
      });
    },

    /** Asks what deleting these paths would reach, without deleting anything. */
    async previewDeleteFiles(workspaceId: string, deleteData: DeleteItemsData): Promise<DeleteImpact> {
      if (!workspaceId) throw new Error('workspaceId is required.');
      return client._request<DeleteImpact>({
        method: 'POST',
        endpoint: `/v1/workspaces/${workspaceId}/files/delete-preview`,
        body: deleteData,
        sendJWT: true,
      });
    },

    /** Deletes files and folders from the workspace's files, wherever they are used. */
    async deleteFiles(workspaceId: string, deleteData: DeleteItemsData): Promise<{ count: number }> {
      if (!workspaceId) throw new Error('workspaceId is required.');
      return client._request<{ count: number }>({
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
    async previewPruneOriginals(workspaceId: string, selection: { assetIds: string[] }): Promise<AssetPrunePreview> {
      if (!workspaceId) throw new Error('workspaceId is required.');
      return client._request<AssetPrunePreview>({
        method: 'POST',
        endpoint: `/v1/workspaces/${workspaceId}/original-pruning/preview`,
        body: selection,
        sendJWT: true,
      });
    },

    /** Requests prunes for every asset in the selection that can be pruned. Needs `canPruneAsset` on the workspace. */
    async pruneOriginals(workspaceId: string, selection: { assetIds: string[] }): Promise<AssetPruneRequestResult> {
      if (!workspaceId) throw new Error('workspaceId is required.');
      return client._request<AssetPruneRequestResult>({
        method: 'POST',
        endpoint: `/v1/workspaces/${workspaceId}/original-pruning/prune`,
        body: selection,
        sendJWT: true,
      });
    },

    /** Cancels every waiting prune in the selection. Needs `canPruneAsset` on the workspace. */
    async cancelPruneOriginals(workspaceId: string, selection: { assetIds: string[] }): Promise<AssetPruneCancelResult> {
      if (!workspaceId) throw new Error('workspaceId is required.');
      return client._request<AssetPruneCancelResult>({
        method: 'POST',
        endpoint: `/v1/workspaces/${workspaceId}/original-pruning/cancel`,
        body: selection,
        sendJWT: true,
      });
    },

  };
}