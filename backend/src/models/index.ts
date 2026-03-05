import { sequelize } from '../db/sequelize';
import { Notification } from './Notification';
import { Payment } from './Payment';
import { Seat } from './Seat';
import { Student } from './Student';

Student.initModel(sequelize);
Seat.initModel(sequelize);
Payment.initModel(sequelize);
Notification.initModel(sequelize);

Student.hasOne(Seat, {
  foreignKey: 'currentStudentId',
  as: 'seat'
});

Seat.belongsTo(Student, {
  foreignKey: 'currentStudentId',
  as: 'currentStudent'
});

Student.hasMany(Payment, {
  foreignKey: 'studentId',
  as: 'payments'
});

Payment.belongsTo(Student, {
  foreignKey: 'studentId',
  as: 'student'
});

export { Student, Seat, Payment, Notification };
