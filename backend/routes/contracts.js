const express = require('express');
const db = require('../config/database');
const router = express.Router();

// Get user's contracts
router.get('/my-contracts', async (req, res) => {
  const { user_id, user_type } = req.query;
  
  try {
    console.log('📋 Fetching contracts for:', { user_id, user_type });
    
    let query = '';
    let params = [];
    
    if (user_type === 'tenant') {
      // For tenants: Get contracts where tenant is linked to properties
      query = `
        SELECT 
          c.Contract_ID,
          c.Property_ID,
          p.Location,
          p.Street,
          p.Area,
          p.PIN_Code,
          p.Cost,
          c.Start_Date,
          c.End_Date,
          c.Deposit_Amount,
          l.Landlord_ID,
          CONCAT(l.First_Name, ' ', l.Last_Name) as Landlord_Name,
          t.TenantID,
          CONCAT(t.First_Name, ' ', t.Last_Name) as Tenant_Name,
          rm.Manager_ID,
          CONCAT(rm.First_Name, ' ', rm.Last_Name) as Manager_Name,
          CASE 
            WHEN c.End_Date < CURDATE() THEN 'expired'
            WHEN c.Start_Date > CURDATE() THEN 'upcoming' 
            ELSE 'active'
          END as status
        FROM contract c
        JOIN property p ON c.Property_ID = p.Property_ID
        JOIN landlord l ON p.Landlord_ID = l.Landlord_ID
        LEFT JOIN relationship_manager rm ON l.Manager_ID = rm.Manager_ID
        CROSS JOIN tenant t
        WHERE t.TenantID = ?
        ORDER BY c.Start_Date DESC
      `;
      params = [user_id];
      
    } else if (user_type === 'landlord') {
      // For landlords: Get contracts for their properties
      query = `
        SELECT 
          c.Contract_ID,
          c.Property_ID,
          p.Location,
          p.Street,
          p.Area,
          p.PIN_Code,
          p.Cost,
          c.Start_Date,
          c.End_Date,
          c.Deposit_Amount,
          l.Landlord_ID,
          CONCAT(l.First_Name, ' ', l.Last_Name) as Landlord_Name,
          NULL as TenantID,
          'Tenant Information Needed' as Tenant_Name,
          rm.Manager_ID,
          CONCAT(rm.First_Name, ' ', rm.Last_Name) as Manager_Name,
          CASE 
            WHEN c.End_Date < CURDATE() THEN 'expired'
            WHEN c.Start_Date > CURDATE() THEN 'upcoming' 
            ELSE 'active'
          END as status
        FROM contract c
        JOIN property p ON c.Property_ID = p.Property_ID
        JOIN landlord l ON p.Landlord_ID = l.Landlord_ID
        LEFT JOIN relationship_manager rm ON l.Manager_ID = rm.Manager_ID
        WHERE l.Landlord_ID = ?
        ORDER BY c.Start_Date DESC
      `;
      params = [user_id];
      
    } // Update the relationship_manager query section in the /my-contracts endpoint
// In contracts.js - update the relationship manager query
// In routes/contracts.js - replace the relationship_manager section
else if (user_type === 'relationship_manager') {
  // Simplified query for testing
  query = `
    SELECT 
      c.Contract_ID,
      c.Property_ID,
      p.Location,
      c.Start_Date,
      c.End_Date,
      c.Deposit_Amount,
      p.Cost,
      l.Landlord_ID,
      CONCAT(l.First_Name, ' ', l.Last_Name) as Landlord_Name,
      rm.Manager_ID,
      CONCAT(rm.First_Name, ' ', rm.Last_Name) as Manager_Name,
      'active' as status
    FROM contract c
    JOIN property p ON c.Property_ID = p.Property_ID
    JOIN landlord l ON p.Landlord_ID = l.Landlord_ID
    JOIN relationship_manager rm ON l.Manager_ID = rm.Manager_ID
    WHERE rm.Manager_ID = ?
    LIMIT 10
  `;
  params = [user_id];
}   
    console.log('Executing query:', query);
    const [contracts] = await db.promise().execute(query, params);
    console.log('✅ Contracts found:', contracts.length);
    
    res.json(contracts);
  } catch (error) {
    console.error('❌ Error fetching contracts:', error);
    res.status(500).json({ error: error.message });
  }
});

