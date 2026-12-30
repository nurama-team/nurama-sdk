import type { ObjectId } from './common';
import type { PublicUser } from './user';
/**
 * How AI receives an item: `instruction` items are always loaded, `reference`
 * items are found by search when needed.
 */
export type KnowledgeClass = 'instruction' | 'reference';
/**
 * A template a new knowledge item can be started from. Templates are the same
 * for every workspace and are managed by the instance's operator: a `general`
 * one is a starter outline to fill in, a `nurama` one is an article about using
 * Nurama.
 */
export interface KnowledgeTemplateSummary {
    id: string;
    slug: string;
    kind: 'general' | 'nurama';
    title: string;
    /** A line or two shown under the title where templates are listed. */
    description: string;
    /** The class an item started from this template gets. */
    knowledgeClass: KnowledgeClass;
    /** Who the feature described is available to, when that is not everyone. */
    availabilityNote: string | null;
}
/** A template with its text. */
export interface KnowledgeTemplate extends KnowledgeTemplateSummary {
    markdown: string;
}
/** Whether an item's content has been confirmed by someone allowed to verify. */
export type KnowledgeStatus = 'draft' | 'verified' | 'needsReview';
/** Who can read an item. Always includes `creator`. */
export type KnowledgeVisibility = ('creator' | 'reviewer')[];
/** Whether an item belongs to one project or to the workspace itself, which shares it with projects as references. */
export type KnowledgeScope = 'project' | 'workspace';
/**
 * Which projects hold a reference to a workspace item: `all` of the
 * workspace's projects (including ones created later), the `selected` ones, or
 * `none` (it is seen only in the workspace's own Knowledge view).
 */
export type KnowledgeShareMode = 'all' | 'selected' | 'none';
/** An item's document and the Markdown generated from it. */
/** How far a document's Markdown rendition can be trusted. */
export type KnowledgeMarkdownGrade = 'high' | 'medium' | 'low' | 'none';
/**
 * What a Markdown rendition was made from: the upload's own Markdown, a
 * tagged PDF's structure tree, or paragraphs guessed from the page layout.
 */
