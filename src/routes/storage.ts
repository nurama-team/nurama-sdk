import NuramaClient from '../NuramaClient.js';

// --- Resource Type Enum ---
export type ResourceType = 'user' | 'workspace' | 'project' | 'chat' | 'asset';

// --- Query Parameter Interfaces ---
export interface GetStorageChartParams {
    startDate?: number; // Unix timestamp (ms) or similar number format expected by backend
    endDate?: number;   // Unix timestamp (ms) or similar number format expected by backend
    aggregationPeriod?: 'year' | 'month' | 'week' | 'day';
}

// --- Response Interfaces ---
export interface ChartDataEntry {
    period: string; // e.g., "YYYY-MM-DD", "YYYY-W##", "YYYY-MM", "YYYY"
    averageSizeInBytes: number;
}

export type ChartDataResponse = ChartDataEntry[];

export interface StorageRecord {
    resourceId: string;
    resourceType: ResourceType;
    sizeInBytes: number;
    id: string; // The ID of the storage record itself
}

/** One kind of thing using storage. */
export type StorageBreakdownCategoryKey =
    | 'video'
    | 'audio'
    | 'image'
    | 'document'
    | '3d'
    | 'file'
    | 'convoRecording'
    | 'attachment'
    | 'temporary'
    | 'branding'
    | 'other';

export interface StorageBreakdownCategory {
    key: StorageBreakdownCategoryKey;
    count: number;
    bytes: number;
    /** The part that is original files: what pruning would free. */
    originalBytes: number;
    /** The rest: streams, previews, thumbnails. */
    processedBytes: number;
}

export interface StorageBreakdownProject {
    id: string;
    name: string | null;
    slug: string | null;
    status: string | null;
    count: number;
    bytes: number;
}

/** What a workspace's or project's storage is made of. The categories add up to `totalBytes`. */
export interface StorageBreakdown {
    resourceType: 'workspace' | 'project';
    resourceId: string;
    totalBytes: number;
    /** Largest first; a category with nothing in it is left out. */
    categories: StorageBreakdownCategory[];
    /** Workspace only: the projects holding the most, largest first. */
    projects?: StorageBreakdownProject[];
    /** Workspace only: every project beyond those listed, as one figure. */
    otherProjects?: { projects: number; count: number; bytes: number };
    /** Workspace only: storage in no project, such as Team Chat attachments and recordings. */
    outsideProjects?: { count: number; bytes: number };
}

export type StorageFilesSort = 'size' | 'original' | 'processed' | 'newest' | 'oldest';

/** What can be said of a file's original: `stored` is stored and free to prune; `none` is a file with no separate original. */
export type StorageFilesOriginal = 'stored' | 'protected' | 'pruning' | 'restoring' | 'pruned' | 'none';

export interface StorageFilesParams {
    /** `size` (default) is everything stored for a file; `original` is what pruning would free. */
    sort?: StorageFilesSort;
    /** Only files of this category, as the breakdown names them. */
    category?: string;
    /** Only files whose original is in this state. */
    original?: StorageFilesOriginal;
    /** How many to return: 50 unless given, 200 at most. */
    limit?: number;
}

export interface StorageFile {
    id: string;
    name: string;
    /** As in the breakdown: `video`, `image`, `attachment`, `convoRecording`… */
    category: string;
    mediaType: string;
    bytes: number;
    /** The original file, where it is still stored: what pruning would free. */
    originalBytes: number;
    processedBytes: number;
    /** `stored`, `pruneRequested`, `pruning`, `pruned` or `restoring`. */
    originalState: string;
    /** Protected from pruning. */
    keepOriginal: boolean;
    visibility: string[];
    /** The folders the file is in; null at the top level or with no address. */
    folder: string | null;
    /** The file's active thumbnails, custom ones included, as the asset holds them. */
    thumbnails: Array<{
        id?: string;
        functionType: 'thumbnail' | 'customThumbnail';
        status?: string;
        keyPath: string;
        sizeInBytes?: number;
        meta?: Record<string, unknown> | null;
    }>;
    createdAt: string;
    creator: { id: string; name: string | null } | null;
}

