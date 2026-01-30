

access_config =

{
    '/api/products':
    {
        'GET': ['root'],
        'POST': ['root'],
        'PUT': ['admin'],
        'PATCH': ['admin'],
        'DELETE': ['admin']
    },
    '/api/roles': {
        'GET': ['root'],
        'POST': ['root'],
        'PUT': ['root'],
        'DELETE': ['root']
    },
    '/api/user-roles': {
        'POST': ['root'],
        'DELETE': ['root']
    }


}



module.exports = access_config;