# Lynkorg-Backend

=> project Prerequisites

- Node version : 18

- Database: MYSQL

- npm run start
  OR
  node server.js
  OR
  npm run dev

# ===================== migration command =======================

1. For development server:
   knex migrate:latest
   knex seed:run
   knex migrate:rollback

2. for staging server:
   knex migrate:latest --env=staging
   knex seed:run --env=staging
   knex migrate:rollback --env=staging

3. for production server:
   knex migrate:latest --env=production
   knex seed:run --env=production
   knex migrate:rollback --env=production

# basic commands

# Generate a new migration file:

- knex migrate:make <create_users_table>

# Run the migration:

- knex migrate:latest

# Check Migration Status:

- knex migrate:status

# Rollback Last Batch of Migrations:

- knex migrate:rollback

# Rollback All Migrations:

- knex migrate:rollback --all

========================================================

# seeders cmd

# create seeders file

- knex seed:make <fileName>

# run seeder file

- knex seed:run

# Running a Specific Seeder File:

- knex seed:run --specific=<fileName>
