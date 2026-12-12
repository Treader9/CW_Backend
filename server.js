const dotenv = require('dotenv');
dotenv.config();

const { app } = require('./index.js');

const {
    db,
    createUsersTable,
    createBooksTable,
    createFinesTable,
    createLoansTable,
    createClubMembersTable,
    createClubsTable,
    createDeletionRequestsTable,
    createSecurityLogsTable
}= require('./db.js');


//Checking/creating tables for when server start
async function startServer() {
    try {
        await db.execute(createUsersTable);
        console.log('Users table created or already exists.');
        
        await db.execute(createBooksTable);
        console.log('Books table created or already exists.');
        
        await db.execute(createLoansTable);
        console.log('Loans table created or already exists.');
        
        await db.execute(createFinesTable);
        console.log('Fines table created or already exists.');
        
        await db.execute(createClubsTable);
        console.log('Club table created or already exists.');

        await db.execute(createClubMembersTable);
        console.log('Club members table created or already exists.');

        await db.execute(createDeletionRequestsTable);
        console.log('Deletion requests table created or already exists.');

        await db.execute(createSecurityLogsTable);
        console.log('Security logs table created or already exists.');

        app.listen(process.env.PORT, process.env.DB_HOST, () => {
            console.log(`Server is running on http://${process.env.DB_HOST}:${process.env.PORT}`);
        });
    } catch (error) {
        console.error('Error initializing database:', error);
        process.exitCode = 1;
        await db.end();
    }
}

startServer();