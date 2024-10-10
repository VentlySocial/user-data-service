import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/db';

class SmsVerification extends Model {
  public id!: number;
  public userId!: number;
  public secretCode!: string;
  public expirationDate!: Date;
  public isFulfilled!: boolean;
}

SmsVerification.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    secretCode: {
      type: DataTypes.STRING(6),
      allowNull: false,
    },
    expirationDate: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    isFulfilled: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  {
    sequelize,
    modelName: 'SmsVerification',
    tableName: 'sms_verifications',
  }
);

export default SmsVerification;