const mongoose = require('mongoose');
const Needy = require('../modelsp/Model4needydata'); // Your Needy Mongoose model
const cloudinary = require('cloudinary').v2; // Cloudinary SDK
 var path = require("path");
// --- IMPORTANT: Configure Cloudinary with your actual credentials ---
// It's highly recommended to load these from environment variables (e.g., using 'dotenv' package)
cloudinary.config({
  cloud_name: 'dbiizrrpj',
  api_key: '944526249867571',
  api_secret: 'B4dyuk4BO9jlaBSGi-AC7pBzOwk'
});


/*****Gemini Integration********** */
const{GoogleGenerativeAI}=require("@google/generative-ai");
const genAI=new GoogleGenerativeAI("AIzaSyCS5iEZQwE3o3xfLfZsMvWPvVNJm-7LvSA");
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

async function RajeshBansalKaChirag(imgurl, type) {
  // Select prompt based on Aadhaar side
  let myprompt = "";

  if (type === "front") {
    myprompt = `Read the text from the front side of the Aadhaar card in this image. 
Return ONLY the data in this strict JSON format:
{
  "adhaar_number": "",
  "name": "",
  "gender": "",
  "dob": ""
}
Do not provide anything outside the JSON.`;
  } else if (type === "back") {
    myprompt = `Read the address from the back side of the Aadhaar card in this image. 
Return ONLY the data in this strict JSON format:
{
  "address": ""
}
Do not provide anything outside the JSON.`;
  } else {
    throw new Error("Invalid Aadhaar type. Must be 'front' or 'back'.");
  }

  // Fetch image as buffer
  const imageResp = await fetch(imgurl).then((response) => response.arrayBuffer());

  // Send to Gemini model
  const result = await model.generateContent([
    {
      inlineData: {
        data: Buffer.from(imageResp).toString("base64"),
        mimeType: "image/jpeg",
      },
    },
    myprompt,
  ]);

  const geminiRaw = result.response.text();
  console.log("Raw Gemini response:", geminiRaw);

  // Clean and parse the JSON
  const cleaned = geminiRaw.replace(/```json|```/g, '').trim();
  const jsonData = JSON.parse(cleaned);
  console.log("Parsed Gemini data:", jsonData);

  return jsonData;
}

