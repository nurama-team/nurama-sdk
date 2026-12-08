import NuramaClient from '../NuramaClient.js';
import { type FileAttachmentData } from './chat.js';
import { type Board, type BoardColumn, type BoardWithTasks, type SimilarTask, type Task } from '@nurama/types';
export interface CreateBoardData {
    projectId: string;
    name: string;
    description?: string;
    visibility?: ('creator' | 'reviewer')[];
    columns?: {
        name: string;
        description?: string;
        color?: string;
        isDefault?: boolean;
        taskStatus?: 'pending' | 'inProgress' | 'complete' | 'closed' | null;
        sortOrder?: number;
    }[];
}
export interface UpdateBoardData {
    name?: string;
    description?: string | null;
    visibility?: ('creator' | 'reviewer')[];
    status?: 'active' | 'archived';
    sortOrder?: number;
    /**
     * When narrowing visibility, opt into automatic cleanup of dependent tasks,
     * assignees, and relations. If omitted (or false) and dependents exist, the
     * server returns 409 with a structured `errorData.blockers` payload.
     */
    cascade?: boolean;
}
export interface AddColumnData {
    name: string;
    description?: string;
    color?: string;
    isDefault?: boolean;
    taskStatus?: 'pending' | 'inProgress' | 'complete' | 'closed' | null;
    sortOrder?: number;
    /** When true, reviewer-role users may create tasks in this column on a reviewer-visibility board. */
    reviewersCanContribute?: boolean;
}
export interface UpdateColumnData {
    name?: string;
    description?: string | null;
    color?: string | null;
    isDefault?: boolean;
    taskStatus?: 'pending' | 'inProgress' | 'complete' | 'closed' | null;
    sortOrder?: number;
    /** When true, reviewer-role users may create tasks in this column on a reviewer-visibility board. */
    reviewersCanContribute?: boolean;
}
export interface ReorderColumnsData {
    columns: {
        id: string;
        sortOrder: number;
    }[];
}
export interface GetSimilarTasksParams {
    /** The draft task title to compare against existing tasks. */
    subject: string;
    /** A task to leave out of the results, e.g. the one whose title is being edited. */
    excludeTaskId?: string;
    /** 1–20, default 5. */
    limit?: number;
}
export interface SimilarTasksResponse {
    /** Best match first. Empty when nothing is close enough. */
    results: SimilarTask[];
}
/** A created task, with the existing tasks it looks like (possible duplicates). */
/**
 * The first message in a new task's chat, carrying what was attached while
 * creating it. Present only when `attachments` or `quotes` were sent.
 */
