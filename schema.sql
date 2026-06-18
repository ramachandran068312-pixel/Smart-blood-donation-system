-- Check if the database exists; if not, create it
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = N'Smart blood donation matching system')
BEGIN
    CREATE DATABASE [Smart blood donation matching system];
END
GO

USE [Smart blood donation matching system];
GO

-- Create the users table if it doesn't already exist
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='users' AND xtype='U')
BEGIN
    CREATE TABLE users (
        id INT IDENTITY(1,1) PRIMARY KEY,
        fullName NVARCHAR(150) NOT NULL,
        email NVARCHAR(255) UNIQUE NOT NULL,
        password NVARCHAR(255) NOT NULL,
        bloodType NVARCHAR(5) NOT NULL,
        role NVARCHAR(50) NOT NULL CHECK (role IN ('Donor', 'Recipient', 'Hospital')),
        contactNumber NVARCHAR(20) NOT NULL,
        city NVARCHAR(100) NOT NULL,
        isEligible BIT DEFAULT 1,
        createdAt DATETIME DEFAULT GETDATE()
    );
END
GO

-- Migration: Add missing columns to users table
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('users') AND name = 'latitude')
BEGIN
    ALTER TABLE users ADD latitude FLOAT NULL;
END
GO

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('users') AND name = 'longitude')
BEGIN
    ALTER TABLE users ADD longitude FLOAT NULL;
END
GO

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('users') AND name = 'lastDonationDate')
BEGIN
    ALTER TABLE users ADD lastDonationDate DATETIME NULL;
END
GO

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('users') AND name = 'responseRate')
BEGIN
    ALTER TABLE users ADD responseRate INT DEFAULT 85;
END
GO

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('users') AND name = 'successfulDonations')
BEGIN
    ALTER TABLE users ADD successfulDonations INT DEFAULT 0;
END
GO

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('users') AND name = 'totalRequestsReceived')
BEGIN
    ALTER TABLE users ADD totalRequestsReceived INT DEFAULT 0;
END
GO

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('users') AND name = 'totalResponsesSent')
BEGIN
    ALTER TABLE users ADD totalResponsesSent INT DEFAULT 0;
END
GO

-- Create donations history table
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='donations' AND xtype='U')
BEGIN
    CREATE TABLE donations (
        id INT IDENTITY(1,1) PRIMARY KEY,
        donorId INT NOT NULL FOREIGN KEY REFERENCES users(id),
        donationDate DATETIME NOT NULL DEFAULT GETDATE(),
        notes NVARCHAR(255) NULL
    );
END
GO

-- Create requests table
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='requests' AND xtype='U')
BEGIN
    CREATE TABLE requests (
        id INT IDENTITY(1,1) PRIMARY KEY,
        recipientId INT NOT NULL FOREIGN KEY REFERENCES users(id),
        bloodType NVARCHAR(5) NOT NULL,
        urgency NVARCHAR(20) NOT NULL CHECK (urgency IN ('Emergency', 'Urgent', 'Routine')),
        requestDate DATETIME DEFAULT GETDATE(),
        city NVARCHAR(100) NULL,
        status NVARCHAR(20) DEFAULT 'Pending' CHECK (status IN ('Pending', 'Fulfilled', 'Cancelled'))
    );
END
GO
