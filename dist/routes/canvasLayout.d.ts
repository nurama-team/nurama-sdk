import NuramaClient from '../NuramaClient.js';
import { type AddCanvasLayoutAssetsData, type AddCanvasLayoutAssetsResponse, type CanvasLayout, type CanvasLayoutOp, type CanvasLayoutOpsResponse, type CanvasLayoutResponse, type CanvasLayoutSettings, type CanvasLayoutSide, type CursorPaginatedResult, type FileSystem, type PaginatedResult, type RemoveCanvasLayoutItemsResponse } from '@nurama/types';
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
export default function createCanvasLayoutMethods(client: NuramaClient): {
    /**
     * Opens a project side's canvas, creating it the first time.
     * @param {string} projectId - The project.
     * @param {CanvasLayoutSide} visibility - `creator` for the Creator Canvas, `reviewer` for the Reviewer Canvas.
     * @returns {Promise<CanvasLayoutResponse>} The canvas, its layout items, and what the caller may do on it.
     */
    getProjectCanvasLayout(projectId: string, visibility: CanvasLayoutSide): Promise<CanvasLayoutResponse>;
    /**
     * Gets a canvas and everything placed on it.
     * @param {string} canvasLayoutId - The canvas.
     * @returns {Promise<CanvasLayoutResponse>} The canvas, its layout items, and what the caller may do on it.
     */
    getCanvasLayout(canvasLayoutId: string): Promise<CanvasLayoutResponse>;
    /**
     * Lists every asset on a canvas, in the shape every asset listing returns.
     * @param {string} canvasLayoutId - The canvas.
     * @param {CanvasLayoutAssetsParams} [params] - Optional search and filters.
     * @returns {Promise<CanvasLayoutAssetsResponse>} One page holding the whole canvas.
     */
    getCanvasLayoutAssets(canvasLayoutId: string, params?: CanvasLayoutAssetsParams): Promise<CanvasLayoutAssetsResponse>;
    /**
     * Puts assets on a canvas. Each gets a tile, placed as one block beside
     * what is already there or at `at`. Anything not added is in `skipped`.
     * @param {string} canvasLayoutId - The canvas.
     * @param {AddCanvasLayoutAssetsData} data - The assets' file-system entries, and optionally where to put them.
     * @returns {Promise<AddCanvasLayoutAssetsResponse>} The tiles created and what was skipped.
     */
    addCanvasLayoutAssets(canvasLayoutId: string, data: AddCanvasLayoutAssetsData): Promise<AddCanvasLayoutAssetsResponse>;
    /**
     * Takes tiles off a canvas. The assets are untouched and no placeholder is left.
     * @param {string} canvasLayoutId - The canvas.
     * @param {string[]} itemIds - The layout items to remove.
     * @returns {Promise<RemoveCanvasLayoutItemsResponse>} The items removed.
     */
    removeCanvasLayoutAssets(canvasLayoutId: string, itemIds: string[]): Promise<RemoveCanvasLayoutItemsResponse>;
    /**
     * Clears the placeholders left by assets deleted or unpublished elsewhere.
     * @param {string} canvasLayoutId - The canvas.
     * @param {string[]} [itemIds] - The placeholders to clear. Absent: all of them.
     * @returns {Promise<RemoveCanvasLayoutItemsResponse>} The placeholders removed.
     */
    clearCanvasLayoutPlaceholders(canvasLayoutId: string, itemIds?: string[]): Promise<RemoveCanvasLayoutItemsResponse>;
    /**
     * Applies a batch of layout changes: move, resize, restack, caption.
     * @param {string} canvasLayoutId - The canvas.
     * @param {CanvasLayoutOp[]} ops - The changes, applied in order in one transaction.
     * @returns {Promise<CanvasLayoutOpsResponse>} One result per change and the canvas's new revision.
     */
    applyCanvasLayoutOps(canvasLayoutId: string, ops: CanvasLayoutOp[]): Promise<CanvasLayoutOpsResponse>;
    /**
     * Renames a canvas or changes its settings.
     * @param {string} canvasLayoutId - The canvas.
     * @param {UpdateCanvasLayoutData} data - The name and/or settings to set.
     * @returns {Promise<{ canvas: CanvasLayout }>} The updated canvas.
     */
    updateCanvasLayout(canvasLayoutId: string, data: UpdateCanvasLayoutData): Promise<{
        canvas: CanvasLayout;
    }>;
};
//# sourceMappingURL=canvasLayout.d.ts.map