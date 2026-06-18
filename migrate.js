const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { getPool, sql } = require('./config/db');

async function migrate() {
  try {
    console.log('Starting Database Migration & Seeding...');
    const pool = await getPool();

    // 1. Read and split schema.sql
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    
    // Split on GO keyword
    const sqlBlocks = schemaSql.split(/\bGO\b/i);

    console.log(`Found ${sqlBlocks.length} SQL execution blocks. Running schema setup...`);

    for (let i = 0; i < sqlBlocks.length; i++) {
      const block = sqlBlocks[i].trim();
      if (!block) continue;
      
      try {
        await pool.request().query(block);
      } catch (err) {
        // If there's an error due to database switching or creation, output it but don't fail for ALTER tables
        console.warn(`[Block ${i+1}] Notice: ${err.message}`);
      }
    }
    console.log('Schema migration blocks executed.');

    // 2. Hash password for mock users
    const salt = await bcrypt.genSalt(10);
    const mockPasswordHash = await bcrypt.hash('password123', salt);

    // 3. Define mock users to insert
    // Coordinates correspond to Salem district areas
    const mockUsers = [
      {
        fullName: 'Suresh Kumar',
        email: 'suresh@example.com',
        password: mockPasswordHash,
        bloodType: 'O+',
        role: 'Donor',
        contactNumber: '9876543210',
        city: 'Salem Central',
        isEligible: 1,
        latitude: 11.6643,
        longitude: 78.1460,
        lastDonationDate: null,
        responseRate: 95,
        successfulDonations: 4,
        totalRequestsReceived: 10,
        totalResponsesSent: 9
      },
      {
        fullName: 'Priya Loganathan',
        email: 'priya@example.com',
        password: mockPasswordHash,
        bloodType: 'B+',
        role: 'Donor',
        contactNumber: '9876543211',
        city: 'Elampillai',
        isEligible: 0, // Ineligible due to cooldown
        latitude: 11.5833,
        longitude: 78.0000,
        lastDonationDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), // 10 days ago
        responseRate: 80,
        successfulDonations: 1,
        totalRequestsReceived: 5,
        totalResponsesSent: 4
      },
      {
        fullName: 'Arul Raj',
        email: 'arul@example.com',
        password: mockPasswordHash,
        bloodType: 'A+',
        role: 'Donor',
        contactNumber: '9876543212',
        city: 'Omalur',
        isEligible: 1, // Eligible now, but cooldown just ended 5 days ago! (95 days ago donation)
        latitude: 11.7333,
        longitude: 78.0500,
        lastDonationDate: new Date(Date.now() - 95 * 24 * 60 * 60 * 1000), // 95 days ago
        responseRate: 90,
        successfulDonations: 3,
        totalRequestsReceived: 8,
        totalResponsesSent: 7
      },
      {
        fullName: 'Selvamani P',
        email: 'selvamani@example.com',
        password: mockPasswordHash,
        bloodType: 'O-',
        role: 'Donor',
        contactNumber: '9876543213',
        city: 'Jalakandapuram',
        isEligible: 1,
        latitude: 11.7000,
        longitude: 77.8833,
        lastDonationDate: null,
        responseRate: 88,
        successfulDonations: 2,
        totalRequestsReceived: 6,
        totalResponsesSent: 5
      },
      {
        fullName: 'Kavitha R',
        email: 'kavitha@example.com',
        password: mockPasswordHash,
        bloodType: 'AB+',
        role: 'Donor',
        contactNumber: '9876543214',
        city: 'Attur',
        isEligible: 1,
        latitude: 11.6000,
        longitude: 78.6000,
        lastDonationDate: null,
        responseRate: 92,
        successfulDonations: 5,
        totalRequestsReceived: 12,
        totalResponsesSent: 11
      },
      {
        fullName: 'Marimuthu V',
        email: 'marimuthu@example.com',
        password: mockPasswordHash,
        bloodType: 'O+',
        role: 'Donor',
        contactNumber: '9876543215',
        city: 'Mecheri Village',
        isEligible: 1,
        latitude: 11.8333,
        longitude: 77.9333,
        lastDonationDate: null,
        responseRate: 96,
        successfulDonations: 6,
        totalRequestsReceived: 15,
        totalResponsesSent: 14
      },
      {
        fullName: 'Ravi Chandran',
        email: 'ravi@example.com',
        password: mockPasswordHash,
        bloodType: 'O+',
        role: 'Recipient',
        contactNumber: '9876543216',
        city: 'Salem Central',
        isEligible: 1,
        latitude: 11.6643,
        longitude: 78.1460,
        lastDonationDate: null,
        responseRate: 100,
        successfulDonations: 0,
        totalRequestsReceived: 0,
        totalResponsesSent: 0
      },
      {
        fullName: 'Salem General Hospital',
        email: 'hospital@example.com',
        password: mockPasswordHash,
        bloodType: 'A+',
        role: 'Hospital',
        contactNumber: '0427244883',
        city: 'Salem Central',
        isEligible: 1,
        latitude: 11.6600,
        longitude: 78.1500,
        lastDonationDate: null,
        responseRate: 100,
        successfulDonations: 0,
        totalRequestsReceived: 0,
        totalResponsesSent: 0
      }
    ];

    console.log('Inserting mock users...');
    for (const u of mockUsers) {
      // Check if email already registered
      const checkRes = await pool.request()
        .input('email', sql.NVarChar, u.email)
        .query('SELECT id FROM users WHERE email = @email');

      let userId;
      if (checkRes.recordset.length === 0) {
        const insertRes = await pool.request()
          .input('fullName', sql.NVarChar, u.fullName)
          .input('email', sql.NVarChar, u.email)
          .input('password', sql.NVarChar, u.password)
          .input('bloodType', sql.NVarChar, u.bloodType)
          .input('role', sql.NVarChar, u.role)
          .input('contactNumber', sql.NVarChar, u.contactNumber)
          .input('city', sql.NVarChar, u.city)
          .input('isEligible', sql.Bit, u.isEligible)
          .input('latitude', sql.Float, u.latitude)
          .input('longitude', sql.Float, u.longitude)
          .input('lastDonationDate', sql.DateTime, u.lastDonationDate)
          .input('responseRate', sql.Int, u.responseRate)
          .input('successfulDonations', sql.Int, u.successfulDonations)
          .input('totalRequestsReceived', sql.Int, u.totalRequestsReceived)
          .input('totalResponsesSent', sql.Int, u.totalResponsesSent)
          .query(`
            INSERT INTO users (
              fullName, email, password, bloodType, role, contactNumber, city, isEligible, 
              latitude, longitude, lastDonationDate, responseRate, successfulDonations, 
              totalRequestsReceived, totalResponsesSent
            )
            VALUES (
              @fullName, @email, @password, @bloodType, @role, @contactNumber, @city, @isEligible,
              @latitude, @longitude, @lastDonationDate, @responseRate, @successfulDonations,
              @totalRequestsReceived, @totalResponsesSent
            )
            SELECT SCOPE_IDENTITY() as id;
          `);
        userId = insertRes.recordset[0].id;
        console.log(`Created user: ${u.fullName} (ID: ${userId})`);
      } else {
        userId = checkRes.recordset[0].id;
        // Update user stats and locations
        await pool.request()
          .input('id', sql.Int, userId)
          .input('latitude', sql.Float, u.latitude)
          .input('longitude', sql.Float, u.longitude)
          .input('lastDonationDate', sql.DateTime, u.lastDonationDate)
          .input('responseRate', sql.Int, u.responseRate)
          .input('isEligible', sql.Bit, u.isEligible)
          .query(`
            UPDATE users 
            SET latitude = @latitude, longitude = @longitude, lastDonationDate = @lastDonationDate, 
                responseRate = @responseRate, isEligible = @isEligible
            WHERE id = @id
          `);
        console.log(`User already exists: ${u.fullName}. Updated geolocation/cooldown values.`);
      }

      // Add donation logs for Priya (10 days ago) and Arul (95 days ago)
      if (u.email === 'priya@example.com') {
        const donCheck = await pool.request()
          .input('donorId', sql.Int, userId)
          .query('SELECT id FROM donations WHERE donorId = @donorId');
        if (donCheck.recordset.length === 0) {
          await pool.request()
            .input('donorId', sql.Int, userId)
            .input('donationDate', sql.DateTime, u.lastDonationDate)
            .query("INSERT INTO donations (donorId, donationDate, notes) VALUES (@donorId, @donationDate, N'Blood Drive Salem')");
          console.log(`Logged mock donation history for Priya Loganathan.`);
        }
      } else if (u.email === 'arul@example.com') {
        const donCheck = await pool.request()
          .input('donorId', sql.Int, userId)
          .query('SELECT id FROM donations WHERE donorId = @donorId');
        if (donCheck.recordset.length === 0) {
          await pool.request()
            .input('donorId', sql.Int, userId)
            .input('donationDate', sql.DateTime, u.lastDonationDate)
            .query("INSERT INTO donations (donorId, donationDate, notes) VALUES (@donorId, @donationDate, N'Routine Donation Salem PHC')");
          console.log(`Logged mock donation history for Arul Raj.`);
        }
      }
    }

    // Seed mock requests to build forecasting data
    console.log('Seeding mock demand request database...');
    // We get the recipient id
    const recRes = await pool.request().query("SELECT id FROM users WHERE email = 'ravi@example.com'");
    if (recRes.recordset.length > 0) {
      const recipientId = recRes.recordset[0].id;
      
      // Clear previous requests to clean up predictions
      await pool.request().query("DELETE FROM requests");

      const mockRequests = [
        { bloodType: 'O+', urgency: 'Emergency', city: 'Salem Central', daysAgo: 15 },
        { bloodType: 'O+', urgency: 'Urgent', city: 'Salem Central', daysAgo: 5 },
        { bloodType: 'O+', urgency: 'Routine', city: 'Salem Central', daysAgo: 1 },
        { bloodType: 'A+', urgency: 'Emergency', city: 'Omalur', daysAgo: 22 },
        { bloodType: 'A+', urgency: 'Urgent', city: 'Omalur', daysAgo: 8 },
        { bloodType: 'B+', urgency: 'Emergency', city: 'Elampillai', daysAgo: 4 },
        { bloodType: 'B+', urgency: 'Urgent', city: 'Elampillai', daysAgo: 9 },
        { bloodType: 'O-', urgency: 'Emergency', city: 'Jalakandapuram', daysAgo: 11 },
        { bloodType: 'AB+', urgency: 'Routine', city: 'Attur', daysAgo: 14 }
      ];

      for (const req of mockRequests) {
        const reqDate = new Date(Date.now() - req.daysAgo * 24 * 60 * 60 * 1000);
        await pool.request()
          .input('recipientId', sql.Int, recipientId)
          .input('bloodType', sql.NVarChar, req.bloodType)
          .input('urgency', sql.NVarChar, req.urgency)
          .input('requestDate', sql.DateTime, reqDate)
          .input('city', sql.NVarChar, req.city)
          .query(`
            INSERT INTO requests (recipientId, bloodType, urgency, requestDate, city, status)
            VALUES (@recipientId, @bloodType, @urgency, @requestDate, @city, 'Fulfilled')
          `);
      }
      console.log('Seeded 9 mock donation requests successfully.');
    }

    console.log('Migration & seeding completed successfully!');
    await sql.close();
    process.exit(0);

  } catch (err) {
    console.error('Migration failed:', err);
    process.exit(1);
  }
}

migrate();
