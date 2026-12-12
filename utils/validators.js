// input santaisation for inputs
const sanitizeInput = (value) => {
    if (typeof value !== 'string') return '';
    return value.trim().toLowerCase();
};

//checks for valid email
const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return typeof email === 'string' && emailRegex.test(email);
};

//cehcks for strong passowrd
const isStrongPassword = (password) => {
    if (typeof password !== 'string') return false;
    const passRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
    return passRegex.test(password);
};

//checks to make sure required feilds exist
const validateRequired = (fields, requiredKeys) => {
    for (const key of requiredKeys) {
        if (typeof fields[key] !== 'string' ||    !fields[key].trim()) {
            return `${key} is required`;
        }
    }
    return null;
};

//checks if email exists and is in valid format
const validateEmail = (email) => {
    if (!email) return 'Email is required';
    if (!isValidEmail(email)) return 'Invalid email format';
    return null;
};

//checks password is given and in correct format
const validatePassword = (password) => {
    if (!password) return 'Password is required';
    if (!isStrongPassword(password)) {
        return 'Password must have 8+ chars, upper, lower, number, and special char';
    }
    return null;
};

//validates that a proper full name is given
const validateFullName = (fullName) => {
    if (typeof fullName !== 'string' || !fullName.trim()) return 'Full name is required';
    const length = fullName.trim().length;
    if (length < 2 || length > 50) return 'Full name must be between 2 and 50 characters';
    return null;
}

//validates book entries
const validateBook =(body)=>{
    const { title, author, genre, isbn, description, published_year, copies } = body;

    if (typeof title !== 'string' || !title.trim()) return 'Title is required';
    if (title.trim().length > 200) return 'Title must be less than 200 characters';

    if (typeof author !== 'string' || !author.trim()) return 'Author is required';
    if (author.trim().length > 150) return 'Author must be less than 150 characters';

    if (genre !== undefined && (typeof genre !== 'string' || genre.trim().length > 60)) 
        return 'Genre must be a string and less than 60 characters';

    if (isbn !== undefined) {
        const clean = String(isbn).replace(/[-\s]/g, '');
        if (!/^(\d{9}[\dX]$|^\d{13}$)/.test(clean)) return 'Invalid ISBN format';
    }
    
    if (description !== undefined && (typeof description !== 'string' || description.trim().length > 2000)) {
        return 'Description must be a text and less than 2000 characters';
    }
    
    const maxYear = new Date().getFullYear();
    if (published_year !== undefined && (!Number.isInteger(published_year) || published_year < 1000 || published_year > maxYear)) {
        return 'Invalid publication year';
    }

    if (copies !== undefined && (!Number.isInteger(copies) || copies < 1)) {
        return 'Copies must be a positive integer';
    }
    return null;
}
module.exports = {
    sanitizeInput,
    isValidEmail,
    isStrongPassword,
    validateRequired,
    validateEmail,
    validatePassword,
    validateFullName,
    validateBook
};