import { Sequelize } from 'sequelize';


let sequelize: Sequelize;

if (process.env.env === 'local') {
  sequelize = new Sequelize({
    dialect: 'mysql',
    host: 'localhost',
    port: 3306,
    username: 'root',
    password: 'root',
    database: 'user-data-service'
  });

  sequelize.sync({force: true});
}
else {
  const rdsCredentials = JSON.parse(process.env.rds_credentials || '{}');

  sequelize = new Sequelize({
    dialect: 'mysql',
    host: process.env.rds_host || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306'),
    username: rdsCredentials.username,
    password: rdsCredentials.password,
    database: "user-data-service"
  });

}



export default sequelize;
