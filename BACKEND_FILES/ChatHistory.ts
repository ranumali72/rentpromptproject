import { CollectionConfig } from 'payload/types';

const ChatHistory: CollectionConfig = {
    slug: 'chatHistory',
    admin: {
        useAsTitle: 'title',
        defaultColumns: ['title', 'mode', 'user', 'createdAt'],
    },
    access: {
        // Users can only read their own chat history
        read: ({ req: { user } }) => {
            if (!user) return false;
            if (user.role === 'admin') return true;
            return {
                user: {
                    equals: user.id,
                },
            };
        },
        // Users can only create their own chat history
        create: ({ req: { user } }) => {
            return !!user;
        },
        // Users can only update their own chat history
        update: ({ req: { user } }) => {
            if (!user) return false;
            if (user.role === 'admin') return true;
            return {
                user: {
                    equals: user.id,
                },
            };
        },
        // Users can only delete their own chat history
        delete: ({ req: { user } }) => {
            if (!user) return false;
            if (user.role === 'admin') return true;
            return {
                user: {
                    equals: user.id,
                },
            };
        },
    },
    fields: [
        {
            name: 'user',
            type: 'relationship',
            relationTo: 'users',
            required: true,
            hasMany: false,
            admin: {
                position: 'sidebar',
            },
        },
        {
            name: 'title',
            type: 'text',
            required: true,
            admin: {
                description: 'Auto-generated from first prompt',
            },
        },
        {
            name: 'mode',
            type: 'select',
            required: true,
            options: [
                {
                    label: 'Single Model',
                    value: 'single',
                },
                {
                    label: 'Multi-Compare',
                    value: 'compare',
                },
            ],
            defaultValue: 'compare',
        },
        {
            name: 'messages',
            type: 'array',
            required: true,
            fields: [
                {
                    name: 'role',
                    type: 'select',
                    required: true,
                    options: [
                        {
                            label: 'User',
                            value: 'user',
                        },
                        {
                            label: 'Assistant',
                            value: 'assistant',
                        },
                    ],
                },
                {
                    name: 'content',
                    type: 'textarea',
                    required: true,
                },
                {
                    name: 'modelId',
                    type: 'text',
                    admin: {
                        description: 'Model ID that generated this response (for assistant messages)',
                    },
                },
                {
                    name: 'modelName',
                    type: 'text',
                    admin: {
                        description: 'Model display name',
                    },
                },
                {
                    name: 'timestamp',
                    type: 'date',
                    required: true,
                    admin: {
                        date: {
                            pickerAppearance: 'dayAndTime',
                        },
                    },
                },
            ],
        },
        {
            name: 'systemPrompt',
            type: 'textarea',
            admin: {
                description: 'System prompt used in this conversation',
            },
        },
        {
            name: 'settings',
            type: 'json',
            admin: {
                description: 'Model settings (temperature, maxTokens, topP)',
            },
        },
        {
            name: 'selectedModels',
            type: 'array',
            required: true,
            fields: [
                {
                    name: 'modelId',
                    type: 'text',
                    required: true,
                },
            ],
        },
    ],
    timestamps: true,
};

export default ChatHistory;
