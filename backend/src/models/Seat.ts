import {
  CreationOptional,
  DataTypes,
  BelongsToGetAssociationMixin,
  InferAttributes,
  InferCreationAttributes,
  Model,
  NonAttribute,
  Sequelize
} from 'sequelize';
import { SeatStatus } from '../constants/enums';
import { Student } from './Student';

export class Seat extends Model<InferAttributes<Seat>, InferCreationAttributes<Seat>> {
  declare id: CreationOptional<number>;
  declare seatNumber: number;
  declare status: SeatStatus;
  declare currentStudentId: number | null;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  declare currentStudent?: NonAttribute<Student | null>;
  declare getCurrentStudent: BelongsToGetAssociationMixin<Student>;

  static initModel(sequelize: Sequelize): typeof Seat {
    Seat.init(
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true
        },
        seatNumber: {
          type: DataTypes.INTEGER,
          allowNull: false,
          unique: true,
          field: 'seat_number'
        },
        status: {
          type: DataTypes.ENUM('available', 'occupied'),
          allowNull: false,
          defaultValue: 'available'
        },
        currentStudentId: {
          type: DataTypes.INTEGER,
          allowNull: true,
          unique: true,
          field: 'current_student_id'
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
        tableName: 'seats'
      }
    );

    return Seat;
  }
}
