const mongoose = require('mongoose');

// Define the schema for the Needy Profile details
const needySchema = new mongoose.Schema({
  emailid: {
    type: String,
    required: [true, 'Email ID is required.'],
    unique: true, // Email ID should be unique for each needy profile
    trim: true,
    lowercase: true,
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address']
  },
  contact: {
    type: String,
    required: [true, 'Contact number is required.'],
    trim: true,
    // You might want to add a regex for phone number validation here
    // match: [/^\d{10}$/, 'Please enter a valid 10-digit contact number']
  },
  name: {
    type: String,
    required: [true, 'Name is required.'],
    trim: true,
  },
  dob: {
    type: Date, // Store as Date object
    // Consider if DOB is required or optional based on your OCR reliability
    // required: [true, 'Date of Birth is required.'],
  },
  gender: {
    type: String,
    // Consider if gender is required or optional
    // required: [true, 'Gender is required.'],
    enum: {
      values: ['Male', 'Female', 'Other', 'N/A'], // Common gender options, including 'N/A' for OCR failures
      message: '{VALUE} is not a supported gender.'
    }
  },
  address: {
    type: String,
    // Consider if address is required or optional
    // required: [true, 'Address is required.'],
    trim: true,
  },
  frontaadhaarurl: {
    type: String,
    
  },
  backaadhaarurl: {
    type: String,
    
  },
}, );
var ver={
    versionKey: false,
    //it is to avoid _v field in table that is bydefault to maintain concurrency
};
// Create the Mongoose model from the schema
const CollNeedy = mongoose.model('ProjectCollectionNeedydata', needySchema);

module.exports = CollNeedy;