const extractInfoFromImage = async (req, res) => {
  try {
    const file = req.files.image;
    const type = req.body.type;

    const tempPath = path.join(__dirname, "..", "uploadsp", file.name);
    await file.mv(tempPath);

    const uploadResult = await cloudinary.uploader.upload(tempPath);
    const extracted = await RajeshBansalKaChirag(uploadResult.url,type);

    if (type === 'front') {
      res.json({
        status: true,
        name: extracted.name,
        dob: extracted.dob,
        gender: extracted.gender,
      });
    } else if (type === 'back') {
      res.json({
        status: true,
        address: extracted.address,
      });
    } else {
      res.json({ status: true, msg: "unknown type" });
    }

  } catch (err) {
    console.log("Extraction failed from c:", err);
    res.json({ status: false, msg: err.message });
  }
};





 
const saveNeedy2 = async (req, res) => {
  console.log("saveNeedy2 controller hit!");
  console.log("Full req.body received:", req.body); // This will show the Base64 strings for images

  try {
    // Extract all fields from req.body
    const {
      emailid,
      contact,
      name,
      dob,
      gender,
      address,
      frontaadhaarurl, // This will be the Base64 string from the frontend
      backaadhaarurl   // This will be the Base64 string from the frontend
    } = req.body;

    // Initialize variables for Cloudinary URLs
    let uploadedFrontAadhaarUrl = null;
    let uploadedBackAadhaarUrl = null;

    // --- Process front Aadhaar image (if provided as Base64) ---
    if (frontaadhaarurl && typeof frontaadhaarurl === 'string' && frontaadhaarurl.startsWith('data:image')) {
      try {
        // Upload the Base64 string directly to Cloudinary
        const result = await cloudinary.uploader.upload(frontaadhaarurl, {
          folder: 'needy_aadhaar_front', // Optional: specify a folder in Cloudinary
          resource_type: 'image' // Ensure it's treated as an image
        });
        uploadedFrontAadhaarUrl = result.secure_url; // Get the public URL
        console.log("Front Aadhaar uploaded to Cloudinary:", uploadedFrontAadhaarUrl);
      } catch (uploadErr) {
        console.error("Cloudinary upload error for front Aadhaar:", uploadErr);
        // Decide how to handle upload failure: either return an error or proceed without the URL
        // For now, we'll let it be null if upload fails for that specific image.
      }
    } else if (frontaadhaarurl && typeof frontaadhaarurl === 'string' && !frontaadhaarurl.startsWith('data:image')) {
      // If it's not a Base64 string but a URL (e.g., existing URL from a fetch operation)
      uploadedFrontAadhaarUrl = frontaadhaarurl;
    }


    // --- Process back Aadhaar image (if provided as Base64) ---
    if (backaadhaarurl && typeof backaadhaarurl === 'string' && backaadhaarurl.startsWith('data:image')) {
      try {
        // Upload the Base64 string directly to Cloudinary
        const result = await cloudinary.uploader.upload(backaadhaarurl, {
          folder: 'needy_aadhaar_back', // Optional: specify a folder in Cloudinary
          resource_type: 'image' // Ensure it's treated as an image
        });
        uploadedBackAadhaarUrl = result.secure_url; // Get the public URL
        console.log("Back Aadhaar uploaded to Cloudinary:", uploadedBackAadhaarUrl);
      } catch (uploadErr) {
        console.error("Cloudinary upload error for back Aadhaar:", uploadErr);
      }
    } else if (backaadhaarurl && typeof backaadhaarurl === 'string' && !backaadhaarurl.startsWith('data:image')) {
      // If it's not a Base64 string but a URL (e.g., existing URL from a fetch operation)
      uploadedBackAadhaarUrl = backaadhaarurl;
    }

    // Prepare the data to be saved to MongoDB
    const needyProfileToSave = {
      emailid,
      contact,
      name,
      dob,
      gender,
      address,
      frontaadhaarurl: uploadedFrontAadhaarUrl, // Store the Cloudinary URL (or null if no valid Base64/URL)
      backaadhaarurl: uploadedBackAadhaarUrl    // Store the Cloudinary URL (or null if no valid Base64/URL)
    };

    // Save the new profile to MongoDB
    const newNeedyProfile = await Needy.create(needyProfileToSave);

    if (newNeedyProfile) {
      res.json({
        status: true,
        msg: "Needy Profile Saved Successfully!!!",
        obj: newNeedyProfile // Return the saved document with URLs
      });
      console.log("Needy Profile saved:", newNeedyProfile.emailid);
    } else {
      res.status(500).json({ status: false, msg: "Failed to create needy profile." });
    }

  } catch (err) {
    console.error("Error in saveNeedy2 controller:", err);
    // Handle Mongoose validation errors
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(val => val.message);
      return res.status(400).json({ status: false, msg: messages.join(', ') });
    }
    // Handle duplicate key error (e.g., if emailid is unique)
    if (err.code === 11000) {
      return res.status(409).json({ status: false, msg: "Profile with this Email ID already exists." });
    }
    res.status(500).json({ status: false, msg: "Server error while saving profile: " + err.message });
  }
};
///----------------------------------------------------------------------//
const fetchNeedy = async (req, res) => {
  console.log("fetchNeedyProfile controller hit!");
  console.log("req.query received:", req.query); // Check query parameters

  try {
    const emailidToFetch = req.query.emailid; // Frontend sends 'emailId' as query param

    if (!emailidToFetch) {
      return res.status(400).json({ status: false, msg: "Email ID is required to fetch profile." });
    }

    // Find the needy profile by emailid
    const reqneedy = await Needy.findOne({ emailid: emailidToFetch });

    if (reqneedy) {
      res.json({
        status: true,
        msg: "Needy profile fetched successfully!",
        obj: reqneedy // Return the found document
      });
      console.log("Needy profile found for:", emailidToFetch);
    } else {
      res.status(404).json({
        status: false,
        msg: "No profile found for this Email ID."
      });
      console.log("Needy profile not found for:", emailidToFetch);
    }

  } catch (err) {
    console.error("Error in fetchNeedyProfile controller:", err);
    res.status(500).json({ status: false, msg: "Server error while fetching profile: " + err.message });
  }
};


