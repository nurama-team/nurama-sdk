import NuramaClient from '../NuramaClient.js';
import {
  type AddCanvasLayoutAssetsData,
  type AddCanvasLayoutAssetsResponse,
  type CanvasLayout,
  type CanvasLayoutOp,
  type CanvasLayoutOpsResponse,
  type CanvasLayoutResponse,
  type CanvasLayoutSettings,
  type CanvasLayoutSide,
  type CursorPaginatedResult,
  type FileSystem,
  type PaginatedResult,
  type RemoveCanvasLayoutItemsResponse,
} from '@nurama/types';

/** A page of a canvas's assets: the asset listing's own shape. */
export type CanvasLayoutAssetsResponse = (PaginatedResult | CursorPaginatedResult) & {
  results: FileSystem[];
};

/** Filters for a canvas's asset listing; the asset listing's own. */
export interface CanvasLayoutAssetsParams {
  nameSearch?: string;
  mediaTypes?: string[];
  resourceTags?: string[];
}

export interface UpdateCanvasLayoutData {
  name?: string | null;
  settings?: CanvasLayoutSettings;
}

/**
 * Canvas Layout methods: a project side's shared board (the Creator Canvas and
 * the Reviewer Canvas).
 * @param {NuramaClient} client - The NuramaClient instance.
 * @returns {object} An object containing the canvas layout methods.
 */
