import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  // Users table
  await knex.schema.createTable('users', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.string('email', 255).notNullable().unique();
    table.string('password_hash', 255).notNullable();
    table.string('display_name', 100).notNullable();
    table.string('avatar_url', 500).nullable();
    table.string('preferred_currency', 3).notNullable().defaultTo('USD');
    table.string('timezone', 50).notNullable().defaultTo('UTC');
    table.jsonb('privacy_settings').notNullable().defaultTo(
      JSON.stringify({
        profileVisibility: 'public',
        showPlaytime: true,
        showSpending: true,
        showAchievements: true,
      })
    );
    table.jsonb('notification_preferences').notNullable().defaultTo(
      JSON.stringify({
        syncFailures: true,
        achievements: true,
        milestones: true,
        friendActivity: false,
      })
    );
    table.timestamps(true, true);

    // Indexes
    table.index('email');
    table.index('created_at');
  });

  // Platform Accounts table
  await knex.schema.createTable('platform_accounts', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table
      .enum('platform', ['steam', 'psn', 'xbox', 'riot', 'epic', 'ubisoft', 'nintendo'])
      .notNullable();
    table.string('platform_user_id', 255).notNullable();
    table.string('platform_username', 255).notNullable();
    table.text('access_token').notNullable(); // Encrypted
    table.text('refresh_token').nullable(); // Encrypted
    table.timestamp('token_expires_at').nullable();
    table.boolean('is_active').notNullable().defaultTo(true);
    table.timestamp('last_sync_at').nullable();
    table.enum('sync_status', ['idle', 'syncing', 'error']).notNullable().defaultTo('idle');
    table.text('sync_error').nullable();
    table.timestamps(true, true);

    // Indexes
    table.index('user_id');
    table.index('platform');
    table.index('last_sync_at');
    table.unique(['user_id', 'platform']);
  });

  // Games table
  await knex.schema.createTable('games', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.string('title', 500).notNullable();
    table.string('normalized_title', 500).notNullable();
    table.specificType('platforms', 'text[]').notNullable();
    table.specificType('genres', 'text[]').notNullable().defaultTo('{}');
    table.date('release_date').nullable();
    table.string('cover_image_url', 1000).nullable();
    table.string('developer', 255).nullable();
    table.string('publisher', 255).nullable();
    table.jsonb('metadata').notNullable().defaultTo('{}');
    table.timestamps(true, true);

    // Indexes
    table.index('normalized_title');
    table.index('genres', undefined, 'GIN');
  });

  // Game Sessions table
  await knex.schema.createTable('game_sessions', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.uuid('game_id').notNullable().references('id').inTable('games').onDelete('CASCADE');
    table
      .uuid('platform_account_id')
      .notNullable()
      .references('id')
      .inTable('platform_accounts')
      .onDelete('CASCADE');
    table.timestamp('start_time').notNullable();
    table.timestamp('end_time').nullable();
    table.integer('duration_minutes').notNullable();
    table.string('platform', 50).notNullable();
    table.string('platform_session_id', 255).nullable();
    table.jsonb('in_game_stats').nullable();
    table.timestamps(true, true);

    // Indexes
    table.index('user_id');
    table.index('game_id');
    table.index('platform_account_id');
    table.index('start_time');
    table.index(['user_id', 'start_time']);
  });

  // Achievements table
  await knex.schema.createTable('achievements', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.uuid('game_id').notNullable().references('id').inTable('games').onDelete('CASCADE');
    table
      .uuid('platform_account_id')
      .notNullable()
      .references('id')
      .inTable('platform_accounts')
      .onDelete('CASCADE');
    table.string('platform_achievement_id', 255).notNullable();
    table.string('name', 500).notNullable();
    table.text('description').notNullable();
    table.string('icon_url', 1000).nullable();
    table.timestamp('unlocked_at').notNullable();
    table.decimal('rarity', 5, 2).nullable();
    table.string('platform', 50).notNullable();
    table.jsonb('metadata').nullable();
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());

    // Indexes
    table.index('user_id');
    table.index('game_id');
    table.index('unlocked_at');
    table.unique(['user_id', 'platform_account_id', 'platform_achievement_id']);
  });

  // Purchases table
  await knex.schema.createTable('purchases', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.uuid('game_id').nullable().references('id').inTable('games').onDelete('SET NULL');
    table
      .uuid('platform_account_id')
      .notNullable()
      .references('id')
      .inTable('platform_accounts')
      .onDelete('CASCADE');
    table.string('item_name', 500).notNullable();
    table.enum('item_type', ['game', 'dlc', 'in-game', 'subscription']).notNullable();
    table.decimal('amount', 10, 2).notNullable();
    table.string('currency', 3).notNullable();
    table.decimal('amount_usd', 10, 2).notNullable();
    table.timestamp('purchase_date').notNullable();
    table.string('platform', 50).notNullable();
    table.string('platform_transaction_id', 255).nullable();
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());

    // Indexes
    table.index('user_id');
    table.index('game_id');
    table.index('purchase_date');
    table.index(['user_id', 'purchase_date']);
  });

  // Sync Jobs table
  await knex.schema.createTable('sync_jobs', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table
      .uuid('platform_account_id')
      .notNullable()
      .references('id')
      .inTable('platform_accounts')
      .onDelete('CASCADE');
    table
      .enum('status', ['pending', 'running', 'completed', 'failed'])
      .notNullable()
      .defaultTo('pending');
    table.enum('sync_type', ['full', 'incremental']).notNullable().defaultTo('full');
    table.timestamp('started_at').nullable();
    table.timestamp('completed_at').nullable();
    table.integer('items_synced').notNullable().defaultTo(0);
    table.jsonb('errors').notNullable().defaultTo('[]');
    table.integer('retry_count').notNullable().defaultTo(0);
    table.timestamp('next_retry_at').nullable();
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());

    // Indexes
    table.index('platform_account_id');
    table.index('status');
    table.index('next_retry_at');
    table.index('created_at');
  });

  // Widget Configurations table
  await knex.schema.createTable('widget_configs', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.jsonb('layout').notNullable().defaultTo('[]');
    table.timestamps(true, true);

    // Index
    table.unique('user_id');
  });

  // Notifications table
  await knex.schema.createTable('notifications', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table
      .enum('type', ['sync_failure', 'achievement', 'milestone', 'friend_activity'])
      .notNullable();
    table.string('title', 255).notNullable();
    table.text('message').notNullable();
    table.jsonb('data').notNullable().defaultTo('{}');
    table.boolean('is_read').notNullable().defaultTo(false);
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());

    // Indexes
    table.index('user_id');
    table.index('created_at');
    table.index(['user_id', 'is_read']);
  });

  // Friendships table
  await knex.schema.createTable('friendships', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.uuid('friend_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.enum('status', ['pending', 'accepted', 'blocked']).notNullable().defaultTo('pending');
    table.timestamps(true, true);

    // Indexes
    table.index('user_id');
    table.index('friend_id');
    table.index(['user_id', 'friend_id']);
  });
}

export async function down(knex: Knex): Promise<void> {
  // Drop tables in reverse order to handle foreign key constraints
  await knex.schema.dropTableIfExists('friendships');
  await knex.schema.dropTableIfExists('notifications');
  await knex.schema.dropTableIfExists('widget_configs');
  await knex.schema.dropTableIfExists('sync_jobs');
  await knex.schema.dropTableIfExists('purchases');
  await knex.schema.dropTableIfExists('achievements');
  await knex.schema.dropTableIfExists('game_sessions');
  await knex.schema.dropTableIfExists('games');
  await knex.schema.dropTableIfExists('platform_accounts');
  await knex.schema.dropTableIfExists('users');
}
