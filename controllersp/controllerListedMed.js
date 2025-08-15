const Medicine = require('../modelsp/Model3medicinedetails'); // Adjust path as per your project structure



const fetchMedicine = async (req, res) => {
  console.log("Fetch medicines request received.");
  try {
    const emailidToFetch = req.query.emailid; // Get emailid from query parameter

    if (!emailidToFetch) {
      return res.status(400).json({ status: false, msg: "Email ID is required to fetch medicines." });
    }

    // Find all medicine documents that match the provided emailid
    // The .lean() method makes the query return plain JavaScript objects instead of Mongoose documents.
    // This can improve performance for read-only operations.
    const medicines = await Medicine.find({ emailid: emailidToFetch }).lean();

    if (medicines.length > 0) {
      res.json({
        status: true,
        msg: "Medicines fetched successfully!",
        obj: medicines // Return the array of medicine objects
      });
      console.log(`Fetched ${medicines.length} medicines for email ID: ${emailidToFetch}`);
    } else {
      res.json({
        status: false,
        msg: "No medicines found for this Email ID."
      });
      console.log(`No medicines found for email ID: ${emailidToFetch}`);
    }

  } catch (err) {
    console.error("Try after some time:", err.message);
    res.status(500).json({
      status: false,
      msg: "Server error while fetching medicines: " + err.message
    });
  }
};






function deleteMedicine(req,resp)
{
    Medicine.findOneAndDelete({medicinename:req.body.medicinename})
    .then((docu)=>{
        if(docu!=null)
           resp.json({status:true,msg:"Medicine Deleted Successfully!!!",obj:docu});
        else
               resp.json({status:false,msg:"Medicine Not Found"});   
    })
    .catch((err)=>{
        return resp.json({status: false, msg: err.message });
    });


    
}

module.exports = {
  fetchMedicine,deleteMedicine
  // ... other exported functions like updateMedicine, saveDonor2
};
