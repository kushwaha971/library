import { sequelize } from './sequelize';
import { migrationRunner } from './umzug';

const run = async (): Promise<void> => {
  const direction = process.argv[2] ?? 'up';

  try {
    await sequelize.authenticate();

    if (direction === 'down') {
      const reverted = await migrationRunner.down({ to: 0 });
      console.log('Migrations reverted:', reverted.map((item) => item.name));
    } else {
      const applied = await migrationRunner.up();
      console.log('Migrations applied:', applied.map((item) => item.name));
    }
  } finally {
    await sequelize.close();
  }
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