export type KnowledgeMarkdownSource = 'markdown' | 'tagged' | 'layout';
/** What the document pipeline noticed while writing a rendition. */
export type KnowledgeMarkdownWarning = 'untagged' | 'unusableStructure' | 'partialStructure' | 'columnsSuspected' | 'tablesSimplified' | 'figuresOmitted' | 'truncated' | 'noText';
/** The document pipeline's report on a document's Markdown rendition. */
export interface KnowledgeMarkdownReport {
    grade: KnowledgeMarkdownGrade;
    source: KnowledgeMarkdownSource | null;
    warnings: KnowledgeMarkdownWarning[];
    chars: number;
    headings: number;
    tables: number;
    /** Figures the document holds. */
    figures: number;
    /** Those cut from their pages and shown as images in the rendition. */
    figuresPlaced?: number;
    /** The rendition was cut at the pipeline's size limit. */
    truncated: boolean;
}
/** What importing a file's Markdown rendition into its item would do. */
export interface KnowledgeImportPreview {
    available: boolean;
    /** Why there is nothing to import, when `available` is false. */
    reason?: 'noFile' | 'notDocument' | 'noText' | 'notConverted';
    report?: KnowledgeMarkdownReport;
    /** The Markdown that would become the item's text. */
    markdown?: string;
    /** The same text as the block editor's document, for showing it as it would appear. */
    blocks?: KnowledgeContent['blocks'];
    blockCount?: number;
    /** What did not fit an item's limits and would be left out. */
    cutOff?: {
        markdown: boolean;
        blocks: boolean;
    };
    /** Whether the item already holds exactly this rendition. */
    current?: boolean;
    textConverter?: string | null;
}
/** What Nu reads when it restructures an item's text: the file's plain text, or the item's own. */
export type KnowledgeAiTextSource = 'file' | 'text';
/** What a Nu run over an item's text would read and cost. */
export interface KnowledgeAiTextEstimate {
    available: boolean;
    /** Why Nu cannot run, when `available` is false. */
    reason?: 'disabled' | 'locked' | 'noFile' | 'noText' | 'tooLong';
    /** Characters Nu would read. */
    chars?: number;
    chunks?: number;
    /** The most one run takes. */
    maxChars?: number;
    /** The most the run can cost, in credits. */
    estimatedCredits?: number;
    /** Whether the workspace holds enough credits for the estimate. */
    affordable?: boolean;
}
/** Where an item's AI brief stands, and what writing one would cost. */
export interface KnowledgeAiBriefState {
    /** The brief, when one has been written. */
    brief: string | null;
    /** The item's text has changed since: the brief is no longer loaded for assistants. */
    stale: boolean;
    writtenAt: string | null;
    /** The item's text is too long for assistants to load whole, which is what a brief is for. */
    needed: boolean;
    available: boolean;
    /** Why Nu cannot write one, when `available` is false. */
    reason?: 'notInstruction' | 'locked' | 'noText' | 'disabled';
    /** Briefs are written here without anyone asking, when an item's text changes. */
    automatic: boolean;
    /** The text is longer than one brief is written from: its end would not be read. */
    cutOff?: boolean;
    /** The most writing one can cost, in credits. */
    estimatedCredits?: number;
    /** Whether the workspace holds enough credits for the estimate. */
    affordable?: boolean;
}
/** A brief Nu drafted, not yet saved as the item's. */
export interface KnowledgeAiBriefDraft {
    brief: string;
    /** Names the text the draft was written from. Hand it back when saving. */
    sourceHash: string;
    billedCredits: number;
    /** The text was longer than one brief is written from: its end was not read. */
    cutOff: boolean;
}
/** Nu's restructured text, not yet applied to the item. */
export interface KnowledgeAiTextProposal {
    source: KnowledgeAiTextSource;
    markdown: string;
    /** The same text as the block editor's document, for showing it as it would appear. */
    blocks: KnowledgeContent['blocks'];
    blockCount: number;
    cutOff: {
        markdown: boolean;
        blocks: boolean;
    };
    /** How much of the original wording the proposal kept (shares, 0 to 1). */
    wording: {
        wordsBefore: number;
        wordsAfter: number;
        kept: number;
        added: number;
    };
    chunks: number;
    /** Parts Nu did not restructure, left as they were. */
    chunksKept: number;
    /** How long the run took, in milliseconds. */
    durationMs?: number;
    billedCredits: number;
    /** Send back with `markdown` to apply the proposal. */
    token: string;
}
export interface KnowledgeContent {
    /** The block editor's document. Opaque to the API. */
    blocks: Record<string, unknown>[];
    /** Markdown generated from `blocks`; what search and AI read. */
    markdown: string;
}
/**
 * A knowledge item as it appears in a list: everything except its content.
 */
