import NuramaClient from '../NuramaClient.js';
import { type Tag, type TagGroup, type TagKind, type TagOwnerResourceType } from '@nurama/types';

/**
 * Data required to create a new tag
 */
export interface CreateTagData {
  /** The name of the tag */
  name: string;
  
  /** The type of resource that will own this tag */
  ownerResourceType: TagOwnerResourceType;
  
  /** The ID of the resource that will own this tag */
  ownerResourceId: string;
  
  /** Optional hex color code for the tag. If not provided, a color will be assigned automatically */
  color?: string;

  /**
   * A name another tag of the same owner already has is always refused, with a
   * `tagSlugExists` error (400) whose `errorData.existing` is that tag.
   *
   * Create the tag although one with a similar name exists. Without it such a
   * name is refused with a `tagSimilarExists` error (409) whose
   * `errorData.similar` lists the tags it resembles.
   */
  allowSimilar?: boolean;

  /** The group to file the tag under: one of the same owner's. */
  groupId?: string;
}

/**
 * Data for updating an existing tag
 */
export interface UpdateTagData {
  /** The new name for the tag */
  name?: string;
  
  /** The new hex color code for the tag */
  color?: string;

  /** Keep the new name although a tag with a similar one exists. See `CreateTagData.allowSimilar`. */
  allowSimilar?: boolean;

  /** Another group of the same owner, or null to take the tag out of its group. */
  groupId?: string | null;
}

/**
 * Data for creating a tag group
 */
export interface CreateTagGroupData {
  name: string;
  /** 'workspace' or 'project': wherever a tag may be owned. */
  ownerResourceType: TagOwnerResourceType;
  ownerResourceId: string;
  /** Allow only one of the group's tags on an item. Off unless set. */
  singleTag?: boolean;
  /** The kinds of thing the group's tags may be put on. Leave out, or empty, for everything. */
  usedOn?: TagKind[];
}

/**
 * Data for updating a tag group
 */
export interface UpdateTagGroupData {
  name?: string;
  /** Order among the owner's groups, lowest first. */
  position?: number;
  /** Allow only one of the group's tags on an item. Changes no item already tagged. */
  singleTag?: boolean;
  /** The kinds of thing the group's tags may be put on; empty for everything. Takes no tag off anything. */
  usedOn?: TagKind[];
}

/**
 * Parameters for getting tags for a resource
 */
export interface GetTagsParams {
  /** Filter tags by partial name match (case-insensitive) */
  name?: string;
  
  /** Sort tags by field */
  sortBy?: 'name' | 'createdAt' | 'updatedAt';
}

/**
 * Array of tags
 */
export type Tags = Tag[];

/**
 * Defines tag-related methods for the NuramaClient.
 * @param {NuramaClient} client - The NuramaClient instance.
 * @returns {object} An object containing the tag-related methods.
 */