/** A project's files in the order asked for. `total` and `totalBytes` are of every file matching. */
export interface StorageFiles {
    resourceType: 'project';
    resourceId: string;
    sort: StorageFilesSort;
    category: string | null;
    original: StorageFilesOriginal | null;
    total: number;
    totalBytes: number;
    files: StorageFile[];
}

/** Where a workspace's file is: a project, a Team Chat (`chat`), a member chat, or the workspace itself. */
export interface StorageFilePlace {
    kind: 'project' | 'chat' | 'memberChat' | 'workspace';
    /** The project's or Team Chat's id; null otherwise. */
    id: string | null;
    name: string | null;
    /** In a member chat the reader is not in: its name, pictures, folder and uploader are withheld. */
    private: boolean;
}

export interface WorkspaceStorageFilesParams extends StorageFilesParams {
    /** Only one project's files (its id), or `outside` for those in no project. */
    project?: string;
}

export interface WorkspaceStorageFile extends Omit<StorageFile, 'name'> {
    /** Null for a file marked `private`. */
    name: string | null;
    place: StorageFilePlace;
}

/** A workspace's files in the order asked for. `total` and `totalBytes` are of every file matching. */
export interface WorkspaceStorageFiles extends Omit<StorageFiles, 'resourceType' | 'files'> {
    resourceType: 'workspace';
    project: string | null;
    files: WorkspaceStorageFile[];
}

// --- Method Definitions ---

/**
 * Defines storage-related methods for the NuramaClient.
 * @param {NuramaClient} client - The NuramaClient instance.
 * @returns {object} An object containing the storage-related methods.
 */
export default function createStorageMethods(client: NuramaClient) {
  return {
    /**
         * Retrieves storage usage chart data for a specific resource.
         * Requires authentication and permission.
         * @param {ResourceType} resourceType - The type of the resource.
         * @param {string} resourceId - The ID of the resource.
         * @param {GetStorageChartParams} [params] - Optional query parameters for date range and aggregation.
         * @returns {Promise<ChartDataResponse>} An array of chart data entries.
         */
    async getStorageChart(
      resourceType: ResourceType,
      resourceId: string,
      params?: GetStorageChartParams
    ): Promise<ChartDataResponse> {
      if (!resourceType) throw new Error('resourceType is required.');
      if (!resourceId) throw new Error('resourceId is required.');
      return client._request<ChartDataResponse>({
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
    async getStorageBreakdown(
      resourceType: 'workspace' | 'project',
      resourceId: string
    ): Promise<StorageBreakdown> {
      if (!resourceType) throw new Error('resourceType is required.');
      if (!resourceId) throw new Error('resourceId is required.');
      return client._request<StorageBreakdown>({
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
    async getStorageFiles(projectId: string, params: StorageFilesParams = {}): Promise<StorageFiles> {
      if (!projectId) throw new Error('projectId is required.');
      return client._request<StorageFiles>({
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
    async getWorkspaceStorageFiles(workspaceId: string, params: WorkspaceStorageFilesParams = {}): Promise<WorkspaceStorageFiles> {
      if (!workspaceId) throw new Error('workspaceId is required.');
      return client._request<WorkspaceStorageFiles>({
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
    async getStorageRecord(
      resourceType: ResourceType,
      resourceId: string
    ): Promise<StorageRecord> {
      if (!resourceType) throw new Error('resourceType is required.');
      if (!resourceId) throw new Error('resourceId is required.');
      return client._request<StorageRecord>({
        method: 'GET',
        endpoint: `/v1/storage/${resourceType}/${resourceId}`,
        sendJWT: true,
      });
    },
  };
}

// --- Export Method Type ---
export type StorageMethods = ReturnType<typeof createStorageMethods>; 