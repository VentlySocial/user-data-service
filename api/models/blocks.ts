import { Model, DataTypes, Sequelize } from 'sequelize';
import sequelize from '../db';
import User from './user';

class Block extends Model {
  public user_id!: string;
  public blocked_user_id!: string;
}

Block.init({
  user_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: User,
      key: 'id'
    }
  },
  blocked_user_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: User,
      key: 'id'
    }
  }
}, {
  sequelize,
  modelName: 'Block',
  tableName: 'blocks',
  timestamps: false
});

export default Block;