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
export default function createKnowledgeMethods(client) {
    return {
        /**
         * Creates a knowledge item in a project, or in a workspace when
         * `workspaceId` is given instead of `projectId`.
         * @param {CreateKnowledgeItemData} data - The item to create.
         * @returns {Promise<KnowledgeItem>} The created item.
         */
        async createItem(data) {
            if (!data.projectId === !data.workspaceId)
                throw new Error('Exactly one of project ID and workspace ID is required.');
            if (!data.title)
                throw new Error('Title is required.');
            return client._request({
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
        async promoteAsset(data) {
            if (!data.assetId)
                throw new Error('Asset ID is required.');
            return client._request({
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
        async getProjectItems(projectId, params) {
            if (!projectId)
                throw new Error('Project ID is required.');
            return client._request({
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
        async getWorkspaceItems(workspaceId, params) {
            if (!workspaceId)
                throw new Error('Workspace ID is required.');
            return client._request({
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
        async getItem(knowledgeItemId) {
            if (!knowledgeItemId)
                throw new Error('Knowledge item ID is required.');
            return client._request({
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
        async updateItem(knowledgeItemId, data) {
            if (!knowledgeItemId)
                throw new Error('Knowledge item ID is required.');
            return client._request({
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
        async deleteItem(knowledgeItemId) {
            if (!knowledgeItemId)
                throw new Error('Knowledge item ID is required.');
            return client._request({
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
        async getReleases(knowledgeItemId) {
            if (!knowledgeItemId)
                throw new Error('Knowledge item ID is required.');
            return client._request({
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
        async createRelease(knowledgeItemId, data = {}) {
            if (!knowledgeItemId)
                throw new Error('Knowledge item ID is required.');
            return client._request({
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
        async getItemChat(knowledgeItemId, visibility) {
            if (!knowledgeItemId)
                throw new Error('Knowledge item ID is required.');
            return client._request({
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
        async getImportPreview(knowledgeItemId) {
            if (!knowledgeItemId)
                throw new Error('Knowledge item ID is required.');
            return client._request({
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
        async importMarkdown(knowledgeItemId, options = {}) {
            if (!knowledgeItemId)
                throw new Error('Knowledge item ID is required.');
            return client._request({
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
        async followItem(knowledgeItemId) {
            if (!knowledgeItemId)
                throw new Error('Knowledge item ID is required.');
            return client._request({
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
        async unfollowItem(knowledgeItemId) {
            if (!knowledgeItemId)
                throw new Error('Knowledge item ID is required.');
            return client._request({
                method: 'PUT',
                endpoint: `/v1/knowledge/${knowledgeItemId}/unfollow`,
                sendJWT: true,
            });
        },
    };
}
//# sourceMappingURL=knowledge.js.map