import { Sequelize } from 'sequelize';

let sequelize: Sequelize;

if (process.env.NODE_ENV === 'local') {
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: './database.sqlite'
  });
  sequelize.sync();
}
else {
  sequelize = new Sequelize({
    dialect: 'mysql',
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || '3306'),
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE
  });
}



export default sequelize;
