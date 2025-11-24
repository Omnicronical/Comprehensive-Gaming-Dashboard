import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  // Users table
  await knex.schema.createTable('users', (table) => {
    table.string('id', 36).primary();
    table.string('email', 255).notNullable().unique();
    table.string('password_hash', 255).notNullable();
    table.string('display_name', 100).notNullable();
    table.string('avatar_url', 500).nullable();
    table.string('preferred_currency', 3).notNullable().defaultTo('USD');
    table.string('timezone', 50).notNullable().defaultTo('UTC');
    table.text('privacy_settings').notNullable();
    table.text('notification_preferences').notNullable();
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at').notNullable().defaultTo(knex.fn.now());

    table.index('email');
    table.index('created_at');
  });

  // Platform Accounts table
  await knex.schema.createTable('platform_accounts', (table) => {
    table.string('id', 36).primary();
    table.string('user_id', 36).notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.string('platform', 20).notNullable();
    table.string('platform_user_id', 255).notNullable();
    table.string('platform_username', 255).notNullable();
    table.text('access_token').notNullable();
    table.text('refresh_token').nullable();
    table.timestamp('token_expires_at').nullable();
    table.boolean('is_active').notNullable().defaultTo(true);
    table.timestamp('last_sync_at').nullable();
    table.string('sync_status', 20).notNullable().defaultTo('idle');
    table.text('sync_error').nullable();
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at').notNullable().defaultTo(knex.fn.now());

    table.index('user_id');
    table.index('platform');
    table.index('last_sync_at');
    table.unique(['user_id', 'platform']);
  });

  // Games table
  await knex.schema.createTable('games', (table) => {
    table.string('id', 36).primary();
    table.string('title', 500).notNullable();
    table.string('normalized_title', 500).notNullable();
    table.text('platforms').notNullable(); // JSON array as text
    table.text('genres').notNullable().defaultTo('[]'); // JSON array as text
    table.date('release_date').nullable();
    table.string('cover_image_url', 1000).nullable();
    table.string('developer', 255).nullable();
    table.string('publisher', 255).nullable();
    table.text('metadata').notNullable().defaultTo('{}'); // JSON as text
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at').notNullable().defaultTo(knex.fn.now());

    table.index('normalized_title');
  });

  // Game Sessions table
  await knex.schema.createTable('game_sessions', (table) => {
    table.string('id', 36).primary();
    table.string('user_id', 36).notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.string('game_id', 36).notNullable().references('id').inTable('games').onDelete('CASCADE');
    table
      .string('platform_account_id', 36)
      .notNullable()
      .references('id')
      .inTable('platform_accounts')
      .onDelete('CASCADE');
    table.timestamp('start_time').notNullable();
    table.timestamp('end_time').nullable();
    table.integer('duration_minutes').notNullable();
    table.string('platform', 50).notNullable();
    table.string('platform_session_id', 255).nullable();
    table.text('in_game_stats').nullable(); // JSON as text
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at').notNullable().defaultTo(knex.fn.now());

    table.index('user_id');
    table.index('game_id');
    table.index('platform_account_id');
    table.index('start_time');
  });

  // Achievements table
  await knex.schema.createTable('achievements', (table) => {
    table.string('id', 36).primary();
    table.string('user_id', 36).notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.string('game_id', 36).notNullable().references('id').inTable('games').onDelete('CASCADE');
    table
      .string('platform_account_id', 36)
      .notNullable()
      .references('id')
      .inTable('platform_accounts')
      .onDelete('CASCADE');
    table.string('platform_achievement_id', 255).notNullable();
    table.string('name', 500).notNullable();
    table.text('description').notNullable();
    table.string('icon_url', 1000).nullable();
    table.timestamp('unlocked_at').notNullable();
    table.real('rarity').nullable();
    table.string('platform', 50).notNullable();
    table.text('metadata').nullable(); // JSON as text
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());

    table.index('user_id');
    table.index('game_id');
    table.index('unlocked_at');
    table.unique(['user_id', 'platform_account_id', 'platform_achievement_id']);
  });

  // Purchases table
  await knex.schema.createTable('purchases', (table) => {
    table.string('id', 36).primary();
    table.string('user_id', 36).notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.string('game_id', 36).nullable().references('id').inTable('games').onDelete('SET NULL');
    table
      .string('platform_account_id', 36)
      .notNullable()
      .references('id')
      .inTable('platform_accounts')
      .onDelete('CASCADE');
    table.string('item_name', 500).notNullable();
    table.string('item_type', 20).notNullable();
    table.real('amount').notNullable();
    table.string('currency', 3).notNullable();
    table.real('amount_usd').notNullable();
    table.timestamp('purchase_date').notNullable();
    table.string('platform', 50).notNullable();
    table.string('platform_transaction_id', 255).nullable();
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());

    table.index('user_id');
    table.index('game_id');
    table.index('purchase_date');
  });

  // Sync Jobs table
  await knex.schema.createTable('sync_jobs', (table) => {
    table.string('id', 36).primary();
    table.string('user_id', 36).notNullable().references('id').inTable('users').onDelete('CASCADE');
    table
      .string('platform_account_id', 36)
      .notNullable()
      .references('id')
      .inTable('platform_accounts')
      .onDelete('CASCADE');
    table.string('status', 20).notNullable().defaultTo('pending');
    table.string('sync_type', 20).notNullable().defaultTo('full');
    table.timestamp('started_at').nullable();
    table.timestamp('completed_at').nullable();
    table.integer('items_synced').notNullable().defaultTo(0);
    table.text('errors').notNullable().defaultTo('[]'); // JSON as text
    table.integer('retry_count').notNullable().defaultTo(0);
    table.timestamp('next_retry_at').nullable();
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());

    table.index('platform_account_id');
    table.index('status');
    table.index('next_retry_at');
    table.index('created_at');
  });

  // Widget Configurations table
  await knex.schema.createTable('widget_configs', (table) => {
    table.string('id', 36).primary();
    table.string('user_id', 36).notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.text('layout').notNullable().defaultTo('[]'); // JSON as text
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at').notNullable().defaultTo(knex.fn.now());

    table.unique('user_id');
  });

  // Notifications table
  await knex.schema.createTable('notifications', (table) => {
    table.string('id', 36).primary();
    table.string('user_id', 36).notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.string('type', 30).notNullable();
    table.string('title', 255).notNullable();
    table.text('message').notNullable();
    table.text('data').notNullable().defaultTo('{}'); // JSON as text
    table.boolean('is_read').notNullable().defaultTo(false);
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());

    table.index('user_id');
    table.index('created_at');
  });

  // Friendships table
  await knex.schema.createTable('friendships', (table) => {
    table.string('id', 36).primary();
    table.string('user_id', 36).notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.string('friend_id', 36).notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.string('status', 20).notNullable().defaultTo('pending');
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at').notNullable().defaultTo(knex.fn.now());

    table.index('user_id');
    table.index('friend_id');
  });
}

export async function down(knex: Knex): Promise<void> {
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