export interface KnowledgeItemSummary {
    /** Unique identifier */
    id: ObjectId;
    /** Workspace the item belongs to */
    workspaceId: ObjectId;
    /** Project the item belongs to; null for workspace-level knowledge */
    projectId: ObjectId | null;
    /** `workspace` when the item belongs to the workspace itself (`projectId` is null) */
    scope: KnowledgeScope;
    /** Item title */
    title: string;
    /** Stable identifier within the project, derived from the first title */
    slug: string;
    knowledgeClass: KnowledgeClass;
    visibility: KnowledgeVisibility;
    status: KnowledgeStatus;
    /** User answerable for the item */
    ownerId: ObjectId;
    /** User who created the item */
    creatorId: ObjectId;
    /** Public profile of the owner (the id if the profile could not be loaded) */
    owner?: PublicUser | ObjectId;
    /** Public profile of the creator (the id if the profile could not be loaded) */
    creator?: PublicUser | ObjectId;
    /** ISO date the item is due for review, if set */
    reviewBy: string | null;
    /** ISO date the item was last verified */
    verifiedAt: string | null;
    /** User who last verified the item */
    verifiedById: ObjectId | null;
    /** Order among Instruction items; lower loads first */
    rank: number;
    /** The item's inheritance record: its chain up to the project and workspace */
    inheritanceId?: ObjectId | null;
    /** Set on an item promoted from a document asset; its body mirrors that document and cannot be edited */
    sourceAssetId?: ObjectId | null;
    /** ISO date the source asset was deleted. The item keeps its last text. */
    sourceDetachedAt?: string | null;
    /** The source asset's name, when it still exists */
    sourceAsset?: {
        id: ObjectId;
        name: string;
        status: string;
        /** 'image', 'video', 'document'… which viewer shows it. */
        mediaType?: string;
        /** The sides that can open the file. The item is never visible to a side the file is not. */
        visibility?: string[];
        /** The file's Markdown rendition report, when the document pipeline wrote one. */
        markdown?: KnowledgeMarkdownReport | null;
    } | null;
    /**
     * On an item that wraps a file: what its text was read from the file with.
     * `pdftotext` is the plain extracted text; `markdown`, `tagged` and `layout`
     * are the sources of a Markdown rendition; `ai` is text Nu restructured,
     * which is not read again from the file.
     */
    textConverter?: 'pdftotext' | KnowledgeMarkdownSource | 'ai' | null;
    /**
     * On an item that wraps a file: which of its two renditions the item is for
     * its readers, the file itself or the text read from it. The other is secondary.
     */
    primaryDocument?: 'file' | 'text';
    /** On an item that wraps a file: whether the original file is discussed in Knowledge. */
    discussionEnabled?: boolean;
    /** The item's own discussions, one chat per side, once each has been opened. */
    chats?: {
        creator?: ObjectId;
        reviewer?: ObjectId;
    } | null;
    /** Workspace items only: which projects hold a reference to the item. */
    shareMode?: KnowledgeShareMode;
    /** Workspace items only: the projects whose reference still follows the item. */
    sharedProjectIds?: ObjectId[];
    /** Workspace items only: projects may not break their reference off. */
    shareRequired?: boolean;
    /**
     * Set on a reference: a project item that is a copy of a workspace item
     * shared with the project. It is locked while it follows that original.
     */
    sourceItemId?: ObjectId | null;
    /** ISO date the project broke the reference off to edit its own copy; null while it follows the original. */
    sourceItemDetachedAt?: string | null;
    /** On a broken-off copy: ISO date the original's title or content last changed after the break. */
    sourceChangedAt?: string | null;
    /** The workspace original a reference came from, when it still exists. */
    sourceItem?: {
        id: ObjectId;
        title: string;
        shareRequired: boolean;
    } | null;
    /** The revision the item's content is now. Send it back as `baseRevisionId` when saving an edit. */
    currentRevisionId?: ObjectId | null;
    /** The revision that was last verified. */
    verifiedRevisionId?: ObjectId | null;
    /** How many revisions the item has had. */
    revisionCount?: number;
    /** How many numbered releases the item has had. */
    releaseCount?: number;
    /** The item's latest release, when it has one. */
    latestRelease?: {
        id: ObjectId;
        number: number;
        revisionId: ObjectId;
        note: string | null;
        createdAt: string;
    } | null;
    /** Changes to an Instruction item that wait for approval. Always 0 for a Reference item. */
    pendingProposalCount?: number;
    /** The users following the item. */
    followers?: ObjectId[];
    /** IDs of the tags the item is filed under: its project's tags, or the workspace's for a workspace item. */
    tags?: ObjectId[];
    /** ISO date */
    createdAt: string;
    /** ISO date */
    updatedAt: string;
}
/**
 * A change to an Instruction item that waits for a person. Made when the
 * change is asked for with a delegated credential (an assistant, an API
 * token); someone who manages Instruction items approves or rejects it.
 */
export interface KnowledgeItemProposal {
    id: ObjectId;
    itemId: ObjectId;
    authorId: ObjectId;
    author?: PublicUser | ObjectId;
    /** Asked for with a delegated credential rather than in a person's session. */
    viaAssistant: boolean;
    /** The new title, or null when the title is unchanged. */
    title: string | null;
    /** The new content, or null when only the title changes. */
    content: Partial<KnowledgeContent> | null;
    note: string | null;
    /** The item's revision the change was written against. */
    baseRevisionId: ObjectId | null;
    /** The item has changed since: the proposal can only be rejected. */
    stale: boolean;
    status: 'pending' | 'approved' | 'rejected';
    decidedById: ObjectId | null;
    decidedBy?: PublicUser | ObjectId | null;
    decidedAt: string | null;
    decisionNote: string | null;
    /** Approved: the revision it became. */
    revisionId: ObjectId | null;
    createdAt: string;
}
/**
 * What an update answers with. `proposal` is present when the change was not
 * applied but kept for approval (HTTP 202): the item is then as it still stands.
 */