// Create a proper tenant-contract linking system
router.post('/setup-tenant-contracts', async (req, res) => {
  try {
    // Create tenant_contracts table to properly link tenants to contracts
    const createTableSql = `
      CREATE TABLE IF NOT EXISTS tenant_contracts (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NOT NULL,
        contract_id INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (tenant_id) REFERENCES tenant(TenantID),
        FOREIGN KEY (contract_id) REFERENCES contract(Contract_ID),
        UNIQUE KEY unique_tenant_contract (tenant_id, contract_id)
      )
    `;
    await db.promise().execute(createTableSql);
    console.log('✅ Created tenant_contracts table');
    
    // Get existing contracts and tenants
    const [contracts] = await db.promise().execute('SELECT Contract_ID FROM contract');
    const [tenants] = await db.promise().execute('SELECT TenantID FROM tenant');
    
    let linksCreated = 0;
    
    // Create realistic tenant-contract links (one tenant per contract)
    for (let i = 0; i < Math.min(contracts.length, tenants.length); i++) {
      try {
        const linkSql = `
          INSERT IGNORE INTO tenant_contracts (tenant_id, contract_id) 
          VALUES (?, ?)
        `;
        await db.promise().execute(linkSql, [tenants[i].TenantID, contracts[i].Contract_ID]);
        linksCreated++;
      } catch (error) {
        if (!error.message.includes('Duplicate entry')) {
          console.error('Error creating link:', error);
        }
      }
    }
    
    res.json({ 
      message: 'Tenant-contract links setup completed', 
      contracts_count: contracts.length,
      tenants_count: tenants.length,
      links_created: linksCreated
    });
    
  } catch (error) {
    console.error('Error setting up tenant-contract links:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get contracts using the proper tenant_contracts table
router.get('/my-contracts-proper', async (req, res) => {
  const { user_id, user_type } = req.query;
  
  try {
    let query = '';
    let params = [];
    
    if (user_type === 'tenant') {
      query = `
        SELECT 
          c.Contract_ID,
          c.Property_ID,
          p.Location,
          p.Street,
          p.Area,
          p.PIN_Code,
          p.Cost,
          c.Start_Date,
          c.End_Date,
          c.Deposit_Amount,
          l.Landlord_ID,
          CONCAT(l.First_Name, ' ', l.Last_Name) as Landlord_Name,
          t.TenantID,
          CONCAT(t.First_Name, ' ', t.Last_Name) as Tenant_Name,
          rm.Manager_ID,
          CONCAT(rm.First_Name, ' ', rm.Last_Name) as Manager_Name,
          CASE 
            WHEN c.End_Date < CURDATE() THEN 'expired'
            WHEN c.Start_Date > CURDATE() THEN 'upcoming' 
            ELSE 'active'
          END as status
        FROM contract c
        JOIN tenant_contracts tc ON c.Contract_ID = tc.contract_id
        JOIN tenant t ON tc.tenant_id = t.TenantID
        JOIN property p ON c.Property_ID = p.Property_ID
        JOIN landlord l ON p.Landlord_ID = l.Landlord_ID
        LEFT JOIN relationship_manager rm ON l.Manager_ID = rm.Manager_ID
        WHERE t.TenantID = ?
        ORDER BY c.Start_Date DESC
      `;
      params = [user_id];
      
    } else {
      // Use the original query for landlord and relationship_manager
      return await router.get('/my-contracts')(req, res);
    }
    
    const [contracts] = await db.promise().execute(query, params);
    res.json(contracts);
    
  } catch (error) {
    console.error('Error fetching contracts:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get contract details by ID
router.get('/:contractId', async (req, res) => {
  const { contractId } = req.params;
  
  try {
    const query = `
      SELECT 
        c.Contract_ID,
        c.Property_ID,
        p.Location,
        p.Street,
        p.Area,
        p.PIN_Code,
        p.Cost,
        c.Start_Date,
        c.End_Date,
        c.Deposit_Amount,
        l.Landlord_ID,
        CONCAT(l.First_Name, ' ', l.Last_Name) as Landlord_Name,
        l.Email as Landlord_Email,
        t.TenantID,
        CONCAT(t.First_Name, ' ', t.Last_Name) as Tenant_Name,
        t.Email as Tenant_Email,
        rm.Manager_ID,
        CONCAT(rm.First_Name, ' ', rm.Last_Name) as Manager_Name,
        rm.Email as Manager_Email,
        CASE 
          WHEN c.End_Date < CURDATE() THEN 'expired'
          WHEN c.Start_Date > CURDATE() THEN 'upcoming' 
          ELSE 'active'
        END as status
      FROM contract c
      JOIN property p ON c.Property_ID = p.Property_ID
      JOIN landlord l ON p.Landlord_ID = l.Landlord_ID
      LEFT JOIN relationship_manager rm ON l.Manager_ID = rm.Manager_ID
      LEFT JOIN tenant_contracts tc ON c.Contract_ID = tc.contract_id
      LEFT JOIN tenant t ON tc.tenant_id = t.TenantID
      WHERE c.Contract_ID = ?
    `;
    
    const [contracts] = await db.promise().execute(query, [contractId]);
    
    if (contracts.length === 0) {
      return res.status(404).json({ error: 'Contract not found' });
    }
    
    res.json(contracts[0]);
  } catch (error) {
    console.error('Error fetching contract:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;