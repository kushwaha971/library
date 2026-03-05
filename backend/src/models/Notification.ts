import { CreationOptional, DataTypes, InferAttributes, InferCreationAttributes, Model, Sequelize } from 'sequelize';

export interface NotificationPayload {
  lastRunAt: string;
  counts: {
    green: number;
    warn: number;
    red: number;
  };
  changedStudents: Array<{
    studentId: number;
    name: string;
    oldStatus: string;
    newStatus: string;
    daysLeft: number;
  }>;
}

export class Notification extends Model<InferAttributes<Notification>, InferCreationAttributes<Notification>> {
  declare id: CreationOptional<number>;
  declare payload: NotificationPayload;
  declare isRead: CreationOptional<boolean>;
  declare lastRunAt: string;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  static initModel(sequelize: Sequelize): typeof Notification {
    Notification.init(
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true
        },
        payload: {
          type: DataTypes.JSONB,
          allowNull: false
        },
        isRead: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
          field: 'is_read'
        },
        lastRunAt: {
          type: DataTypes.DATE,
          allowNull: false,
          field: 'last_run_at'
        },
        createdAt: {
          type: DataTypes.DATE,
          field: 'created_at'
        },
        updatedAt: {
          type: DataTypes.DATE,
          field: 'updated_at'
        }
      },
      {
        sequelize,
        tableName: 'notifications'
      }
    );

    return Notification;
  }
}
