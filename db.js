const mysql = require('mysql2/promise');

//mysql pool configs
const db = mysql.createPool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    allowPublicKeyRetrieval: process.env.DB_HOST === 'localhost'
}); 

// Users Table
const createUsersTable=`CREATE TABLE IF NOT EXISTS users (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role ENUM('USER', 'ADMIN', 'LIBRARIAN') NOT NULL DEFAULT 'USER',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
)`;

//Books table
const createBooksTable = `CREATE TABLE IF NOT EXISTS books (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    isbn VARCHAR(13) NULL UNIQUE,
    title VARCHAR(200) NOT NULL,
    author VARCHAR(150) NOT NULL,
    genre VARCHAR(60) NULL,
    description TEXT NULL,
    published_year SMALLINT NULL,
    total_copies INT UNSIGNED NOT NULL DEFAULT 1,
    available_copies INT UNSIGNED NOT NULL DEFAULT 1,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK (available_copies <= total_copies)
)`;

// Loans table
const createLoansTable= `Create TABLE IF NOT EXISTS loans (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    book_id INT UNSIGNED NOT NULL,
    status ENUM('REQUESTED', 'ACTIVE', 'RETURNED', 'CANCELLED') NOT NULL DEFAULT 'REQUESTED',
    requested_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    picked_up_at DATETIME NULL,
    due_at DATETIME NULL,
    returned_at DATETIME NULL,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (book_id) REFERENCES books(id)
)`;

//FInes table
const createFinesTable = `CREATE TABLE IF NOT EXISTS fines(
   id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
   user_id INT UNSIGNED NOT NULL,
   loan_id INT UNSIGNED NOT NULL,
   amount DECIMAL(8,2) NOT NULL,
   status ENUM('UNPAID', 'PAID') NOT NULL DEFAULT 'UNPAID',
   created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
   paid_at DATETIME NULL,
   received_by INT UNSIGNED NULL,
   FOREIGN KEY (user_id) REFERENCES users(id),
   FOREIGN KEY (loan_id) REFERENCES loans(id),
   FOREIGN KEY (received_by) REFERENCES users(id)
)`;

//CLub creation table
const createClubsTable =` CREATE TABLE IF NOT EXISTS clubs (
id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
name VARCHAR(80) NOT NULL UNIQUE,
description VARCHAR (1000) NOT NULL,
owner_id INT UNSIGNED NOT NULL,
created_by INT UNSIGNED NOT NULL,
created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
FOREIGN KEY (owner_id) REFERENCES users(id),
FOREIGN KEY (created_by) REFERENCES users(id)
)`;

//Club member table
const createClubMembersTable = `CREATE TABLE IF NOT EXISTS club_members (
club_id INT UNSIGNED NOT NULL,
user_id INT UNSIGNED NOT NULL,
role ENUM('OWNER', 'MEMBER') NOT NULL DEFAULT 'MEMBER',
status ENUM('REQUESTED', 'ACTIVE') NOT NULL DEFAULT 'ACTIVE',
created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
PRIMARY KEY (club_id, user_id),
FOREIGN KEY (club_id) REFERENCES clubs(id) ON DELETE CASCADE,
FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
)`;

//User-deletion request table
const createDeletionRequestsTable = `CREATE TABLE IF NOT EXISTS deletion_requests(
id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
user_id INT UNSIGNED NULL,
email VARCHAR(255) NOT NULL,
    reason VARCHAR(500) NULL,
    status ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    reviewed_by INT UNSIGNED NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    reviewed_at DATETIME NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL
)`;

//Security log table
const createSecurityLogsTable = `
CREATE TABLE IF NOT EXISTS security_logs (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    event VARCHAR(40) NOT NULL,
    user_id INT UNSIGNED NULL,
    email VARCHAR(255) NULL,
    ip VARCHAR(45) NULL,
    user_agent VARCHAR(255) NULL,
    details VARCHAR(500) NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_logs_event (event),
    INDEX idx_logs_created (created_at)
)`;

module.exports ={
    db,
    createUsersTable,
    createBooksTable,
    createFinesTable,
    createLoansTable,
    createClubMembersTable,
    createClubsTable,
    createDeletionRequestsTable,
    createSecurityLogsTable
}