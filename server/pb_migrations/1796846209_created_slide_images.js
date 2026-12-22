migrate((app) => {
    const users = app.findCollectionByNameOrId('users')
    const collection = new Collection({
        type: 'base',
        name: 'slide_images',
        listRule: '@request.auth.id = user_id',
        viewRule: '@request.auth.id = user_id',
        createRule: '@request.auth.id != "" && @request.auth.id = @request.body.user_id',
        fields: [
            {
                name: 'user_id',
                type: 'relation',
                collectionId: users.id,
                required: true,
                maxSelect: 1,
                cascadeDelete: true,
            },
            {
                name: 'file',
                type: 'file',
                required: true,
                maxSelect: 1,
                maxSize: 5 * 1024 * 1024,
                mimeTypes: [
                    'image/png',
                    'image/jpeg',
                    'image/gif',
                    'image/webp',
                    'image/avif',
                    'image/bmp',
                    'image/x-icon',
                    'image/vnd.microsoft.icon',
                    'image/svg+xml',
                ],
            },
        ],
    })

    return app.save(collection)
}, (app) => {
    const collection = app.findCollectionByNameOrId('slide_images')

    return app.delete(collection)
})
