const mongoose = require('mongoose');
var Medicine = require("../modelsp/Model3medicinedetails");
var Donor = require("../modelsp/Model2donordata");
var MedicalEquipment=require("../modelsp/Model5eqpdata");

const getDistinctCities = async (req, res) => {
  console.log("getDistinctCities controller hit!");
  try {
    // Use .distinct() to get unique values for the 'currentCity' field from the Donor collection
    const cities = await Donor.distinct('curcity');

    if (cities.length > 0) {
      res.json({
        status: true,
        msg: "Distinct cities fetched successfully!",
        obj: cities.filter(city => city && city.trim() !== '') // Filter out null/empty strings
      });
      console.log(`Fetched ${cities.length} distinct cities.`);
    } else {
      res.status(404).json({
        status: false,
        msg: "No cities found in the donor data."
      });
      console.log("No distinct cities found.");
    }
  } catch (err) {
    console.error("Error in getDistinctCities controller:", err.message);
    res.status(500).json({
      status: false,
      msg: "Server error while fetching cities: " + err.message
    });
  }
};


const getMedicineNamesByCity = async (req, res) => {
  console.log("getMedicineNamesByCity controller hit!");
  try {
    const city = req.query.city;

    if (!city) {
      return res.status(400).json({ status: false, msg: "City is required to fetch medicine names." });
    }

    // 1. Find all donors in the specified city
    // Select only the 'emailid' field to optimize the query
    const donorsInCity = await Donor.find({ curcity: city }).select('emailid').lean();

    if (donorsInCity.length === 0) {
      return res.status(404).json({
        status: false,
        msg: `No donors found in ${city}.`
      });
    }

    // Extract email IDs of these donors
    const donorEmails = donorsInCity.map(donor => donor.emailid);

    // 2. Find distinct medicine names from the Medicine collection
    // where the 'emailid' matches one of the donorEmails found above
    const distinctMedicineNames = await Medicine.distinct('medicinename', {
      emailid: { $in: donorEmails }
    });

    if (distinctMedicineNames.length > 0) {
      res.json({
        status: true,
        msg: `Distinct medicine names for ${city} fetched successfully!`,
        obj: distinctMedicineNames.filter(name => name && name.trim() !== '') // Filter out null/empty strings
      });
      console.log(`Fetched ${distinctMedicineNames.length} distinct medicine names for ${city}.`);
    } else {
      res.status(404).json({
        status: false,
        msg: `No medicines found for donors in ${city}.`
      });
      console.log(`No medicines found for donors in ${city}.`);
    }
  } catch (err) {
    console.error("Error in getMedicineNamesByCity controller:", err.message);
    res.status(500).json({
      status: false,
      msg: "Server error while fetching medicine names: " + err.message
    });
  }
};



const getMeddetails = async (req, res) => {
  try {
    const { city, medicinename } = req.query;

    if (!city || !medicinename) {
      return res.status(400).json({ status: false, msg: "Both city and medicine name are required." });
    }

    const donors = await Donor.find({ curcity: city }).select('emailid').lean();
    const donorEmails = donors.map(d => d.emailid);

    const meds = await Medicine.find({
      emailid: { $in: donorEmails },
      medicinename: { $regex: `^${medicinename}$`, $options: "i" }
       // Case-insensitive exact match
    }).lean();

    if (meds.length === 0) {
      return res.json({ status: false, msg: "No medicine details found for this selection." });
    }

    res.json({
      status: true,
      msg: `Found ${meds.length} medicine entries.`,
      obj: meds
    });

  } catch (err) {
    res.status(500).json({
      status: false,
      msg: "Server error while fetching medicine details: " + err.message
    });
  }
};

//-----------------donor model
async function getDonorDetails(req, resp) {
    console.log("getDonorDetails controller hit!");
    try {
        // The frontend passes emailId as a query parameter: /route/donorfetch?emailId=donor@example.com
        const emailIdToFetch = req.query.emailid;

        if (!emailIdToFetch) {
            return resp.status(400).json({ status: false, msg: "Email ID is required to fetch donor details." });
        }

        // Find the donor data using your Mongoose model
        const donorData = await Donor.findOne({ emailid: emailIdToFetch }).lean(); // Use emailid to match your schema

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
}





///EQPDETAILS



const getEquipmentNamesByCity = async (req, res) => {
  console.log("getEquipmentNamesByCity controller hit!");
  try {
    const city = req.query.city;

    if (!city) {
      return res.status(400).json({ status: false, msg: "City is required to fetch equipment names." });
    }

    // 1. Find all donors in the specified city
    const donorsInCity = await Donor.find({ curcity: city }).select('emailid').lean();

    if (donorsInCity.length === 0) {
      return res.status(404).json({
        status: false,
        msg: `No donors found in ${city}.`
      });
    }

    // Extract email IDs of these donors
    const donorEmails = donorsInCity.map(donor => donor.emailid);

    // 2. Find distinct equipment names from the MedicalEquipment collection
    const distinctEquipmentNames = await MedicalEquipment.distinct('equipmentname', {
      emailid: { $in: donorEmails }
    });

    if (distinctEquipmentNames.length > 0) {
      res.json({
        status: true,
        msg: `Distinct equipment names for ${city} fetched successfully!`,
        obj: distinctEquipmentNames.filter(name => name && name.trim() !== '') // Filter out null/empty strings
      });
      console.log(`Fetched ${distinctEquipmentNames.length} distinct equipment names for ${city}.`);
    } else {
      res.status(404).json({
        status: false,
        msg: `No equipment found for donors in ${city}.`
      });
      console.log(`No equipment found for donors in ${city}.`);
    }
  } catch (err) {
    console.error("Error in getEquipmentNamesByCity controller:", err.message);
    res.status(500).json({
      status: false,
      msg: "Server error while fetching equipment names: " + err.message
    });
  }
};

// This is the function to get equipment details by equipment name and city
const getEquipmentDetails = async (req, res) => {
  console.log("getEquipmentDetails controller hit!");
  try {
    const { city, equipmentname } = req.query;

    if (!city || !equipmentname) {
      return res.status(400).json({ status: false, msg: "Both city and equipment name are required." });
    }

    // 1. Find all donors in the specified city
    const donors = await Donor.find({ curcity: city }).select('emailid').lean();
    const donorEmails = donors.map(d => d.emailid);

    if (donorEmails.length === 0) {
      return res.status(404).json({ status: false, msg: `No donors found in ${city}.` });
    }

    // 2. Find equipment details from the MedicalEquipment collection
    const equipmentDetails = await MedicalEquipment.find({
      emailid: { $in: donorEmails },
      equipmentname: { $regex: `^${equipmentname}$`, $options: "i" } // Case-insensitive exact match
    }).lean();

    if (equipmentDetails.length === 0) {
      return res.json({ status: false, msg: "No equipment details found for this selection." });
    }

    res.json({
      status: true,
      msg: `Found ${equipmentDetails.length} equipment entries.`,
      obj: equipmentDetails
    });

  } catch (err) {
    console.error("Error in getEquipmentDetails controller:", err.message);
    res.status(500).json({
      status: false,
      msg: "Server error while fetching equipment details: " + err.message
    });
  }
};



module.exports={getDistinctCities,getMedicineNamesByCity,getMeddetails,getDonorDetails,getEquipmentDetails,getEquipmentNamesByCity};