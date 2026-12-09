const {requestLoan, countOpenLoans, hasOpenLoanForBook, getLoansByUser} = require ('../models/loanModel.js');
const {getUnpaidTotal}=require('../models/fineModel.js');
const{getBookById}=require('../models/bookModel.js');
const{Borrow_Limit}=require('../utils/loanRules.js');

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

const getMyLoans = async (req, res) => {
    try {
        const loans = await getLoansByUser(req.user.id);
        return res.status(200).json({loans});
    } catch (error) {
        console.error(error);
        return res.status(500).json({error: 'Could not load the laons'});
    }
};
module.exports ={requestBorrow, getMyLoans}