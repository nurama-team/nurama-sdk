import { ObjectId } from './common';
/**
 * Tag-related type definitions for the Nurama platform.
 */
/**
 * Supported resource types that can own tags
 */
export type TagOwnerResourceType = 'workspace' | 'project' | 'folder' | 'asset' | 'submission' | 'chat' | 'user';
/**
 * A tag that already exists and reads like the name just asked for. Sent in
 * `errorData.similar` of a `tagSimilarExists` error.
 */
export interface SimilarTag {
    id: ObjectId;
    name: string;
    color: string;
    /** Whose tag it is: a project's or a workspace's. The two are kept apart. */
    ownerResourceType: TagOwnerResourceType;
    ownerResourceId: ObjectId;
}
/**
 * Base tag interface containing all tag properties
 */
export interface Tag {
    /**
     * The unique identifier of the tag
     * @format objectId
     */
    id?: ObjectId;
    /**
     * The display name of the tag
     */
    name: string;
    /**
     * URL-friendly version of the tag name
     */
    slug: string;
    /**
     * The type of resource that owns this tag
     */
    ownerResourceType: TagOwnerResourceType;
    /**
     * The ID of the resource that owns this tag
     * @format objectId
     */
    ownerResourceId: ObjectId;
    /**
     * Hex color code for the tag (e.g., #FF5733)
     */
    color: string;
    /**
     * The group the tag is filed under, one of the same owner's. Null or absent
     * when it is in none.
     * @format objectId
     */
    groupId?: ObjectId | null;
    /**
     * In a tag list only: the kinds of thing the tag may be put on, from its
     * group. Empty (or absent) means everything.
     */
    usedOn?: TagKind[];
    /**
     * The timestamp when the tag was created
     * @format int64
     */
    createdAt?: number;
    /**
     * The timestamp when the tag was last updated
     * @format int64
     */
    updatedAt?: number;
}
/** A kind of thing a tag can be put on. */
export type TagKind = 'asset' | 'folder' | 'task' | 'board' | 'submission' | 'knowledge';
/**
 * A named set of tags ("Status", "Client", "Format"), owned by the same
 * workspace or project as the tags in it. A tag is in one group or in none.
 */
export interface TagGroup {
    /** @format objectId */
    id: ObjectId;
    name: string;
    /** URL-friendly version of the name; unique among the owner's groups. */
    slug: string;
    ownerResourceType: TagOwnerResourceType;
    /** @format objectId */
    ownerResourceId: ObjectId;
    /** Order among the owner's groups, lowest first. */
    position: number;
    /**
     * An item carries at most one of the group's tags: adding a second replaces
     * the first. Items tagged before it was turned on are left as they are.
     */
    singleTag?: boolean;
    /**
     * The kinds of thing the group's tags may be put on. Empty (or absent) means
     * everything. Narrowing it takes no tag off anything already tagged.
     */
    usedOn?: TagKind[];
    /** How many tags are filed under it. */
    tagCount: number;
    createdAt?: number | string;
    updatedAt?: number | string;
}
