var mongoose=require('mongoose');


var userObj={
emailid: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  age: {
    type: Number,
    required: true,
    min: 1,
    max: 120
  },
  gender: {
    type: String,
    enum: ["Male", "Female", "Other"],
    required: true
  },
  curaddress: {
    type: String,
    required: true
  },
  curcity: {
    type: String,
    required: true
  },
  contact: {
    type: String,
    required: true,
    match: /^[0-9]{10}$/
  },
  qualification: {
    type: String,
    enum: ["10th", "12th", "Graduate", "Post-Graduate"],
    required: true
  },
  occupation: {
    type: String,
    enum: ["Student", "Employee", "Self-Employed", "Unemployed"],
    required: true
  },
  adhaarpic: {
    type: String, // Will hold file path or cloud URL
    //required: false
  },
  profilepic: {
    type: String, // Will hold file path or cloud URL
   // required: false
  },
  status: {
    type: Number,
    default: 1
  }
};


var ver={
    versionKey: false,
    //it is to avoid _v field in table that is bydefault to maintain concurrency
};

var schema=new mongoose.Schema(userObj,ver);
var CollDonor=mongoose.model("ProjectCollectionDonordata",schema);

module.exports=CollDonor;
