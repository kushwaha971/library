import { Sequelize } from 'sequelize';
import { setDefaultAutoSelectFamily } from 'node:net';
import { env } from '../config/env';

// Work around Node's short address-family probe timeout that can fail on high-latency routes.
setDefaultAutoSelectFamily(false);

export const sequelize = new Sequelize(env.DATABASE_URL, {
  dialect: 'postgres',
  logging: false,
  define: {
    underscored: true,
    freezeTableName: true
  }
});
