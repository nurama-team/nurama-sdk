import NuramaClient from '../NuramaClient.js';
import {
  type Chat,
  type KnowledgeClass,
  type KnowledgeContent,
  type KnowledgeImportPreview,
  type KnowledgeItem,
  type KnowledgeItemRelease,
  type KnowledgeItemSummary,
  type KnowledgeShareMode,
  type KnowledgeStatus,
  type KnowledgeVisibility,
} from '@nurama/types';

/**
 * Data required to create a knowledge item.
 */
export interface CreateKnowledgeItemData {
  /** The project the item belongs to. Send this or `workspaceId`, not both. */
  projectId?: string;
  /** The workspace the item belongs to, for workspace-level knowledge shared down to its projects. */
  workspaceId?: string;
  /** Item title. The item's permanent slug is derived from it. */
  title: string;
  /** Defaults to `reference` */
  knowledgeClass?: KnowledgeClass;
  /** Defaults to `['creator']`. Must include `creator`. */
  visibility?: KnowledgeVisibility;
  /** The document and its Markdown rendition */
  content?: Partial<KnowledgeContent>;
  /** Free-form tags saying what the item applies to */
  appliesTo?: string[];
  /** Defaults to the caller. Needs the right to verify. */
  ownerId?: string;
  /** ISO date. Needs the right to verify. */
  reviewBy?: string | null;
  /** Defaults to `draft`. Needs the right to verify. */
  status?: KnowledgeStatus;
  /** Workspace items only. Which projects hold a reference to the item. Defaults to `none`. */
  shareMode?: KnowledgeShareMode;
  /** Workspace items only, with `shareMode: 'selected'`. The projects to share with; at least one. */
  sharedProjectIds?: string[];
  /** Workspace items only. When true, projects may not break their reference off. */
  shareRequired?: boolean;
}

/**
 * Data required to promote a document asset to a knowledge item.
 */
export interface PromoteAssetToKnowledgeData {
  /** A project document with extracted text */
  assetId: string;
  /** Where the item lives: the asset's project (default) or its workspace */
  scope?: 'project' | 'workspace';
  /** Defaults to the asset's file name without its extension */
  title?: string;
  /** Defaults to `['creator']`. May include `reviewer` only when the asset's visibility does. */
  visibility?: KnowledgeVisibility;
  /** Defaults to `draft`. Needs the right to verify. */
  status?: KnowledgeStatus;
}

/**
 * Fields that can be changed on a knowledge item. At least one is required.
 */
export type UpdateKnowledgeItemData = Partial<Omit<CreateKnowledgeItemData, 'projectId' | 'workspaceId'>> & {
  /**
   * A reference only, and sent alone: break it off from its workspace original
   * so the project can edit its own copy.
   */
  detached?: true;
  /**
   * The item's `currentRevisionId` as the editor loaded it. A save made over a
   * newer revision is refused (409 `knowledgeItemConflict`).
   */
  baseRevisionId?: string;
  /** What changed, kept with the revision. */
  note?: string;
  /**
   * An item that wraps a file: which rendition is the item for its readers.
   * `text` needs the item to have text. Making the text primary turns
   * discussion of the original off unless `discussionEnabled` is sent too.
   */
  primaryDocument?: 'file' | 'text';
  /** An item that wraps a file: whether the original file is discussed in Knowledge. */
  discussionEnabled?: boolean;
};

/**
 * Filters for listing knowledge items.
 */
export interface GetKnowledgeParams {
  knowledgeClass?: KnowledgeClass;
  status?: KnowledgeStatus;
  /** Matches the title and the Markdown body */
  search?: string;
}

/**
 * Filters for listing a project's knowledge items.
 */
export type GetProjectKnowledgeParams = GetKnowledgeParams;

/**
 * Creates the knowledge-base methods for the NuramaClient.
 *
 * Knowledge is a dark feature: outside production it is open to anyone with
 * access to the project; in production the API answers 404
 * `featureNotAvailable` to everyone but Nurama staff.
 *
 * @param {NuramaClient} client - The NuramaClient instance.
 * @returns {object} An object containing the knowledge-related methods.
 */
