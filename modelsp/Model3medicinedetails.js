const mongoose = require('mongoose');


var userObj={
  emailid: {
    type: String,
    required: [true, 'Donor Email ID is required.'],
    trim: true,
    lowercase: true,
    // You might want to add a regex for email validation here
     match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address']
  },
  medicinename: {
    type: String,
    required: [true, 'Medicine Name is required.'],
    trim: true,
  },
  company: {
    type: String,
    required: [true, 'Company name is required.'],
    trim: true,
  },
  expirydate: {
    type: Date, // Store as Date object
    required: [true, 'Expiry Date is required.'],
    // You might want to add validation to ensure it's a future date
    validate: {
      validator: function(v) {
        return v > new Date(); // Ensure expiry date is in the future
      },
      message: props => `${props.value} is not a valid future expiry date!`
    }
  },
  packing: {
    type: String,
    required: [true, 'Packing type is required.'],
    enum: {
      values: ['Strip', 'Bottle', 'Blister Pack', 'Tube', 'Vial', 'Ampoule', 'Box', 'Other'],
      message: '{VALUE} is not a supported packing type.'
    }
  },
  quantity: {
    type: String,
    required: [true, 'Quantity is required.'],
    //min: [1, 'Quantity must be at least 1.'],
    trim: true,
  },
  otherinfo: {
    type: String,
    default: '', // Optional field, default to empty string
    trim: true,
  },
}

var ver={
    versionKey: false,
    //it is to avoid _v field in table that is bydefault to maintain concurrency
};

var schema=new mongoose.Schema(userObj,ver);
var CollMedicine=mongoose.model("ProjectCollectionMedicinedata",schema);

module.exports=CollMedicine;