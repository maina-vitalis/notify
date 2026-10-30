// src/db/database.module.ts
import { Global, Module } from '@nestjs/common';
import { db } from './db.js';

export const DB = Symbol('DB');

@Global()
@Module({
  providers: [{ provide: DB, useValue: db }],
  exports: [DB],
})
export class DatabaseModule {}
