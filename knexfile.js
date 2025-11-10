module.exports = {
    development: {
        client: 'mysql2',
        connection: {
            database: 'lynksorg1',
            user: 'root',
            host: "localhost",
            port: "3306",
            password: '',
        },
        migrations: {
            directory: './src/migrations',
        },
        seeds: {
            directory: './src/seeders'
        }
    },

    staging: {
        client: 'mysql2',
        connection: {
            database: 'lynksorg_new',
            user: 'root',
            host: "localhost",
            port: "3306",
            password: 'root'
        },
        migrations: {
            directory: './src/migrations',
        },
        seeds: {
            directory: './src/seeders'
        }
    },

    staging_prod: {
        client: 'mysql2',
        connection: {
            database: 'lynksprod',
            user: 'root',
            host: "localhost",
            port: "3306",
            password: 'root'
        },
        migrations: {
            directory: './src/migrations',
        },
        seeds: {
            directory: './src/seeders'
        }
    },

    // production: {
    //     client: 'mysql2',
    //     connection: {
    //         database: 'u735951353_hiqlynks_prod',
    //         user: 'u735951353_hiqlynks',
    //         password: '#Jz8d#N8',
    //         host: '82.197.82.76',
    //         port: '3306',
    //     },
    //     migrations: {
    //         directory: './src/migrations',
    //     },
    //     seeds: {
    //         directory: './src/seeders',
    //     },
    // },

    production: {
        client: 'mysql2',
        connection: {
            database: 'lynksorg',
            user: 'root',
            password: 'Hiqlynks@12345',
            host: 'localhost',
            port: '3306',
        },
        migrations: {
            directory: './src/migrations',
        },
        seeds: {
            directory: './src/seeders',
        },
    },
};
