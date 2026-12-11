import "dotenv/config";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const oracledb = require("oracledb");

oracledb.initOracleClient({ libDir: process.env.ORACLE_CLIENT_PATH });

const dbConfig = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  connectString: `(DESCRIPTION=(ADDRESS=(PROTOCOL=TCP)(HOST=${process.env.DB_HOST})(PORT=${process.env.DB_PORT}))(CONNECT_DATA=(SID=${process.env.DB_SID})))`,
};
const dbConfigERP = {
  ...dbConfig,
};

export async function getConnection(res) {
  let connection;
  try {
    connection = await oracledb.getConnection({
      user: dbConfig.user,
      password: dbConfig.password,
      connectString: dbConfig.connectString,
    });
    console.log("✅ OracleDB Connection Successful!");
    return connection;
  } catch (err) {
    return res.json({ statusCode: 1, message: "Database Connection Failed" });
  }
}
export async function getConnectionERP(res) {
  let connection;
  try {
    connection = await oracledb.getConnection({
      user: dbConfigERP.user,
      password: dbConfigERP.password,
      connectString: dbConfigERP.connectString,
    });
    console.log("✅ OracleDB Connection Successful!");
    return connection;
  } catch (err) {
    return res.json({ statusCode: 1, message: "Database Connection Failed" });
  }
}
