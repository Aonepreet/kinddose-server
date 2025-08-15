var express =require("express");

var obj=require("../controllersp/controllerSignLogin");
var objDonor=require("../controllersp/controllerDonordata");
var objMed=require("../controllersp/controllerMeddata");
var objList=require("../controllersp/controllerListedMed");
//var objNeedy=require("../controllersp/controllerNeedydata");
var objNeedy2=require("../controllersp/controllerNeedy");
//const { loginUser } = require('./con');
var objMedFinder=require("../controllersp/controllerMedFinder");
var objValidate=require("../configp/validate");
var objEqp=require("../controllersp/controllerEqpdata");
//var objEqpFinder = require("../controllersp/controllerEqpFinder");
var apRouter=express.Router();
apRouter.post("/signup",obj.doSignup);
apRouter.post('/login',objValidate.validateToken,obj.loginUser);


//-----for donor data form----------
apRouter.post("/donorsave",objDonor.saveDonor);
apRouter.put("/donorupdate",objDonor.updateDonor);
apRouter.get("/donorfetch",objDonor.fetchDonor);
apRouter.post("/donorsave2",objDonor.saveDonor2);


//*********for medicine data*********** */
apRouter.post("/medicinesave",objMed.saveMedicine);
apRouter.put("/medicineupdate",objMed.updateMedicine2);


apRouter.get("/medicinefetch",objList.fetchMedicine);
apRouter.post("/medicinedelete",objList.deleteMedicine);


/************For Needy Data************ */


apRouter.post("/needysave2",objNeedy2.saveNeedy2);
apRouter.get("/needyfetch",objNeedy2.fetchNeedy);


apRouter.put("/needyupdate",objNeedy2.updateNeedy);
apRouter.post("/extract",objNeedy2.extractInfoFromImage);


////------------for fetching medicines---------
//apRouter.get("/medicinefinder",objMedFinder.fetchMedicine);
 apRouter.get("/getcity",objMedFinder.getDistinctCities);

 apRouter.get("/getmedicine",objMedFinder.getMedicineNamesByCity);
 apRouter.get("/getmeddetails",objMedFinder.getMeddetails);
 apRouter.get("/getdonordetails",objMedFinder.getDonorDetails);

 apRouter.post("/eqpdetails",objEqp.saveEqp2);
 apRouter.get("/getequipmentnames", objMedFinder.getEquipmentNamesByCity);
apRouter.get("/getequipmentdetails", objMedFinder.getEquipmentDetails);
 //apRouter.get("/geteqpdetails",objEqpFinder.getDistinctCities)
 //apRouter.get("/getcity2",objEqpFinder.getDistinctCities2)


module.exports=apRouter; 