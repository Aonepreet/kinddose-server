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


const saveDonor = async (req, res) => {
  try {
    const donor = new CollDonor(req.body);
    await donor.save();
    res.status(201).json({ message: "Donor saved successfully" });

  } catch (error) {
    res.status(500).json({ error: "Failed to save donor" });
  }
};



// Fetch Donor by Email
const fetchDonor = async (req, resp) => {
 
 try {
        
        const emailIdToFetch = req.query.emailid; // Or req.params.emailId if using a route param like /fetch/:emailId
           console.log(emailIdToFetch);
        if (!emailIdToFetch) {
            return resp.status(400).json({ status: false, msg: "Email ID is required to fetch donor details." });
        }

        
         const donorData = await CollDonor.findOne({ emailid: emailIdToFetch });

        

        // Simulate a database delay
        await new Promise(resolve => setTimeout(resolve, 500));

        //const donorData = mockDonorData; // In real app: donorData from your actual database query

        if (donorData) {
            resp.json({ status: true, msg: "Donor data fetched successfully", obj: donorData });
            console.log("Donor data fetched for:", emailIdToFetch);
        } else {
            resp.status(404).json({ status: false, msg: "Donor not found with provided Email ID." });
            console.log("Donor not found for:", emailIdToFetch);
        }

    } catch (err) {
        console.error("Error in getDonorDetails controller:", err.message);
        resp.status(500).json({ status: false, msg: "Server error while fetching donor details: " + err.message });
    }
};




  

//



// old save
async function saveDonor2(req, resp) {
  let fileName1 = "";
  let fileName2 = "";



  //for profilepic

  if (req.files.profilepic != null) {
    let path1 = path.join(__dirname, "..", "uploadsp", req.files.profilepic.name);
    req.files.profilepic.mv(path1);


    await cloudinary.uploader.upload(path1).then(function (picUrlResult) {
      fileName1 = picUrlResult.url;  //for getting url of img on cldnry
      console.log("profile file : " + fileName1);
    });

    //console.log("File Uploaded Successfullyy");
  }
  else
    fileName1 = "nopic.jpg";
  req.body.profilepic = fileName1;




  //for adhaarpic
  if (req.files.adhaarpic != null) {
    let path2 = path.join(__dirname, "..", "uploadsp", req.files.adhaarpic.name);
    req.files.adhaarpic.mv(path2);


    await cloudinary.uploader.upload(path2).then(function (picUrlResult) {
      fileName2 = picUrlResult.url;  //for getting url of img on cldnry
      console.log("aadhaar file : " + fileName2);
    });

    //console.log("File Uploaded Successfullyy");
  }
  else
    fileName2 = "nopic.jpg";
  req.body.adhaarpic = fileName2;



  var coll2 = new CollDonor(req.body);
  //saving data

  coll2.save().then((docu) => {
    resp.json({ status: true, msg: "Record saved successfully", obj: docu });
    console.log({ status: true, msg: "Record saved successfully", obj: docu });

  }).catch((err) => {
    resp.json({ status: false, msg: err.message });
    console.log(err.message);
  })




}
const updateDonor = async (req, res) => {
  console.log("Update request body:", req.body);

  try {
    const emailid = req.body.emailid;

    if (!emailid) {
      return res.status(400).json({ status: false, msg: "Email ID is required for update." });
    }

    // Fetch existing donor once
    const donor = await CollDonor.findOne({ emailid });
    if (!donor) {
      return res.status(404).json({ status: false, msg: "Donor not found." });
    }

    // Use existing URLs if not provided in req.body
    if (!req.body.profilepic) req.body.profilepic = donor.profilepic || "";
    if (!req.body.adhaarpic) req.body.adhaarpic = donor.adhaarpic || "";

    // Update donor with req.body data
    const result = await CollDonor.updateOne({ emailid }, { $set: req.body });

    if (result.modifiedCount === 0) {
      return res.json({ status: false, msg: "No changes detected or update failed." });
    }

    res.json({ status: true, msg: "Record Updated" });
  } catch (err) {
    console.error("Update Error:", err);
    res.status(500).json({ status: false, msg: "Update failed: " + err.message });
  }
};

module.exports={updateDonor,saveDonor2,saveDonor,fetchDonor}