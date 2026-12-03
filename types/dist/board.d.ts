import type { ObjectId } from './common';
import type { Task } from './task';
/**
 * Represents a kanban board within a project.
 */
export interface Board {
    /** Unique identifier */
    id: ObjectId;
    /** Project this board belongs to */
    projectId: ObjectId;
    /** User who created the board */
    creatorId: ObjectId;
    /** Board name */
    name: string;
    /** Optional board description */
    description?: string;
    /** Visibility settings - who can see this board */
    visibility: ('creator' | 'reviewer')[];
    /** Board status */
    status: 'active' | 'archived';
    /** Sort order among boards in a project */
    sortOrder: number;
    /** Columns on this board */
    columns?: BoardColumn[];
    /** @format int64 */
    createdAt?: number;
    /** @format int64 */
    updatedAt?: number;
}
/**
 * Represents a column within a kanban board.
 */
export interface BoardColumn {
    /** Unique identifier */
    id: ObjectId;
    /** Board this column belongs to */
    boardId: ObjectId;
    /** Column name */
    name: string;
    /** Optional column description */
    description?: string | null;
    /** Sort order within the board */
    sortOrder: number;
    /** Column color (hex) */
    color?: string;
    /** Whether new tasks land in this column by default */
    isDefault: boolean;
    /** Optional task status to auto-set when a task is moved to this column */
    taskStatus?: 'pending' | 'inProgress' | 'complete' | null;
    /** Number of tasks in this column */
    taskCount?: number;
}
/**
 * Board with tasks grouped by column.
 */
export interface BoardWithTasks extends Board {
    columns: (BoardColumn & {
        tasks: Task[];
    })[];
}
/**
 * An existing task that looks like a draft or newly created task — a possible
 * duplicate. Returned by the similar-task search and, as `similarTasks`, by
 * the task create endpoints. Advisory: it never blocks a create.
 */
export interface SimilarTask {
    id: ObjectId;
    taskNumber: number | null;
    subject: string;
    status: 'pending' | 'inProgress' | 'complete' | 'closed';
    /** True while the task is `pending` or `inProgress`. */
    isOpen: boolean;
    boardId: ObjectId;
    boardName: string | null;
    columnId: ObjectId | null;
    columnName: string | null;
    columnColor: string | null;
    assignedToId: ObjectId | null;
    /** ISO 8601 timestamp. */
    createdAt: string;
    /** How alike the titles are: 0.5 (the reporting threshold) to 1 (the same words). */
    score: number;
}
/**
 * An existing task Nu judged a generated draft to repeat, with why. Set on a
 * generated task as `possibleDuplicates` where the workspace or project has
 * task generation's "check for duplicates" on. Unlike a plain `SimilarTask`,
 * `score` can be low: Nu matches on meaning, not wording.
 */
export interface PossibleDuplicateTask extends SimilarTask {
    /** One sentence from Nu on what the two tasks have in common. */
    reason: string;
}
/**
 * Represents a link between two related tasks.
 */
export interface TaskLink {
    /** Unique identifier */
    id: ObjectId;
    /** Source task ID */
    taskId: ObjectId;
    /** Linked task ID */
    linkedTaskId: ObjectId;
    /** Type of relationship */
    linkType: 'related' | 'blocks' | 'blockedBy' | 'duplicate';
    /** The linked task object (populated) */
    linkedTask?: Task;
    /** @format int64 */
    createdAt?: number;
}
