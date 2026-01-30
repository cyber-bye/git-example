const { pool } = require('../config/db');
const access_config = require('../config/access_config');


const auth_mid = async (req, res, next) => {
const { token } = req.headers;
const connection = await pool.getConnection();
    try {
      const query = 'SELECT t.user_id FROM tokens t WHERE token = ?';
      const rows = await connection.query(query, [ token ]);
      // console.log(rows);
      const status = rows.length > 0 ? true : false;
      // const
      if (status) {
        req.user_id = rows[0].user_id; // Store the user ID
        const query1 = 'SELECT role_id FROM permissions WHERE user_id = ?';
        const rows1 = await connection.query(query1, [ req.user_id ]);
        req.role_id = rows1.map(row => row.role_id); // Store the role IDs
        console.log(req.role_id);
        const query2 = 'SELECT name FROM roles WHERE id = ?';
        const role = await connection.query(query2, [ req.role_id[0] ]);
        req.role_name = role[0].name; // Store the role name

        // console.log(req.baseUrl + " <- baseurl , config-> " + access_config[req.baseUrl] + " method " + req.method );
        if (!access_config[req.baseUrl] || !access_config[req.baseUrl][req.method]) {
          console.log('No access configuration found for this route');
          return res.status(403).send('Access denied');
        }
        const allowedRoles = access_config[req.baseUrl][req.method];
        if (!allowedRoles.includes(req.role_name)) {
          console.log(`Access denied for role: ${req.role_name}`);
          return res.status(403).send('Access denied');
          
        }

        // console.log(`Authentication successful for user: ${req.user_id}`);
        next();
      } else {
        console.log('Authentication failed');
        return res.status(401).send('Authentication failed');
      }
    }
    catch (err) {
      console.error('Authentication error:', err);
       return res.status(500).send('Server error');
    } finally {
      connection.release();
    }
}
module.exports = auth_mid;