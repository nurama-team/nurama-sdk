import { ObjectId } from './common';
/** Which of a project's two canvases: the Creator Canvas or the Reviewer Canvas. */
export type CanvasLayoutSide = 'creator' | 'reviewer';
/**
 * A Canvas Layout: a stored, shared board that arranges a file tree. Every
 * project has one per side, created the first time it is opened.
 */
export interface CanvasLayout {
    id: ObjectId;
    /** What the canvas belongs to. `project` today. */
    ownerResourceType: string;
    ownerResourceId: ObjectId;
    visibility: CanvasLayoutSide;
    name: string | null;
    settings: CanvasLayoutSettings;
    /** Counts committed batches of changes; a gap means a missed broadcast. */
    revision: number;
    status: string;
    createdAt?: string;
    updatedAt?: string;
}
export interface CanvasLayoutSettings {
    background?: 'dots' | 'grid' | 'plain';
    snapToGrid?: boolean;
    /** The view the canvas opens at for someone with no view of their own. */
    opensAt?: {
        x: number;
        y: number;
        zoom: number;
    } | null;
    /**
     * The spawn point: where what is added to the canvas next appears, for
     * everyone on it. Null once it has been cleared; absent on a canvas where
     * none was ever set.
     *
     * With `groupId` it is a group: what is added goes into that group, and
     * `x` / `y` are where the group stood when it was chosen, which is where
     * things go again if the group is later taken off the canvas.
     */
    spawnPoint?: {
        x: number;
        y: number;
        groupId?: ObjectId | null;
    } | null;
}
/** Why a placeholder's asset is no longer on the canvas. */
export type CanvasLayoutRemovedReason = 'deleted' | 'unpublished' | 'unknown';
/**
 * What a placeholder remembers of the asset that was there. Sent in full only
 * to people who can update the canvas; everyone else gets an empty object.
 */
export interface CanvasLayoutRemoved {
    reason?: CanvasLayoutRemovedReason;
    at?: string;
    by?: ObjectId;
    assetId?: ObjectId;
    name?: string;
    mediaType?: string;
}
/** How a group's box is drawn. */
export type CanvasLayoutGroupStyle = 'filled' | 'outline' | 'dashed';
/** What a group carries: its name, how its box is drawn and whether it sizes itself. */
export interface CanvasLayoutGroupData {
    name?: string;
    color?: string;
    style?: CanvasLayoutGroupStyle;
    /**
     * Whether the group grows and shrinks to fit what is in it. On when absent;
     * `false` keeps the size it was given by hand.
     */
    autoSize?: boolean;
}
/** What a label carries: its text and how it is set. */
export interface CanvasLayoutLabelData {
    text?: string;
    bold?: boolean;
    italic?: boolean;
    /** Font size in world units (CSS pixels at 100% zoom). */
    size?: number;
    color?: string;
    align?: 'left' | 'center' | 'right';
}
export interface CanvasLayoutItemData extends CanvasLayoutGroupData, CanvasLayoutLabelData {
    caption?: string;
    /** Set on a tile nobody has placed themselves yet. */
    isNew?: boolean;
    /** Present on a placeholder. */
    removed?: CanvasLayoutRemoved;
    /** The group a tile or a label is in: the group item's id. */
    groupId?: ObjectId;
    [key: string]: unknown;
}
/**
 * What a layout item is: `asset` (a tile showing an asset), `group` (a named,
 * coloured box around tiles and labels, sized to what is in it unless that is switched off) or `label`
 * (text on the canvas). The other canvas-only kinds come later.
 */
