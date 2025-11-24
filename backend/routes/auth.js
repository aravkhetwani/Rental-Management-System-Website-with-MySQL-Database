const express = require('express');
const jwt = require('jsonwebtoken');
const db = require('../config/database');
const router = express.Router();

// Simple test endpoint
router.get('/test', (req, res) => {
  console.log('✅ Auth test endpoint hit');
  res.json({ message: 'Auth routes are working!' });
});

// REGISTRATION ENDPOINT - NEW
router.post('/register', async (req, res) => {
  console.log('=== REGISTRATION REQUEST RECEIVED ===');
  console.log('Body received:', req.body);
  
  const { 
    first_name, 
    middle_name, 
    last_name, 
    email, 
    date_of_birth, 
    mobile_no, 
    aadhar_number, 
    password,
    user_type 
  } = req.body;

  // Basic validation
  if (!first_name || !last_name || !email || !date_of_birth || !user_type) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    // Check if email already exists
    const emailCheckQuery = `
      SELECT Email FROM landlord WHERE Email = ?
      UNION SELECT Email FROM tenant WHERE Email = ?
      UNION SELECT Email FROM surveyor WHERE Email = ?
      UNION SELECT Email FROM relationship_manager WHERE Email = ?
    `;
    
    const [emailResults] = await db.promise().execute(emailCheckQuery, [email, email, email, email]);
    
    if (emailResults.length > 0) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    let userId;
    let insertQuery;
    let insertParams;

    // Generate new ID based on user type
    const getNextId = async (tableName, idField) => {
      const [maxResult] = await db.promise().execute(`SELECT MAX(${idField}) as maxId FROM ${tableName}`);
      return (maxResult[0].maxId || 0) + 1;
    };

    switch (user_type) {
      case 'landlord':
        userId = await getNextId('landlord', 'Landlord_ID');
        insertQuery = `
          INSERT INTO landlord (Landlord_ID, Aadhar_Number, First_Name, Middle_Name, Last_Name, Email, Date_Of_Birth, Rating, App_Version, Manager_ID) 
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        insertParams = [
          userId, 
          aadhar_number, 
          first_name, 
          middle_name || null, 
          last_name, 
          email, 
          date_of_birth, 
          3.5, // Default rating from trigger
          'v1.0', // Default app version
          Math.floor(Math.random() * 5) + 101 // Random manager between 101-105
        ];
        break;

      case 'tenant':
        userId = await getNextId('tenant', 'TenantID');
        insertQuery = `
          INSERT INTO tenant (TenantID, First_Name, Middle_Name, Last_Name, DOB, Email, Aadhar, Rating, App_Version) 
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        insertParams = [
          userId, 
          first_name, 
          middle_name || null, 
          last_name, 
          date_of_birth, 
          email, 
          aadhar_number, 
          3.5, // Default rating
          'v1.0' // Default app version
        ];
        break;

      case 'surveyor':
        userId = await getNextId('surveyor', 'Surveyor_ID');
        insertQuery = `
          INSERT INTO surveyor (Surveyor_ID, Email, First_Name, Middle_Name, Last_Name, Date_Of_Birth, Salary, App_Version) 
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `;
        insertParams = [
          userId, 
          email, 
          first_name, 
          middle_name || null, 
          last_name, 
          date_of_birth, 
          50000, // Default salary
          'v1.0' // Default app version
        ];
        break;

      case 'relationship_manager':
        userId = await getNextId('relationship_manager', 'Manager_ID');
        insertQuery = `
          INSERT INTO relationship_manager (Manager_ID, First_Name, Middle_Name, Last_Name, Date_Of_Birth, Email) 
          VALUES (?, ?, ?, ?, ?, ?)
        `;
        insertParams = [
          userId, 
          first_name, 
          middle_name || null, 
          last_name, 
          date_of_birth, 
          email
        ];
        break;

      default:
        return res.status(400).json({ error: 'Invalid user type' });
    }

    console.log('Executing insert query:', insertQuery);
    console.log('With parameters:', insertParams);

    const [insertResult] = await db.promise().execute(insertQuery, insertParams);
    
    // Insert mobile number if provided
    if (mobile_no) {
      let mobileTable, idField;
      
      switch (user_type) {
        case 'landlord':
          mobileTable = 'landlord_mobile';
          idField = 'Landlord_ID';
          break;
        case 'tenant':
          mobileTable = 'tenant_mobile';
          idField = 'TenantID';
          break;
        case 'surveyor':
          mobileTable = 'surveyor_mobile';
          idField = 'Surveyor_ID';
          break;
        case 'relationship_manager':
          mobileTable = 'manager_mobile';
          idField = 'Manager_ID';
          break;
      }
      
      if (mobileTable) {
        const mobileQuery = `INSERT INTO ${mobileTable} (${idField}, Mobile_No) VALUES (?, ?)`;
        await db.promise().execute(mobileQuery, [userId, mobile_no]);
      }
    }

    console.log('✅ User registered successfully with ID:', userId);
    
    res.json({
      success: true,
      userId: userId,
      message: 'User registered successfully'
    });

  } catch (error) {
    console.log('💥 REGISTRATION ERROR:', error);
    res.status(500).json({ error: 'Registration failed: ' + error.message });
  }
});

