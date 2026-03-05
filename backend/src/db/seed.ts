import { sequelize } from './sequelize';
import { seedRunner } from './umzug';

const run = async (): Promise<void> => {
  const direction = process.argv[2] ?? 'up';

  try {
    await sequelize.authenticate();

    if (direction === 'down') {
      const reverted = await seedRunner.down({ to: 0 });
      console.log('Seeders reverted:', reverted.map((item) => item.name));
    } else {
      const applied = await seedRunner.up();
      console.log('Seeders applied:', applied.map((item) => item.name));
    }
  } finally {
    await sequelize.close();
  }
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
