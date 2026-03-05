import {
  BelongsToGetAssociationMixin,
  CreationOptional,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  Model,
  NonAttribute,
  Sequelize
} from 'sequelize';
import { Student } from './Student';

export class Payment extends Model<InferAttributes<Payment>, InferCreationAttributes<Payment>> {
  declare id: CreationOptional<number>;
  declare studentId: number;
  declare amount: number;
  declare paidAt: string;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  declare student?: NonAttribute<Student>;
  declare getStudent: BelongsToGetAssociationMixin<Student>;

  static initModel(sequelize: Sequelize): typeof Payment {
    Payment.init(
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true
        },
        studentId: {
          type: DataTypes.INTEGER,
          allowNull: false,
          field: 'student_id'
        },
        amount: {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: false,
          get() {
            return Number(this.getDataValue('amount'));
          }
        },
        paidAt: {
          type: DataTypes.DATEONLY,
          allowNull: false,
          field: 'paid_at'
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
        tableName: 'payments'
      }
    );

    return Payment;
  }
}
