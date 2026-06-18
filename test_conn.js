const sql = require('mssql/msnodesqlv8');

const config = {
  connectionString: 'Driver={ODBC Driver 18 for SQL Server};Server=DESKTOP-UVIULNA;Database=Smart blood donation matching system;Trusted_Connection=yes;TrustServerCertificate=yes;'
};

async function testConnection() {
  try {
    console.log("Attempting to connect to SQL Server via mssql/msnodesqlv8 connectionString...");
    const pool = await sql.connect(config);
    console.log("Connected successfully!");
    
    const result = await pool.request().query("SELECT @@VERSION AS version, DB_NAME() AS dbName");
    console.log("Query Result:");
    console.log(result.recordset);
    
    await sql.close();
    console.log("Connection closed.");
  } catch (err) {
    console.error("Connection failed:", err.message, err.stack);
  }
}

testConnection();