export default function createKnowledgeMethods(client: NuramaClient) {
  return {
    /**
     * Creates a knowledge item in a project, or in a workspace when
     * `workspaceId` is given instead of `projectId`.
     * @param {CreateKnowledgeItemData} data - The item to create.
     * @returns {Promise<KnowledgeItem>} The created item.
     */
    async createItem(data: CreateKnowledgeItemData): Promise<KnowledgeItem> {
      if (!data.projectId === !data.workspaceId) throw new Error('Exactly one of project ID and workspace ID is required.');
      if (!data.title) throw new Error('Title is required.');

      return client._request<KnowledgeItem>({
        method: 'POST',
        endpoint: '/v1/knowledge',
        body: data,
        sendJWT: true,
      });
    },

    /**
     * Promotes a project document to a Reference knowledge item that wraps it.
     * The item carries the document's extracted text and follows the asset:
     * its body cannot be edited, and is read again when the file is replaced.
     * @param {PromoteAssetToKnowledgeData} data - The asset and where its item goes.
     * @returns {Promise<KnowledgeItem>} The created item.
     */
    async promoteAsset(data: PromoteAssetToKnowledgeData): Promise<KnowledgeItem> {
      if (!data.assetId) throw new Error('Asset ID is required.');

      return client._request<KnowledgeItem>({
        method: 'POST',
        endpoint: '/v1/knowledge/promote',
        body: data,
        sendJWT: true,
      });
    },

    /**
     * Lists the knowledge items the caller may read in a project, without
     * their content. What the workspace shares with the project is among
     * them, as reference items (`sourceItemId`). Instruction items come first.
     * @param {string} projectId - The project.
     * @param {GetProjectKnowledgeParams} [params] - Optional filters.
     * @returns {Promise<KnowledgeItemSummary[]>} Item summaries.
     */
    async getProjectItems(projectId: string, params?: GetProjectKnowledgeParams): Promise<KnowledgeItemSummary[]> {
      if (!projectId) throw new Error('Project ID is required.');

      return client._request<KnowledgeItemSummary[]>({
        method: 'GET',
        endpoint: `/v1/knowledge/project/${projectId}`,
        params,
        sendJWT: true,
      });
    },

    /**
     * Lists a workspace's own knowledge items, without their content but with
     * how each is shared. Only for those who manage the workspace's knowledge.
     * @param {string} workspaceId - The workspace.
     * @param {GetKnowledgeParams} [params] - Optional filters.
     * @returns {Promise<KnowledgeItemSummary[]>} Item summaries.
     */
    async getWorkspaceItems(workspaceId: string, params?: GetKnowledgeParams): Promise<KnowledgeItemSummary[]> {
      if (!workspaceId) throw new Error('Workspace ID is required.');

      return client._request<KnowledgeItemSummary[]>({
        method: 'GET',
        endpoint: `/v1/knowledge/workspace/${workspaceId}`,
        params,
        sendJWT: true,
      });
    },

    /**
     * Retrieves a knowledge item with its content.
     * @param {string} knowledgeItemId - The item.
     * @returns {Promise<KnowledgeItem>} The item.
     */
    async getItem(knowledgeItemId: string): Promise<KnowledgeItem> {
      if (!knowledgeItemId) throw new Error('Knowledge item ID is required.');

      return client._request<KnowledgeItem>({
        method: 'GET',
        endpoint: `/v1/knowledge/${knowledgeItemId}`,
        sendJWT: true,
      });
    },

    /**
     * Updates a knowledge item.
     * @param {string} knowledgeItemId - The item.
     * @param {UpdateKnowledgeItemData} data - The fields to change.
     * @returns {Promise<KnowledgeItem>} The updated item.
     */
    async updateItem(knowledgeItemId: string, data: UpdateKnowledgeItemData): Promise<KnowledgeItem> {
      if (!knowledgeItemId) throw new Error('Knowledge item ID is required.');

      return client._request<KnowledgeItem>({
        method: 'PATCH',
        endpoint: `/v1/knowledge/${knowledgeItemId}`,
        body: data,
        sendJWT: true,
      });
    },

    /**
     * Permanently deletes a knowledge item.
     * @param {string} knowledgeItemId - The item.
     * @returns {Promise<void>}
     */
    async deleteItem(knowledgeItemId: string): Promise<void> {
      if (!knowledgeItemId) throw new Error('Knowledge item ID is required.');

      return client._request<void>({
        method: 'DELETE',
        endpoint: `/v1/knowledge/${knowledgeItemId}`,
        sendJWT: true,
      });
    },

    /**
     * Lists an item's numbered releases, newest first.
     * @param {string} knowledgeItemId - The item.
     * @returns {Promise<KnowledgeItemRelease[]>} Its releases.
     */
    async getReleases(knowledgeItemId: string): Promise<KnowledgeItemRelease[]> {
      if (!knowledgeItemId) throw new Error('Knowledge item ID is required.');

      return client._request<KnowledgeItemRelease[]>({
        method: 'GET',
        endpoint: `/v1/knowledge/${knowledgeItemId}/releases`,
        sendJWT: true,
      });
    },

    /**
     * Stamps the item's current content as its next numbered release. Its
     * project's feed shows the release and its followers are told. Refused
     * (409) when nothing has changed since the last release.
     * @param {string} knowledgeItemId - The item.
     * @param {{ note?: string }} [data] - What the release is.
     * @returns {Promise<KnowledgeItemRelease>} The release.
     */
    async createRelease(knowledgeItemId: string, data: { note?: string } = {}): Promise<KnowledgeItemRelease> {
      if (!knowledgeItemId) throw new Error('Knowledge item ID is required.');

      return client._request<KnowledgeItemRelease>({
        method: 'POST',
        endpoint: `/v1/knowledge/${knowledgeItemId}/releases`,
        body: data,
        sendJWT: true,
      });
    },

    /**
     * Opens an item's own discussion for one side: the chat is made the first
     * time that side asks for it. Messages are then read and posted through
     * the chat routes with the returned chat's id. It is a separate
     * conversation from the chats of a file the item wraps.
     * @param {string} knowledgeItemId - The item.
     * @param {'creator'|'reviewer'} visibility - The side.
     * @returns {Promise<Chat>} The chat (`topicType: 'knowledgeItem'`).
     */
    async getItemChat(knowledgeItemId: string, visibility: 'creator' | 'reviewer'): Promise<Chat> {
      if (!knowledgeItemId) throw new Error('Knowledge item ID is required.');

      return client._request<Chat>({
        method: 'GET',
        endpoint: `/v1/knowledge/${knowledgeItemId}/chat/${visibility}`,
        sendJWT: true,
      });
    },

    /**
     * What importing the Markdown rendition of the file an item wraps would
     * do: the rendition, its grade and warnings, and what would be cut off.
     * @param {string} knowledgeItemId - The item.
     * @returns {Promise<KnowledgeImportPreview>} `available: false` with a reason when there is nothing to import.
     */
    async getImportPreview(knowledgeItemId: string): Promise<KnowledgeImportPreview> {
      if (!knowledgeItemId) throw new Error('Knowledge item ID is required.');

      return client._request<KnowledgeImportPreview>({
        method: 'GET',
        endpoint: `/v1/knowledge/${knowledgeItemId}/import`,
        sendJWT: true,
      });
    },

    /**
     * Replaces an item's text with the Markdown rendition of the file it wraps.
     * @param {string} knowledgeItemId - The item.
     * @param {{ makePrimary?: boolean }} [options] - `makePrimary` makes the text the
     *   item's primary document; left out, a rendition graded `high` becomes primary.
     * @returns {Promise<KnowledgeItem>} The updated item.
     */
    async importMarkdown(knowledgeItemId: string, options: { makePrimary?: boolean } = {}): Promise<KnowledgeItem> {
      if (!knowledgeItemId) throw new Error('Knowledge item ID is required.');

      return client._request<KnowledgeItem>({
        method: 'POST',
        endpoint: `/v1/knowledge/${knowledgeItemId}/import`,
        body: options,
        sendJWT: true,
      });
    },

    /**
     * Follows an item: the caller is told when it is changed or released.
     * @param {string} knowledgeItemId - The item.
     * @returns {Promise<KnowledgeItem>} The item, with the caller among its followers.
     */
    async followItem(knowledgeItemId: string): Promise<KnowledgeItem> {
      if (!knowledgeItemId) throw new Error('Knowledge item ID is required.');

      return client._request<KnowledgeItem>({
        method: 'PUT',
        endpoint: `/v1/knowledge/${knowledgeItemId}/follow`,
        sendJWT: true,
      });
    },

    /**
     * Stops following an item.
     * @param {string} knowledgeItemId - The item.
     * @returns {Promise<KnowledgeItem>} The item.
     */
    async unfollowItem(knowledgeItemId: string): Promise<KnowledgeItem> {
      if (!knowledgeItemId) throw new Error('Knowledge item ID is required.');

      return client._request<KnowledgeItem>({
        method: 'PUT',
        endpoint: `/v1/knowledge/${knowledgeItemId}/unfollow`,
        sendJWT: true,
      });
    },
  };
}