// Login endpoint - SIMPLIFIED VERSION
router.post('/login', async (req, res) => {
  console.log('=== LOGIN REQUEST RECEIVED ===');
  console.log('Body received:', req.body);
  
  const { email, password } = req.body;

  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  try {
    console.log(`🔍 Looking for user: ${email}`);
    
    // Check landlord table first (since we know this user exists)
    const landlordQuery = `SELECT * FROM landlord WHERE Email = ?`;
    console.log('Executing query:', landlordQuery);
    
    const [landlordResults] = await db.promise().execute(landlordQuery, [email]);
    console.log('Landlord results:', landlordResults);

    if (landlordResults.length > 0) {
      const user = landlordResults[0];
      console.log('✅ User found in landlord table:', user);
      
      const token = jwt.sign(
        { 
          id: user.Landlord_ID, 
          email: user.Email, 
          type: 'landlord' 
        }, 
        process.env.JWT_SECRET || 'fallback_secret', 
        { expiresIn: '24h' }
      );

      const response = {
        token,
        user: {
          id: user.Landlord_ID,
          name: `${user.First_Name} ${user.Last_Name}`,
          email: user.Email,
          type: 'landlord'
        }
      };

      console.log('✅ Sending success response');
      return res.json(response);
    }

    // If not found in landlord, check other tables
    const tables = [
      { name: 'tenant', idField: 'TenantID' },
      { name: 'surveyor', idField: 'Surveyor_ID' },
      { name: 'relationship_manager', idField: 'Manager_ID' }
    ];

    for (const table of tables) {
      const query = `SELECT * FROM ${table.name} WHERE Email = ?`;
      const [results] = await db.promise().execute(query, [email]);
      
      if (results.length > 0) {
        const user = results[0];
        console.log(`✅ User found in ${table.name} table:`, user);
        
        const token = jwt.sign(
          { 
            id: user[table.idField], 
            email: user.Email, 
            type: table.name 
          }, 
          process.env.JWT_SECRET || 'fallback_secret', 
          { expiresIn: '24h' }
        );

        const response = {
          token,
          user: {
            id: user[table.idField],
            name: `${user.First_Name} ${user.Last_Name}`,
            email: user.Email,
            type: table.name
          }
        };

        console.log('✅ Sending success response');
        return res.json(response);
      }
    }

    console.log('❌ User not found in any table');
    return res.status(401).json({ error: 'User not found' });

  } catch (error) {
    console.log('💥 SERVER ERROR:', error);
    return res.status(500).json({ error: 'Server error: ' + error.message });
  }
});

// Test database connection
router.get('/test-db', async (req, res) => {
  try {
    const [results] = await db.promise().execute('SELECT 1 as test');
    res.json({ 
      database: 'connected', 
      test: results,
      message: 'Database is working!'
    });
  } catch (error) {
    res.status(500).json({ 
      database: 'error', 
      error: error.message 
    });
  }
});

// Get all users (for debugging)
router.get('/debug-users', async (req, res) => {
  try {
    const [landlords] = await db.promise().execute('SELECT Landlord_ID, First_Name, Last_Name, Email FROM landlord LIMIT 5');
    const [tenants] = await db.promise().execute('SELECT TenantID, First_Name, Last_Name, Email FROM tenant LIMIT 5');
    const [surveyors] = await db.promise().execute('SELECT Surveyor_ID, First_Name, Last_Name, Email FROM surveyor LIMIT 5');
    const [managers] = await db.promise().execute('SELECT Manager_ID, First_Name, Last_Name, Email FROM relationship_manager LIMIT 5');
    
    res.json({
      landlords,
      tenants,
      surveyors,
      managers
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;