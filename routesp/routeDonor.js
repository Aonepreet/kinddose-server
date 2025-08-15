var express =require("express");


var objDonor=require("../controllersp/controllerDonordata");
var objMed=require("../controllersp/controllerMeddata");
var objList=require("../controllersp/controllerListedMed");
//var objNeedy=require("../controllersp/controllerNeedydata");

var objValidate=require("../configp/validate");
var objEqp=require("../controllersp/controllerEqpdata");
//var objEqpFinder = require("../controllersp/controllerEqpFinder");
var apRouter2=express.Router();


//-----for donor data form----------
apRouter2.post("/donorsave",objDonor.saveDonor);
apRouter2.put("/donorupdate",objDonor.updateDonor);
apRouter2.get("/donorfetch",objDonor.fetchDonor);
apRouter2.post("/donorsave2",objDonor.saveDonor2);



module.exports=apRouter2; 