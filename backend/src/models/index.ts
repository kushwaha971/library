import { sequelize } from '../db/sequelize';
import { Payment } from './Payment';
import { Seat } from './Seat';
import { Student } from './Student';

Student.initModel(sequelize);
Seat.initModel(sequelize);
Payment.initModel(sequelize);

Seat.hasMany(Student, {
  foreignKey: 'seatId',
  as: 'occupants'
});

Student.belongsTo(Seat, {
  foreignKey: 'seatId',
  as: 'seat'
});

Student.hasMany(Payment, {
  foreignKey: 'studentId',
  as: 'payments'
});

Payment.belongsTo(Student, {
  foreignKey: 'studentId',
  as: 'student'
});

export { Student, Seat, Payment };