//----------------------update needy----------------------
const updateNeedy = async (req, res) => {
  console.log("updateNeedyProfile controller hit!");
  console.log("Email ID for update:", req.body.emailid);
  console.log("Full req.body received for update:", req.body);

  try {
    const emailidToUpdate = req.body.emailid;
    const {
      emailid, // New emailid (if changed, though typically emailid is immutable key)
      contact,
      name,
      dob,
      gender,
      address,
      frontaadhaarurl, // Base64 string or existing URL
      backaadhaarurl   // Base64 string or existing URL
    } = req.body;

    // Find the existing profile first to get current image URLs if not updated
    const existingProfile = await Needy.findOne({ emailid: emailidToUpdate });
    if (!existingProfile) {
      return res.status(404).json({ status: false, msg: "Profile not found for update." });
    }

    let uploadedFrontAadhaarUrl = existingProfile.frontaadhaarurl; // Default to existing URL
    let uploadedBackAadhaarUrl = existingProfile.backaadhaarurl;   // Default to existing URL

    // Process front Aadhaar image if a new Base64 string is provided
    if (frontaadhaarurl && typeof frontaadhaarurl === 'string' && frontaadhaarurl.startsWith('data:image')) {
      try {
        const result = await cloudinary.uploader.upload(frontaadhaarurl, {
          folder: 'uploadsp',
          resource_type: 'image'
        });
        uploadedFrontAadhaarUrl = result.secure_url;
        console.log("Front Aadhaar updated and uploaded to Cloudinary:", uploadedFrontAadhaarUrl);
      } catch (uploadErr) {
        console.error("Cloudinary upload error for front Aadhaar during update:", uploadErr);
        // If upload fails, keep the existing URL or set to null based on desired behavior
        uploadedFrontAadhaarUrl = existingProfile.frontaadhaarurl;
      }
    } else if (frontaadhaarurl === null || frontaadhaarurl === '') {
      // If frontend explicitly sends null/empty string, clear the URL
      uploadedFrontAadhaarUrl = null;
    }
    // If frontaadhaarurl is a string but not base64 (meaning it's an existing URL), it's already handled by default

    // Process back Aadhaar image if a new Base64 string is provided
    if (backaadhaarurl && typeof backaadhaarurl === 'string' && backaadhaarurl.startsWith('data:image')) {
      try {
        const result = await cloudinary.uploader.upload(backaadhaarurl, {
          folder: 'uploadsp',
          resource_type: 'image'
        });
        uploadedBackAadhaarUrl = result.secure_url;
        console.log("Back Aadhaar updated and uploaded to Cloudinary:", uploadedBackAadhaarUrl);
      } catch (uploadErr) {
        console.error("Cloudinary upload error for back Aadhaar during update:", uploadErr);
        uploadedBackAadhaarUrl = existingProfile.backaadhaarurl;
      }
    } else if (backaadhaarurl === null || backaadhaarurl === '') {
      uploadedBackAadhaarUrl = null;
    }


    // Prepare the update data. Use the new emailid if provided, otherwise keep old.
    const updateData = {
      emailid: emailid || emailidToUpdate, // Allow emailid to be updated if provided in body
      contact,
      name,
      dob,
      gender,
      address,
      frontaadhaarurl: uploadedFrontAadhaarUrl,
      backaadhaarurl: uploadedBackAadhaarUrl
    };

    // Use findOneAndUpdate to update the document
    const updatedNeedyProfile = await Needy.findOneAndUpdate(
      { emailid: emailidToUpdate }, // Query to find the document
      { $set: updateData },         // Update operation
      { new: true, runValidators: true } // Return the updated document, run schema validators
    );

    if (updatedNeedyProfile) {
      res.json({
        status: true,
        msg: "Needy Profile Updated Successfully!!!",
        obj: updatedNeedyProfile // Return the updated document with new URLs
      });
      console.log("Needy Profile updated for:", emailidToUpdate);
    } else {
      res.status(500).json({ status: false, msg: "Failed to update needy profile." });
    }

  } catch (err) {
    console.error("Error in updateNeedyProfile controller:", err);
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(val => val.message);
      return res.status(400).json({ status: false, msg: messages.join(', ') });
    }
    if (err.code === 11000) {
      return res.status(409).json({ status: false, msg: "Profile with this Email ID already exists." });
    }
    res.status(500).json({ status: false, msg: "Server error while updating profile: " + err.message });
  }
};

module.exports = {
  saveNeedy2,fetchNeedy,updateNeedy,extractInfoFromImage
  // ... (don't forget to export other functions like fetch, update, delete)
};