export interface TaskFirstMessage {
    messageId?: string;
    /**
     * One entry per file sent, with its signed upload links (`signedUrlData`)
     * and the asset created for it — the same shape `chat.createMessage`
     * returns. Upload each with `asset.multipartUpload` and finish with
     * `asset.completeUpload`.
     */
    attachmentData?: Array<{
        asset?: {
            id: string;
        };
        signedUrlData?: {
            urls: string[];
            key: string;
            uploadId: string;
        };
    }> | null;
    /** Quotes left out because the quote rules did not allow them, and why. */
    skippedQuotes?: {
        id: string;
        reason: string;
    }[];
    /** The message could not be posted. The task exists. */
    error?: {
        code: string;
        message: string;
    };
}
/** What a new task's first message can carry: files to upload, and messages to quote. */
export interface TaskFirstMessageInput {
    /**
     * Files to attach while creating the task, posted as the first message in
     * its chat. Up to 6, same shape as a chat message's attachments.
     */
    attachments?: FileAttachmentData[];
    /**
     * Messages to quote in that first message — typically the one the task was
     * made from, so its files show with the task. Up to 3.
     */
    quotes?: string[];
}
export type CreatedBoardTask = Task & {
    similarTasks?: SimilarTask[];
    firstMessage?: TaskFirstMessage;
};
export interface CreateBoardTaskData extends TaskFirstMessageInput {
    subject: string;
    description?: string;
    assignedToId?: string;
    columnId?: string;
    /** Optional announce flag. When supplied, after the task is created
     *  the server posts a Nu reply in `chatId` threaded under `messageId`
     *  with this task as a single taskCard and links them via TaskRelation.
     *  Mirrors the same flag on `tasks.bulkCreate`. */
    announce?: {
        chatId: string;
        messageId: string;
    };
}
export interface AddExistingTaskData {
    taskId: string;
    columnId?: string;
}
export interface MoveTaskData {
    /** Required for same-board moves; optional when `targetBoardId` is
     *  set (server defaults to the target board's default column). */
    columnId?: string;
    sortOrder?: number;
    /** When supplied AND different from the URL `boardId`, the server
     *  performs a cross-board move — `boardId` and `columnId` are
     *  updated together. Omit for the original same-board move. */
    targetBoardId?: string;
}
export interface UpdateTaskDetailsData {
    subject?: string;
    description?: string | null;
    assignedToId?: string | null;
}
export interface LinkTaskData {
    linkedTaskId: string;
    linkType?: 'related' | 'blocks' | 'blockedBy' | 'duplicate';
}
export default function createBoardMethods(client: NuramaClient): {
    /**
     * Create a new board inside a project. If `columns` are omitted the
     * server seeds the standard four-column layout.
     */
    createBoard(data: CreateBoardData): Promise<Board>;
    /**
     * List boards in a project. Filters by visibility, free-text search,
     * and tag ids.
     */
    getProjectBoards(projectId: string, params?: {
        visibility?: string;
        search?: string;
        tags?: string[];
    }): Promise<Board[]>;
    /**
     * Duplicate detection for task creation: the tasks already on the
     * project's boards whose title looks like `subject`, best match first.
     * Matches on stemmed words and spelling, with no AI. Searches every
     * board the caller can see. Advisory — creating a task is never blocked.
     */
    getSimilarTasks(projectId: string, params: GetSimilarTasksParams): Promise<SimilarTasksResponse>;
    /**
     * List every task in a project across all boards. Use `boardId:
     * 'unassigned'` to fetch only tasks not yet placed on a board.
     */
    getProjectTasks(projectId: string, params?: {
        search?: string;
        status?: string;
        boardId?: string | "unassigned";
        columnId?: string;
        assignedToId?: string;
        visibility?: string;
        tags?: string[];
        /** Return only these tasks (up to 50). Tasks the caller may not see are left out. */
        ids?: string[];
        page?: number;
        limit?: number;
        sort?: Record<string, 1 | -1>;
    }): Promise<any>;
    /** Fetch a board with its columns and tasks populated. */
    getBoard(boardId: string): Promise<BoardWithTasks>;
    /**
     * Update a board's metadata. Set `cascade: true` to opt into
     * automatic cleanup of dependent tasks when narrowing visibility;
     * otherwise the server returns 409 with a `blockers` payload.
     */
    updateBoard(boardId: string, data: UpdateBoardData): Promise<Board>;
    /**
     * Delete a board. `disposition` controls what happens to its tasks:
     * `unassign` (default — tasks survive boardless), `delete`, or
     * `reassign` to another board/column.
     */
    deleteBoard(boardId: string, body?: {
        disposition?: "unassign" | "delete" | "reassign";
        targetBoardId?: string;
        targetColumnId?: string;
    }): Promise<{
        message: string;
        disposition: string;
        deletedTaskIds: string[];
        reassignedTaskIds: string[];
    }>;
    /** Add a column to a board. Appended at the end unless `sortOrder` is provided. */
    addColumn(boardId: string, data: AddColumnData): Promise<BoardColumn>;
    /** Reorder a board's columns. The request must include every column id. */
    reorderColumns(boardId: string, data: ReorderColumnsData): Promise<BoardColumn[]>;
    /** Update column metadata (name, color, task-status mapping, etc.). */
    updateColumn(boardId: string, columnId: string, data: UpdateColumnData): Promise<BoardColumn>;
    /**
     * Delete a column. If the column holds tasks, pass `targetColumnId`
     * to move them; otherwise the call fails.
     */
    deleteColumn(boardId: string, columnId: string, targetColumnId?: string): Promise<void>;
    /** List tasks on a board, optionally narrowed by column / assignee / tag / status / search. */
    getBoardTasks(boardId: string, params?: {
        columnId?: string;
        search?: string;
        status?: string;
        assignedToId?: string;
        tags?: string[];
    }): Promise<Task[]>;
    /**
     * Create a task directly on a board. When `announce` is supplied the
     * server also posts a Nu reply in the named chat threaded under the
     * given message, with this task linked via TaskRelation.
     *
     * The returned task carries `similarTasks`: existing tasks it looks
     * like. To warn before creating, call `getSimilarTasks` first.
     */
    createBoardTask(boardId: string, data: CreateBoardTaskData): Promise<CreatedBoardTask>;
    /** Attach an existing project task to a board (no new task is created). */
    addExistingTaskToBoard(boardId: string, data: AddExistingTaskData): Promise<Task>;
    /** Move a task to a different column on the same board. */
    moveTask(boardId: string, taskId: string, data: MoveTaskData): Promise<Task>;
    /** Detach a task from a board. The task itself is preserved as boardless. */
    removeTaskFromBoard(boardId: string, taskId: string): Promise<Task>;
    /** Attach a tag to a board. */
    tagBoard(boardId: string, tagId: string): Promise<Board>;
    /** Detach a tag from a board. */
    untagBoard(boardId: string, tagId: string): Promise<Board>;
    /** Follow a board to receive notifications about its tasks. */
    followBoard(boardId: string): Promise<Board>;
    /** Stop following a board. */
    unfollowBoard(boardId: string): Promise<Board>;
};
//# sourceMappingURL=board.d.ts.map