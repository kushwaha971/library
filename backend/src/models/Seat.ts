import {
  CreationOptional,
  DataTypes,
  HasManyGetAssociationsMixin,
  InferAttributes,
  InferCreationAttributes,
  Model,
  NonAttribute,
  Sequelize
} from 'sequelize';
import { Student } from './Student';

export class Seat extends Model<InferAttributes<Seat>, InferCreationAttributes<Seat>> {
  declare id: CreationOptional<number>;
  declare seatNumber: number;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  declare occupants?: NonAttribute<Student[]>;
  declare getOccupants: HasManyGetAssociationsMixin<Student>;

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
