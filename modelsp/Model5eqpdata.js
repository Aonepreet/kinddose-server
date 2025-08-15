var mongoose = require('mongoose');

// Define the schema for medical equipment
var equipmentObj = {
  emailid: {
    type: String,
    required: true,
    lowercase: true,
    trim: true,
    // Note: 'unique: true' might not be suitable here if one donor can list multiple equipment items.
    // If equipment details are unique per donor, then it's fine.
    // If a donor can list multiple equipment, consider removing 'unique'.
  },
  equipmentname: {
    type: String,
    required: true,
    trim: true
  },
  manufacturer: {
    type: String,
    required: true,
    trim: true
  },
  lastmaintaineddate: {
    type: Date, // Use Date type for dates
    required: true
  },
  condition: {
    type: String,
    enum: ["New", "Used - Excellent", "Used - Good", "Used - Fair", "Used - Needs Repair", "Refurbished"],
    required: true
  },
  count: {
    type: Number,
    required: true,
    
  },
  additionaldetails: {
    type: String,
    required: false // Optional field
  },
  equipmentImage: {
    type: String, // Will store the URL or path to the uploaded image
    required: false // Image is optional for now, based on your form logic
  },
  status: {
    type: Number,
    default: 1 // Default status, e.g., 1 for available
  }
};

// Configuration for the schema
var schemaOptions = {
  versionKey: false, // To avoid the __v field in the database
};

// Create the Mongoose schema
var equipmentSchema = new mongoose.Schema(equipmentObj, schemaOptions);

// Create the Mongoose model
var CollMedicalEquipment = mongoose.model("ProjectCollectionMedicalEquipment", equipmentSchema);

module.exports = CollMedicalEquipment;
