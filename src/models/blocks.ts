import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/db';

export default class Block extends Model {
  public userId!: number;
  public blockedUserId!: number;
}

Block.init({
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    primaryKey: true
  },
  blockedUserId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    primaryKey: true
  }
}, {
  sequelize,
  modelName: 'Block',
  tableName: 'blocks',
});


Block.sync({force: true});