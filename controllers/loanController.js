const {requestLoan, countOpenLoans, hasOpenLoanForBook, getLoansByUser, listLoans, getLoanById, markPickedUp, markReturned, releaseCopy} = require ('../models/loanModel.js');
const {getUnpaidTotal, createFine, getFinesByUser}=require('../models/fineModel.js');
const{getBookById}=require('../models/bookModel.js');
const{Borrow_Limit, Loan_Days, Fine_Per_Day}=require('../utils/loanRules.js');

//loan status
const Statuses = ['REQUESTED', 'ACTIVE', 'RETURNED'];

//create a loan request for a book
const requestBorrow = async (req, res) => {
    const bookId = (req.body ||{}).bookId;
    if (!Number.isInteger(bookId)|| bookId<1){
        return res.status(400).json({error: 'book_Id must be a positive whole number'});
    }

    try {
        const book = await getBookById(bookId);
        if(!book) return res.status(404).json({error: 'Book not found'});

        const unpaid =await getUnpaidTotal(req.user.id);
        if (unpaid > 0) {
            return res.status(403).json({error: `You have unpaid fines (${unpaid.toFixed(2)} EGP)`});
        }
        if (await countOpenLoans(req.user.id) >= Borrow_Limit) {
            return res.status(403).json({error: ` you can have a max of ${Borrow_Limit} books at one time`});
        }
        if (await hasOpenLoanForBook(req.user.id, bookId)){
            return res.status(409).json({error: 'you already have this book'})
        }

        const loanId = await requestLoan(req.user.id, bookId);
        if(!loanId) return res.status(409).json({error:'No available copies'});
    
        return res.status(201).json({
            message: 'Book reserved, please collect from reception',
            loan: {id: loanId, bookId: bookId, title: book.title, status: 'REQUESTED'}
        });
    } catch (error){
        console.error(error);
        return res.status(500).json({error: 'Could not request th book'});
    }

};

//get my open loans
const getMyLoans = async (req, res) => {
    try {
        const loans = await getLoansByUser(req.user.id);
        return res.status(200).json({loans});
    } catch (error) {
        console.error(error);
        return res.status(500).json({error: 'Could not load the laons'});
    }
};

//librarina listing all current loans
const listAllLoans = async (req, res) => {
    const status = req.query.status;
    if(status !== undefined && !Statuses.includes(status)){
        return res.status(400).json ({error: `status must be one of: ${Statuses.join(', ')}`});
    }
    try {
        const loans = await listLoans(status);
        return res.status(200).json({loans});
    } catch (error) {
        console.error(error);
        return res.status(500).json({error: 'Could not load loans'});
    }
}

//confirm aboook is pciked up
const confirmPickup = async (req, res) => {
    const id = Number(req.params.id);
    if(!Number.isInteger(id) || id < 1) return res.status(400).json({ error: ' Invalid loan id'});
    
    try {
        const loan = await getLoanById(id);
        if (!loan) return res.status(404).json({error: 'Loan not found'})
        
        const changed = await markPickedUp(id, Loan_Days);
        if(!changed) {
            return res.status(409).json({error: `Loan is ${loan.status}, only Requested can be picked up`})
        }
        const updated = await getLoanById(id);
        return res.status(200).json({message:"COnfirmed Pickup", loan: updated});
    } catch (error) {
        console.error(error);
        return res.status(500).json({error: ' Could not confirm Pickup'});
    }
}

// confirm a book is returned
const confirmReturn = async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'Invalid loan id' });

    try {
        const loan = await getLoanById(id);
        if (!loan) return res.status(404).json({ error: 'Loan not found' });

        const changed = await markReturned(id);
        if (!changed) {
            return res.status(409).json({ error: `Loan is ${loan.status}, only ACTIVE loans can be returned` });
        }

        await releaseCopy(loan.book_id);

        let fine = null;
        if (loan.days_late > 0) {
            const amount = loan.days_late * Fine_Per_Day;
            const fineId = await createFine(loan.user_id, id, amount);
            fine = { id: fineId, days_late: loan.days_late, amount };
        }

        return res.status(200).json({ message: 'Return confirmed', fine });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Could not confirm return' });
    }
};

//get all my fines
const getMyFines = async (req, res) => {
    try {
        const fines = await getFinesByUser(req.user.id);
        const unpaid = await getUnpaidTotal(req.user.id);
        return res.status(200).json({ fines, unpaid_total: unpaid });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Could not load fines' });
    }
};

module.exports ={requestBorrow, getMyLoans, getMyFines, confirmPickup, confirmReturn, listAllLoans}