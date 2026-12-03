#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/82158f6d69eb3dd2fd94916d1dfd30f1296925a321d0a79eb4bdfd1224cb86ad/contract';
import endContract from '../../snapshots/82158f6d69eb3dd2fd94916d1dfd30f1296925a321d0a79eb4bdfd1224cb86ad/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, primaryKey, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'Song',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('singerName', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('songName', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('thumbnail', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('videoUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'SongHash',
        columns: [
          col('anchorTime', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('songId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('song_hash', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createIndex({
        schema: 'public',
        table: 'SongHash',
        index: 'SongHash_songId_idx_f4553cd5',
        columns: ['songId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'SongHash',
        foreignKey: {
          name: 'SongHash_songId_fkey',
          columns: ['songId'],
          references: { schema: 'public', table: 'Song', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
