var path = require("path");
var CollRef = require("../modelsp/Model1signup");
var CollDonor = require("../modelsp/Model2donordata");
var CollMedicine = require("../modelsp/Model3medicinedetails");
var cloudinary = require("cloudinary").v2;

cloudinary.config({
  cloud_name: 'dbiizrrpj',
  api_key: '944526249867571',
  api_secret: 'B4dyuk4BO9jlaBSGi-AC7pBzOwk'
});

/***************FOR MEDICINE DETAILS******************* */

const updateMedicine = async (req, res) => {
  console.log("Update request body:", req.body);

  try {
    const emailid = req.body.emailid;

    if (!emailid) {
      return res.status(400).json({ status: false, msg: "Email ID is required for update." });
    }

    // Fetch existing donor once
    const donor = await CollMedicine.findOne({ emailid });
    if (!donor) {
      return res.status(404).json({ status: false, msg: "Donor not found." });
    }

    // Use existing URLs if not provided in req.body
   

    // Update donor with req.body data
    const result = await CollMedicine.updateOne({ emailid }, { $set: req.body });

    if (result.modifiedCount === 0) {
      return res.json({ status: false, msg: "No changes detected or update failed." });
    }

    res.json({ status: true, msg: "Record Updated" });
  } catch (err) {
    console.error("Update Error:", err);
    res.status(500).json({ status: false, msg: "Update failed: " + err.message });
  }
};




const saveMedicine = async (req, res) => {
  try {
    const medicine = new CollMedicine(req.body);
    await medicine.save();
    res.status(201).json({ message: "Donor saved successfully" });

  } catch (error) {
    res.status(500).json({ error: "Failed to save donor" });
  }
};




const updateMedicine2 = async (req, res) => {
  console.log("Update request body:", req.body);

  try {
    const emailid = req.body.emailid;

    if (!emailid) {
      return res.status(400).json({ status: false, msg: "Email ID is required for update." });
    }

    
    const updatedMedicine = await CollMedicine.findOneAndUpdate(
      { emailid: emailid }, // Query: find by emailid
      { $set: req.body },   // Update: apply all fields from req.body
      { new: true, runValidators: true } // Options
    );

    if (!updatedMedicine) {
      // If updatedMedicine is null, no document was found with that emailid
      return res.status(404).json({ status: false, msg: "Medicine record not found for the given Email ID." });
    }

    // If update was successful, send back the updated document (optional, but useful)
    res.json({ status: true, msg: "Medicine record updated successfully", obj: updatedMedicine });

  } catch (err) {
    // Handle Mongoose validation errors or other database errors
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(val => val.message);
      return res.status(400).json({ status: false, msg: messages.join(', ') });
    }
    console.error("Update Error:", err);
    res.status(500).json({ status: false, msg: "Update failed: " + err.message });
  }
};
module.exports={updateMedicine2,updateMedicine,saveMedicine}