export type CanvasLayoutItemType = 'asset' | 'group' | 'label' | 'note' | 'shape' | 'connector' | 'ink' | 'stamp' | 'pin';
/** One thing placed on a canvas. Positions and sizes are world units. */
export interface CanvasLayoutItem {
    id: ObjectId;
    canvasLayoutId: ObjectId;
    type: CanvasLayoutItemType;
    /** The FileSystem entry an `asset` tile draws. Null on a placeholder. */
    fileSystemId: ObjectId | null;
    x: number;
    y: number;
    width: number | null;
    height: number | null;
    rotation: number;
    z: number;
    data: CanvasLayoutItemData;
    locked: boolean;
    /** +1 per change to this item. */
    version: number;
    /** An `asset` tile whose asset was deleted or unpublished from outside the canvas. */
    isPlaceholder: boolean;
    creatorId?: ObjectId;
    updatedBy?: ObjectId | null;
    createdAt?: string;
    updatedAt?: string;
}
/** What the caller may do on a canvas. */
export interface CanvasLayoutRights {
    canUpdate: boolean;
    canComment: boolean;
}
export interface CanvasLayoutResponse {
    canvas: CanvasLayout;
    items: CanvasLayoutItem[];
    rights: CanvasLayoutRights;
}
/** The columns a layout change may set. `data` is merged; a null value removes a key. */
export interface CanvasLayoutItemPatch {
    x?: number;
    y?: number;
    width?: number;
    height?: number;
    rotation?: number;
    z?: number;
    locked?: boolean;
    data?: CanvasLayoutItemDataPatch;
}
/** The parts of an item's `data` a change may set; null removes a key. */
export type CanvasLayoutItemDataPatch = {
    [Key in 'caption' | 'groupId' | keyof CanvasLayoutGroupData | keyof CanvasLayoutLabelData]?: NonNullable<CanvasLayoutItemData[Key]> | null;
};
/** A group or a label to put on a canvas, under the id its sender minted. */
export interface CanvasLayoutAddedItem {
    type: 'group' | 'label';
    x: number;
    y: number;
    width: number;
    height: number;
    z?: number;
    data?: CanvasLayoutGroupData | (CanvasLayoutLabelData & {
        groupId?: ObjectId;
    });
}
export type CanvasLayoutOp = 
/** A group or a label. Assets are added with `addAssets`. Sent twice, it adds once. */
{
    op: 'add';
    itemId: ObjectId;
    item: CanvasLayoutAddedItem;
} | {
    op: 'update';
    itemId: ObjectId;
    baseVersion?: number;
    patch: CanvasLayoutItemPatch;
}
/** Groups, labels and placeholders: a tile that still has its asset is removed with `removeAssets`. */
 | {
    op: 'remove';
    itemId: ObjectId;
};
export interface CanvasLayoutOpResult {
    itemId: ObjectId;
    status: 'added' | 'updated' | 'unchanged' | 'removed' | 'gone' | 'refused';
    version?: number;
    reason?: string;
    /** The item changed since the sender last saw it; `item` is how it is stored now. */
    stale?: boolean;
    item?: CanvasLayoutItem;
}
export interface CanvasLayoutOpsResponse {
    results: CanvasLayoutOpResult[];
    revision: number;
}
export type CanvasLayoutSkipReason = 'notPublished' | 'alreadyOnCanvas' | 'notInProject' | 'notAnAsset' | 'notFound' | 'duplicate';
export interface AddCanvasLayoutAssetsData {
    /** Rows of the assets to add, from any of the project's file trees. */
    fileSystemIds?: ObjectId[];
    /** The assets themselves, for a caller with no row to name (undoing a removal). */
    assetIds?: ObjectId[];
    /** An exact spot for an asset, by asset id, instead of a place in the block. */
    placements?: Record<string, {
        x: number;
        y: number;
        width: number;
        height: number;
        z?: number;
    }>;
    /** Where the block of new tiles goes. Absent: beside what is already there. */
    at?: {
        x: number;
        y: number;
    };
    /** width / height of each asset's picture, by fileSystemId. */
    ratios?: Record<string, number>;
}
export interface AddCanvasLayoutAssetsResponse {
    items: CanvasLayoutItem[];
    skipped: Array<{
        fileSystemId: ObjectId;
        reason: CanvasLayoutSkipReason;
        itemId?: ObjectId;
    }>;
    /** Placeholders the returning assets took the place of. */
    replacedItemIds?: ObjectId[];
    revision: number;
}
export interface RemoveCanvasLayoutItemsResponse {
    removedItemIds: ObjectId[];
    revision: number;
}
/** One change as it is broadcast to everyone with the canvas open. */
export type CanvasLayoutBroadcastOp = {
    op: 'add';
    item: CanvasLayoutItem;
} | {
    op: 'update';
    itemId: ObjectId;
    version: number;
    patch: Partial<CanvasLayoutItem>;
    groups: string[];
    /** The tile's asset left from outside the canvas. */
    becamePlaceholder?: boolean;
} | {
    op: 'remove';
    itemId: ObjectId;
};
/** The `canvas:ops` event on the `canvas/{canvasLayoutId}` channel. */
export interface CanvasLayoutOpsEvent {
    canvasLayoutId: ObjectId;
    revision: number;
    actorId?: ObjectId | null;
    ops: CanvasLayoutBroadcastOp[];
    /** Assets arrived: fetch the listing for the new tiles' assets. */
    assetsChanged?: boolean;
    /** The canvas's own name or settings changed. */
    canvas?: {
        name: string | null;
        settings: CanvasLayoutSettings;
    };
    /** The batch was too large to send: fetch the layout. */
    refetch?: boolean;
}