export type KnowledgeItemUpdateResult = KnowledgeItem & {
    proposal?: KnowledgeItemProposal;
};
/** A numbered release of a knowledge item: one of its revisions, stamped. */
export interface KnowledgeItemRelease {
    id: ObjectId;
    itemId: ObjectId;
    /** 1, 2, 3… within the item. */
    number: number;
    /** The revision that was released. */
    revisionId: ObjectId;
    /** What the release is, in the releaser's words. */
    note: string | null;
    releasedById: ObjectId | null;
    /** Public profile of who released it (the id if the profile could not be loaded). */
    releasedBy?: PublicUser | ObjectId | null;
    /** On a reference: the workspace original's release this one follows. */
    sourceReleaseId?: ObjectId | null;
    /** ISO date */
    createdAt: string;
}
/**
 * A project file a knowledge item's text shows. An image block that shows a
 * project file carries `knowledge-asset:<assetId>` as its address; this says
 * whether the file can be drawn and from where.
 */
export interface KnowledgeMedia {
    assetId: string;
    /**
     * `ready` has a `keyPath`; `processing` is uploaded and not yet converted;
     * `removed` was deleted from the project, or is not one of its files.
     */
    state: 'ready' | 'processing' | 'removed';
    name?: string;
    mediaType?: string;
    /** Path of the file to show, under the instance's media address. */
    keyPath?: string;
}
/** An item as an assistant's context lists it. */
export interface KnowledgeContextEntry {
    id: string;
    slug: string;
    title: string;
    /** `workspace` for an item the workspace shares with the project and the project has not broken off. */
    source: 'workspace' | 'project';
    /** Drafts are never in a context. `needsReview` may be out of date. */
    status: 'verified' | 'needsReview';
    /** The names of the item's tags. */
    tags: string[];
}
/** A project's knowledge for an assistant about to work on it. */
export interface KnowledgeProjectContext {
    projectId: string;
    /** Standing instructions with their text, in the order to apply them: the workspace's first. */
    instructions: (KnowledgeContextEntry & {
        text: string;
    })[];
    /** Instructions too long to load within the budget. Read one as any item. */
    instructionsNotLoaded: KnowledgeContextEntry[];
    /** Reference material, without its text. At most 50 items; with a `query`, those matching it first. */
    references: KnowledgeContextEntry[];
    /** How many reference items there are in all, listed or not. */
    referenceCount: number;
    /** With a `query`: how many reference items matched it. */
    referencesMatched?: number;
}
/** How to ask for a project's context. */
export interface GetKnowledgeProjectContextParams {
    /** Tag names or ids: keeps the items carrying one of them, and the items with no tag. */
    tags?: string[];
    /** The work at hand, in a few words: reference items that match it are listed first. */
    query?: string;
    /** Load every instruction's text, whatever its length. */
    full?: boolean;
}
/** One image to upload into a knowledge item's text, described as a project upload describes a file. */
export interface KnowledgeMediaUploadFile {
    /** The caller's own number for the file, echoed in its result. */
    id: number;
    name: string;
    checksum: string;
    sizeInMB: number;
}
/** The outcome for one image: its project asset and, unless the project already held it, where to send the bytes. */
export interface KnowledgeMediaUploadResult {
    id: number;
    name: string;
    status: 'success' | 'fail';
    error?: string;
    asset?: {
        id: string;
        name: string;
    };
    /** The project already holds this image: `asset` is that file and nothing is uploaded. */
    referencesExistingAsset?: boolean;
    signedUrlData?: {
        key: string;
        uploadId: string;
        urls: string[];
        assetId?: string;
    };
}
/**
 * A knowledge item with its content.
 */
export interface KnowledgeItem extends KnowledgeItemSummary {
    content: KnowledgeContent;
    /** The project files the text shows. Empty on a workspace item. */
    media?: KnowledgeMedia[];
    /** The item's rules restated by Nu for assistants, loaded in the text's place while current */
    aiBrief?: string | null;
    /** The text has changed since the brief was written, so the brief is no longer loaded */
    aiBriefStale?: boolean;
    aiBriefAt?: string | null;
}
