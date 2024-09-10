import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/db';

class Block extends Model {
  public userId!: number;
  public blockedUserId!: number;
}

Block.init({
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  blockedUserId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  }
}, {
  sequelize,
  modelName: 'Block',
  tableName: 'blocks',
});

export default Block;