export default function createTagMethods(client: NuramaClient) {
  return {
    /**
     * Creates a new tag for a specific resource.
     * @param {CreateTagData} tagData - The tag data to create.
     * @returns {Promise<Tag>} The created tag object.
     */
    async createTag(tagData: CreateTagData): Promise<Tag> {
      if (!tagData.name) throw new Error('Tag name is required.');
      if (!tagData.ownerResourceType) throw new Error('Owner resource type is required.');
      if (!tagData.ownerResourceId) throw new Error('Owner resource ID is required.');

      return client._request<Tag>({
        method: 'POST',
        endpoint: '/v1/tags',
        body: tagData,
        sendJWT: true,
      });
    },

    /**
     * Retrieves all tags for a specific resource.
     * @param {TagOwnerResourceType} ownerResourceType - The type of resource to get tags for.
     * @param {string} ownerResourceId - The ID of the resource to get tags for.
     * @param {GetTagsParams} [params] - Optional parameters for filtering and sorting.
     * @returns {Promise<Tags>} Array of tag objects.
     */
    async getTags(
      ownerResourceType: TagOwnerResourceType,
      ownerResourceId: string,
      params?: GetTagsParams
    ): Promise<Tags> {
      if (!ownerResourceType) throw new Error('Owner resource type is required.');
      if (!ownerResourceId) throw new Error('Owner resource ID is required.');

      return client._request<Tags>({
        method: 'GET',
        endpoint: `/v1/tags/${ownerResourceType}/${ownerResourceId}`,
        params,
        sendJWT: true,
      });
    },

    /**
     * Updates an existing tag.
     * @param {string} tagId - The ID of the tag to update.
     * @param {UpdateTagData} updateData - The data to update.
     * @returns {Promise<Tag>} The updated tag object.
     */
    async updateTag(tagId: string, updateData: UpdateTagData): Promise<Tag> {
      if (!tagId) throw new Error('Tag ID is required.');
      if (!updateData.name && !updateData.color && updateData.groupId === undefined) {
        throw new Error('At least one field (name, color or groupId) must be provided for update.');
      }

      return client._request<Tag>({
        method: 'PUT',
        endpoint: `/v1/tags/${tagId}`,
        body: updateData,
        sendJWT: true,
      });
    },

    /**
     * Deletes a tag permanently.
     * @param {string} tagId - The ID of the tag to delete.
     * @returns {Promise<Tag>} The deleted tag object.
     */
    async deleteTag(tagId: string): Promise<Tag> {
      if (!tagId) throw new Error('Tag ID is required.');

      return client._request<Tag>({
        method: 'DELETE',
        endpoint: `/v1/tags/${tagId}`,
        sendJWT: true,
      });
    },

    /**
     * Creates a tag group for a workspace or project, placed after its existing groups.
     * @param {CreateTagGroupData} groupData
     * @returns {Promise<TagGroup>} The created group.
     */
    async createTagGroup(groupData: CreateTagGroupData): Promise<TagGroup> {
      if (!groupData.name) throw new Error('Group name is required.');
      if (!groupData.ownerResourceType) throw new Error('Owner resource type is required.');
      if (!groupData.ownerResourceId) throw new Error('Owner resource ID is required.');

      return client._request<TagGroup>({
        method: 'POST',
        endpoint: '/v1/tags/groups',
        body: groupData,
        sendJWT: true,
      });
    },

    /**
     * Gets a workspace's or project's tag groups in display order, each with its tag count.
     * Which group a tag is in is on the tag (`groupId`).
     * @param {TagOwnerResourceType} ownerResourceType
     * @param {string} ownerResourceId
     * @returns {Promise<TagGroup[]>}
     */
    async getTagGroups(ownerResourceType: TagOwnerResourceType, ownerResourceId: string): Promise<TagGroup[]> {
      if (!ownerResourceType) throw new Error('Owner resource type is required.');
      if (!ownerResourceId) throw new Error('Owner resource ID is required.');

      return client._request<TagGroup[]>({
        method: 'GET',
        endpoint: `/v1/tags/groups/${ownerResourceType}/${ownerResourceId}`,
        sendJWT: true,
      });
    },

    /**
     * Renames a tag group or moves it among its owner's groups.
     * @param {string} groupId
     * @param {UpdateTagGroupData} updateData
     * @returns {Promise<TagGroup>} The updated group.
     */
    async updateTagGroup(groupId: string, updateData: UpdateTagGroupData): Promise<TagGroup> {
      if (!groupId) throw new Error('Group ID is required.');

      return client._request<TagGroup>({
        method: 'PUT',
        endpoint: `/v1/tags/groups/${groupId}`,
        body: updateData,
        sendJWT: true,
      });
    },

    /**
     * Deletes a tag group. Its tags are kept and become ungrouped.
     * @param {string} groupId
     * @returns {Promise<TagGroup>} The deleted group, with the tag count it held.
     */
    async deleteTagGroup(groupId: string): Promise<TagGroup> {
      if (!groupId) throw new Error('Group ID is required.');

      return client._request<TagGroup>({
        method: 'DELETE',
        endpoint: `/v1/tags/groups/${groupId}`,
        sendJWT: true,
      });
    },
  };
} 