export default function createCanvasLayoutMethods(client: NuramaClient) {
  return {
    /**
     * Opens a project side's canvas, creating it the first time.
     * @param {string} projectId - The project.
     * @param {CanvasLayoutSide} visibility - `creator` for the Creator Canvas, `reviewer` for the Reviewer Canvas.
     * @returns {Promise<CanvasLayoutResponse>} The canvas, its layout items, and what the caller may do on it.
     */
    async getProjectCanvasLayout(projectId: string, visibility: CanvasLayoutSide): Promise<CanvasLayoutResponse> {
      if (!projectId) throw new Error('Project ID is required.');
      if (!visibility) throw new Error('Visibility is required.');

      return client._request<CanvasLayoutResponse>({
        method: 'GET',
        endpoint: `/v1/canvas-layouts/project/${projectId}/${visibility}`,
        sendJWT: true,
        // A canvas is live, shared state, and is read again right after it is
        // written to. The response cache would hand back the copy from before:
        // a write to `/canvas-layouts/:id/assets` or `/ops` evicts reads that
        // share its last path segment, which this address does not.
        bypassCache: true,
      });
    },

    /**
     * Gets a canvas and everything placed on it.
     * @param {string} canvasLayoutId - The canvas.
     * @returns {Promise<CanvasLayoutResponse>} The canvas, its layout items, and what the caller may do on it.
     */
    async getCanvasLayout(canvasLayoutId: string): Promise<CanvasLayoutResponse> {
      if (!canvasLayoutId) throw new Error('Canvas layout ID is required.');

      return client._request<CanvasLayoutResponse>({
        method: 'GET',
        endpoint: `/v1/canvas-layouts/${canvasLayoutId}`,
        sendJWT: true,
        // Never from the response cache: see `getProjectCanvasLayout`.
        bypassCache: true,
      });
    },

    /**
     * Lists every asset on a canvas, in the shape every asset listing returns.
     * @param {string} canvasLayoutId - The canvas.
     * @param {CanvasLayoutAssetsParams} [params] - Optional search and filters.
     * @returns {Promise<CanvasLayoutAssetsResponse>} One page holding the whole canvas.
     */
    async getCanvasLayoutAssets(
      canvasLayoutId: string,
      params?: CanvasLayoutAssetsParams
    ): Promise<CanvasLayoutAssetsResponse> {
      if (!canvasLayoutId) throw new Error('Canvas layout ID is required.');

      return client._request<CanvasLayoutAssetsResponse>({
        method: 'GET',
        endpoint: `/v1/canvas-layouts/${canvasLayoutId}/assets`,
        params,
        sendJWT: true,
        // Read with the layout, after the same writes: see `getProjectCanvasLayout`.
        bypassCache: true,
      });
    },

    /**
     * Puts assets on a canvas. Each gets a tile, placed as one block beside
     * what is already there or at `at`. Anything not added is in `skipped`.
     * @param {string} canvasLayoutId - The canvas.
     * @param {AddCanvasLayoutAssetsData} data - The assets' file-system entries, and optionally where to put them.
     * @returns {Promise<AddCanvasLayoutAssetsResponse>} The tiles created and what was skipped.
     */
    async addCanvasLayoutAssets(
      canvasLayoutId: string,
      data: AddCanvasLayoutAssetsData
    ): Promise<AddCanvasLayoutAssetsResponse> {
      if (!canvasLayoutId) throw new Error('Canvas layout ID is required.');
      if (!data?.fileSystemIds?.length && !data?.assetIds?.length) {
        throw new Error('At least one file system ID or asset ID is required.');
      }

      return client._request<AddCanvasLayoutAssetsResponse>({
        method: 'POST',
        endpoint: `/v1/canvas-layouts/${canvasLayoutId}/assets`,
        body: data,
        sendJWT: true,
      });
    },

    /**
     * Takes tiles off a canvas. The assets are untouched and no placeholder is left.
     * @param {string} canvasLayoutId - The canvas.
     * @param {string[]} itemIds - The layout items to remove.
     * @returns {Promise<RemoveCanvasLayoutItemsResponse>} The items removed.
     */
    async removeCanvasLayoutAssets(canvasLayoutId: string, itemIds: string[]): Promise<RemoveCanvasLayoutItemsResponse> {
      if (!canvasLayoutId) throw new Error('Canvas layout ID is required.');
      if (!itemIds?.length) throw new Error('At least one item ID is required.');

      return client._request<RemoveCanvasLayoutItemsResponse>({
        method: 'DELETE',
        endpoint: `/v1/canvas-layouts/${canvasLayoutId}/assets`,
        body: { itemIds },
        sendJWT: true,
      });
    },

    /**
     * Clears the placeholders left by assets deleted or unpublished elsewhere.
     * @param {string} canvasLayoutId - The canvas.
     * @param {string[]} [itemIds] - The placeholders to clear. Absent: all of them.
     * @returns {Promise<RemoveCanvasLayoutItemsResponse>} The placeholders removed.
     */
    async clearCanvasLayoutPlaceholders(
      canvasLayoutId: string,
      itemIds?: string[]
    ): Promise<RemoveCanvasLayoutItemsResponse> {
      if (!canvasLayoutId) throw new Error('Canvas layout ID is required.');

      return client._request<RemoveCanvasLayoutItemsResponse>({
        method: 'DELETE',
        endpoint: `/v1/canvas-layouts/${canvasLayoutId}/placeholders`,
        body: itemIds?.length ? { itemIds } : {},
        sendJWT: true,
      });
    },

    /**
     * Applies a batch of layout changes: move, resize, restack, caption.
     * @param {string} canvasLayoutId - The canvas.
     * @param {CanvasLayoutOp[]} ops - The changes, applied in order in one transaction.
     * @returns {Promise<CanvasLayoutOpsResponse>} One result per change and the canvas's new revision.
     */
    async applyCanvasLayoutOps(canvasLayoutId: string, ops: CanvasLayoutOp[]): Promise<CanvasLayoutOpsResponse> {
      if (!canvasLayoutId) throw new Error('Canvas layout ID is required.');
      if (!ops?.length) throw new Error('At least one change is required.');

      return client._request<CanvasLayoutOpsResponse>({
        method: 'POST',
        endpoint: `/v1/canvas-layouts/${canvasLayoutId}/ops`,
        body: { ops },
        sendJWT: true,
      });
    },

    /**
     * Renames a canvas or changes its settings.
     * @param {string} canvasLayoutId - The canvas.
     * @param {UpdateCanvasLayoutData} data - The name and/or settings to set.
     * @returns {Promise<{ canvas: CanvasLayout }>} The updated canvas.
     */
    async updateCanvasLayout(canvasLayoutId: string, data: UpdateCanvasLayoutData): Promise<{ canvas: CanvasLayout }> {
      if (!canvasLayoutId) throw new Error('Canvas layout ID is required.');

      return client._request<{ canvas: CanvasLayout }>({
        method: 'PATCH',
        endpoint: `/v1/canvas-layouts/${canvasLayoutId}`,
        body: data,
        sendJWT: true,
      });
    },
  };
}
