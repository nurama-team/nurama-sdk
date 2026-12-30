import type { ObjectId } from './common';
import type { PaginatedResult } from './pagination';
import type { TaskLink } from './board';
import type { PublicUser } from './user';
/**
 * Represents a task entity.
 */
export interface Task {
    /**
     * The unique identifier of the task
     * @format objectId
     */
    id: ObjectId;
    /**
     * The creators user ID.
     * @format objectId
     */
    creatorId?: ObjectId;
    /**
     * The ID of the project the task belongs to.
     * @format objectId
     */
    projectId?: ObjectId;
    /**
     * The ID of the resource where the task was created.
     * @format objectId
     */
    originId?: ObjectId;
    /**
     * The type of resource the task originated from.
     */
    originType?: string;
    /**
     * The ID of the resource the task is related to.
     * For example if the task was related to a particular asset this would be the asset ID.
     * @format objectId
     */
    relatedToId?: ObjectId;
    /**
     * The type of resource the task is related to.
     */
    relatedToType?: string;
    /**
     * Status of the task.
     */
    status?: string;
    /**
     * Short description of the task.
     */
    subject?: string;
    /**
     * Body of the task.
     */
    body?: string;
    /**
     * Rich description for board tasks.
     */
    description?: string;
    /**
     * Auto-incrementing task number per project (#1, #2, ...).
     */
    taskNumber?: number;
    /**
     * Board ID this task belongs to (null for legacy mention tasks).
     * @format objectId
     */
    boardId?: ObjectId;
    /**
     * Column ID on the board.
     * @format objectId
     */
    columnId?: ObjectId;
    /**
     * Sort order within a column.
     */
    sortOrder?: number;
    /**
     * User ID assigned to this task.
     * @format objectId
     */
    assignedToId?: ObjectId;
    /**
     * Populated assigned user object.
     */
    assignedTo?: PublicUser;
    /**
     * Linked tasks.
     */
    links?: TaskLink[];
    /**
     * The task's priority: an option from the project's priority list. Null
     * when it has none. Used when the project has task priority turned on.
     * @format objectId
     */
    priorityOptionId?: ObjectId | null;
    /** The priority option, on responses that list or return a task with one. */
    priority?: TaskFieldOption;
    /** The rank of the task's priority (higher is more urgent). Null when it has none. */
    priorityRank?: number | null;
    /**
     * The task's type: an option from the project's type list. Null when it
     * has none. Used when the project has task types turned on.
     * @format objectId
     */
    typeOptionId?: ObjectId | null;
    /** The type option, on responses that list or return a task with one. */
    type?: TaskFieldOption;
    /**
     * The day the task is due, as YYYY-MM-DD. Null when it has none. Used when
     * the project has due dates turned on.
     */
    dueDate?: string | null;
    /**
     * The timestamp when the task was created.
     * @format int64
     */
    createdAt?: number;
    /**
     * The timestamp when the task was last updated.
     * @format int64
     */
    updatedAt?: number;
}
/** A task field whose value is a choice from a per-project list. */
export type TaskOptionField = 'priority' | 'type';
/**
 * One choice in a project's list for a task field: a priority (Urgent, High,
 * ...) or a type (Feature, Bug, ...).
 */
export interface TaskFieldOption {
    /** @format objectId */
    id: ObjectId;
    /** @format objectId */
    projectId: ObjectId;
    field: TaskOptionField;
    label: string;
    /** Hex colour, one of the board column colours. */
    color: string;
    /**
     * For priority, higher is more urgent and tasks sort by it. For type, the
     * position in the list, counting from 1.
     */
    rank: number;
    /**
     * True once the team removed the option while tasks still used it. It is
     * no longer offered, and those tasks keep showing it.
     */
    archived: boolean;
}
/**
 * Represents a paginated list of Task items.
 */
export type Tasks = PaginatedResult & {
    results?: Task[];
};
