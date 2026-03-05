import * as net from 'node:net';
import { Sequelize } from 'sequelize';
import { env } from '../config/env';

// Some runtimes may not expose this API; guard to avoid cold-start crashes.
if (typeof net.setDefaultAutoSelectFamily === 'function') {
  net.setDefaultAutoSelectFamily(false);
}

export const sequelize = new Sequelize(env.DATABASE_URL, {
  dialect: 'postgres',
  logging: false,
  define: {
    underscored: true,
    freezeTableName: true
  }
});
