import {
  BelongsToGetAssociationMixin,
  CreationOptional,
  DataTypes,
  HasManyGetAssociationsMixin,
  InferAttributes,
  InferCreationAttributes,
  Model,
  NonAttribute,
  Sequelize
} from 'sequelize';
import { DueStatus, Timing } from '../constants/enums';
import { Payment } from './Payment';
import { Seat } from './Seat';

export class Student extends Model<InferAttributes<Student>, InferCreationAttributes<Student>> {
  declare id: CreationOptional<number>;
  declare name: string;
  declare phone: string | null;
  declare timing: Timing;
  declare seatId: number | null;
  declare feesTotal: number;
  declare feesFromDate: string;
  declare feesToDate: string;
  declare dueDate: string;
  declare remainingAmount: number;
  declare dueStatus: DueStatus;
  declare daysLeft: number;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  declare seat?: NonAttribute<Seat | null>;
  declare payments?: NonAttribute<Payment[]>;

  declare getSeat: BelongsToGetAssociationMixin<Seat>;
  declare getPayments: HasManyGetAssociationsMixin<Payment>;

  static initModel(sequelize: Sequelize): typeof Student {
    Student.init(
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true
        },
        name: {
          type: DataTypes.STRING(120),
          allowNull: false
        },
        phone: {
          type: DataTypes.STRING(30),
          allowNull: true
        },
        timing: {
          type: DataTypes.ENUM('fulltime', 'morning', 'noon'),
          allowNull: false
        },
        seatId: {
          type: DataTypes.INTEGER,
          allowNull: true,
          field: 'seat_id'
        },
        feesTotal: {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: false,
          field: 'fees_total',
          get() {
            return Number(this.getDataValue('feesTotal'));
          }
        },
        feesFromDate: {
          type: DataTypes.DATEONLY,
          allowNull: false,
          field: 'fees_from_date'
        },
        feesToDate: {
          type: DataTypes.DATEONLY,
          allowNull: false,
          field: 'fees_to_date'
        },
        dueDate: {
          type: DataTypes.DATEONLY,
          allowNull: false,
          field: 'due_date'
        },
        remainingAmount: {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: false,
          field: 'remaining_amount',
          get() {
            return Number(this.getDataValue('remainingAmount'));
          }
        },
        dueStatus: {
          type: DataTypes.ENUM('green', 'warn', 'red'),
          allowNull: false,
          field: 'due_status'
        },
        daysLeft: {
          type: DataTypes.INTEGER,
          allowNull: false,
          field: 'days_left'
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
        tableName: 'students'
      }
    );

    return Student;
  }
}
