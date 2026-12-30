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
         * What an assistant should know before working on a project, in one
         * answer: the text of its standing instructions and an index of its
         * reference items. Drafts are never included.
         * @param {string} projectId - The project.
         * @param {GetKnowledgeProjectContextParams} [params] - `tags` (names or ids) keeps the items carrying one of
         *   them and the items with no tag; `query` lists the reference items matching the work at hand first
         *   (the index stops at 50); `full` loads every instruction's text, whatever its length.
         * @returns {Promise<KnowledgeProjectContext>}
         */
        async getProjectContext(projectId, params) {
            if (!projectId)
                throw new Error('Project ID is required.');
            return client._request({
                method: 'GET',
                endpoint: `/v1/knowledge/project/${projectId}/context`,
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
         * Lists the templates a new knowledge item can be started from, without
         * their text. They are the same for every workspace.
         * @returns {Promise<KnowledgeTemplateSummary[]>} The published templates.
         */
        async getTemplates() {
            const response = await client._request({
                method: 'GET',
                endpoint: '/v1/knowledge/templates',
                sendJWT: true,
            });
            return response.results;
        },
        /**
         * Retrieves a template with its text. To start an item from it, create the
         * item with the template's title, class and `content: { markdown }`.
         * @param {string} templateId - The template.
         * @returns {Promise<KnowledgeTemplate>} The template.
         */
        async getTemplate(templateId) {
            if (!templateId)
                throw new Error('Template ID is required.');
            return client._request({
                method: 'GET',
                endpoint: `/v1/knowledge/templates/${templateId}`,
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
         * @returns {Promise<KnowledgeItemUpdateResult>} The updated item. When the change is new text for an
         *   Instruction item in effect, asked for with an API token, it is not applied: the item comes back
         *   as it stands, with the `proposal` that now waits for approval.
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
         * Lists the changes to an Instruction item that wait, or waited, for approval, newest first.
         * @param {string} knowledgeItemId - The item.
         * @param {{ status?: 'pending' | 'approved' | 'rejected' }} [params] - Only those in this status.
         * @returns {Promise<KnowledgeItemProposal[]>}
         */
        async getProposals(knowledgeItemId, params) {
            if (!knowledgeItemId)
                throw new Error('Knowledge item ID is required.');
            return client._request({
                method: 'GET',
                endpoint: `/v1/knowledge/${knowledgeItemId}/proposals`,
                params,
                sendJWT: true,
            });
        },
        /**
         * Approves a proposed change: it becomes the item's content. Only in a person's own session.
         * @returns {Promise<KnowledgeItemUpdateResult>} The item as it now is, with the decided proposal.
         */
        async approveProposal(knowledgeItemId, proposalId, data = {}) {
            if (!knowledgeItemId || !proposalId)
                throw new Error('Knowledge item ID and proposal ID are required.');
            return client._request({
                method: 'POST',
                endpoint: `/v1/knowledge/${knowledgeItemId}/proposals/${proposalId}/approve`,
                body: data,
                sendJWT: true,
            });
        },
        /**
         * Rejects a proposed change. The item is unchanged. Only in a person's own session.
         * @returns {Promise<KnowledgeItemProposal>} The decided proposal.
         */
        async rejectProposal(knowledgeItemId, proposalId, data = {}) {
            if (!knowledgeItemId || !proposalId)
                throw new Error('Knowledge item ID and proposal ID are required.');
            return client._request({
                method: 'POST',
                endpoint: `/v1/knowledge/${knowledgeItemId}/proposals/${proposalId}/reject`,
                body: data,
                sendJWT: true,
            });
        },
        /**
         * Where an Instruction item's AI brief stands and what writing one would cost.
         * The brief is the item's rules restated by Nu, loaded for assistants in the
         * text's place until the text changes. Costs nothing.
         * @param {string} knowledgeItemId - The item.
         * @returns {Promise<KnowledgeAiBriefState>} `available: false` with a reason when Nu cannot write one.
         */
        async getAiBrief(knowledgeItemId) {
            if (!knowledgeItemId)
                throw new Error('Knowledge item ID is required.');
            return client._request({
                method: 'GET',
                endpoint: `/v1/knowledge/${knowledgeItemId}/ai-brief`,
                sendJWT: true,
            });
        },
        /**
         * Has Nu draft an Instruction item's AI brief from its current text. Bills
         * the workspace and stores nothing: pass the draft to `saveAiBrief`.
         * @param {string} knowledgeItemId - The item.
         * @returns {Promise<KnowledgeAiBriefDraft>} The draft, with the hash that names the text it was written from.
         */
        async generateAiBrief(knowledgeItemId) {
            if (!knowledgeItemId)
                throw new Error('Knowledge item ID is required.');
            return client._request({
                method: 'POST',
                endpoint: `/v1/knowledge/${knowledgeItemId}/ai-brief`,
                sendJWT: true,
            });
        },
        /**
         * Makes a brief the item's: Nu's draft as it came or edited, or one a
         * person wrote. No model call and no charge.
         * @param {string} knowledgeItemId - The item.
         * @param {Object} brief - Its `text`, and for a draft from `generateAiBrief` its `sourceHash`,
         *   so a draft of text that has since changed is refused.
         * @returns {Promise<KnowledgeItem>} The item with its brief.
         */
        async saveAiBrief(knowledgeItemId, brief) {
            if (!knowledgeItemId)
                throw new Error('Knowledge item ID is required.');
            return client._request({
                method: 'PUT',
                endpoint: `/v1/knowledge/${knowledgeItemId}/ai-brief`,
                body: { brief },
                sendJWT: true,
            });
        },
        /**
         * Removes an item's AI brief: assistants load its text again.
         * @param {string} knowledgeItemId - The item.
         * @returns {Promise<KnowledgeItem>} The item without a brief.
         */
        async removeAiBrief(knowledgeItemId) {
            if (!knowledgeItemId)
                throw new Error('Knowledge item ID is required.');
            return client._request({
                method: 'DELETE',
                endpoint: `/v1/knowledge/${knowledgeItemId}/ai-brief`,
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
         * Starts uploading images into a project item's text. Each becomes a project
         * file in the item's folder ("Knowledge/<title>"). Send the bytes with
         * `asset.multipartUpload` and `asset.completeUpload`, then show the asset in an
         * image block whose address is `knowledge-asset:<assetId>`. A result marked
         * `referencesExistingAsset` needs no upload: the project already holds the image.
         * @param {string} knowledgeItemId - The item.
         * @param {KnowledgeMediaUploadFile[]} files - Up to 10 images.
         * @returns {Promise<KnowledgeMediaUploadResult[]>} One result per file.
         */
        async createMediaUploads(knowledgeItemId, files) {
            if (!knowledgeItemId)
                throw new Error('Knowledge item ID is required.');
            return client._request({
                method: 'POST',
                endpoint: `/v1/knowledge/${knowledgeItemId}/media`,
                body: { files },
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
         * What Nu would read, and the most it would cost in credits, to
         * restructure an item's text as Markdown. Costs nothing.
         * @param {string} knowledgeItemId - The item.
         * @param {'file'|'text'} source - The file's plain text, or the item's own text.
         * @returns {Promise<KnowledgeAiTextEstimate>} `available: false` with a reason when Nu cannot run.
         */
        async getAiTextEstimate(knowledgeItemId, source) {
            if (!knowledgeItemId)
                throw new Error('Knowledge item ID is required.');
            return client._request({
                method: 'GET',
                endpoint: `/v1/knowledge/${knowledgeItemId}/ai-text?source=${source}`,
                sendJWT: true,
            });
        },
        /**
         * Has Nu restructure an item's text as Markdown. Bills the workspace and
         * returns a proposal; the item is not changed until it is applied.
         * @param {string} knowledgeItemId - The item.
         * @param {'file'|'text'} source - The file's plain text, or the item's own text.
         * @returns {Promise<KnowledgeAiTextProposal>} The proposal, with the token that applies it.
         */
        async runAiText(knowledgeItemId, source) {
            if (!knowledgeItemId)
                throw new Error('Knowledge item ID is required.');
            return client._request({
                method: 'POST',
                endpoint: `/v1/knowledge/${knowledgeItemId}/ai-text`,
                body: { source },
                sendJWT: true,
            });
        },
        /**
         * Makes a proposal from `runAiText` the item's text.
         * @param {string} knowledgeItemId - The item.
         * @param {Object} proposal - The proposal's `source`, `markdown` and `token`, unchanged, and
         *   optionally `makePrimary` to make the text the primary document of an item that wraps a file.
         * @returns {Promise<KnowledgeItem>} The updated item.
         */
        async applyAiText(knowledgeItemId, proposal) {
            if (!knowledgeItemId)
                throw new Error('Knowledge item ID is required.');
            return client._request({
                method: 'POST',
                endpoint: `/v1/knowledge/${knowledgeItemId}/ai-text/apply`,
                // Nested: the API rewrites top-level strings, and this text must arrive unchanged.
                body: {
                    source: proposal.source,
                    proposal: { markdown: proposal.markdown, token: proposal.token },
                    makePrimary: proposal.makePrimary,
                },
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
        /**
         * Files an item under a tag: one of its project's tags, or of the workspace's
         * for a workspace item. Tags are not content, so a verified item stays verified.
         * @param {string} knowledgeItemId - The item.
         * @param {string} tagId - The tag.
         * @returns {Promise<KnowledgeItem>} The item, with the tag among its `tags`.
         */
        async tagItem(knowledgeItemId, tagId) {
            if (!knowledgeItemId)
                throw new Error('Knowledge item ID is required.');
            if (!tagId)
                throw new Error('Tag ID is required.');
            return client._request({
                method: 'PUT',
                endpoint: `/v1/knowledge/${knowledgeItemId}/tag`,
                body: { tagId },
                sendJWT: true,
            });
        },
        /**
         * Takes a tag off an item.
         * @param {string} knowledgeItemId - The item.
         * @param {string} tagId - The tag.
         * @returns {Promise<KnowledgeItem>} The item.
         */
        async untagItem(knowledgeItemId, tagId) {
            if (!knowledgeItemId)
                throw new Error('Knowledge item ID is required.');
            if (!tagId)
                throw new Error('Tag ID is required.');
            return client._request({
                method: 'PUT',
                endpoint: `/v1/knowledge/${knowledgeItemId}/untag`,
                body: { tagId },
                sendJWT: true,
            });
        },
    };
}
//# sourceMappingURL=knowledge.js.map