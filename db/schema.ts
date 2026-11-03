import {sqliteTable,text,integer} from 'drizzle-orm/sqlite-core';
export const bookings=sqliteTable('bookings',{id:text('id').primaryKey(),date:text('date').notNull(),start:integer('start').notNull(),end:integer('end').notNull(),name:text('name').notNull(),phone:text('phone').notNull(),services:text('services').notNull()});
