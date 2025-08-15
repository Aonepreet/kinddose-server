var path = require("path");
var CollMedicalEquipment=require("../modelsp/Model5eqpdata");

var cloudinary = require("cloudinary").v2;

cloudinary.config({
  cloud_name: 'dbiizrrpj',
  api_key: '944526249867571',
  api_secret: 'B4dyuk4BO9jlaBSGi-AC7pBzOwk'
});




async function saveEqp2(req, resp) {
  console.log("reached controller");
  let fileName1 = "";
  



  //for eqppic

  if (req.files.equipmentImage != null) {
    let path1 = path.join(__dirname, "..", "uploadsp", req.files.equipmentImage.name);
    req.files.equipmentImage.mv(path1);
 console.log("hi");

    await cloudinary.uploader.upload(path1).then(function (picUrlResult) {
      fileName1 = picUrlResult.url;  //for getting url of img on cldnry
      console.log("Equipment file : " + fileName1);
    });

    //console.log("File Uploaded Successfullyy");
  }
  else
    fileName1 = "nopic.jpg";
  req.body.equipmentImage= fileName1;


  var coll2 = new CollMedicalEquipment(req.body);
  //saving data

  coll2.save().then((docu) => {
    resp.json({ status: true, msg: "Equipment saved successfully", obj: docu });
    console.log({ status: true, msg: "Equipment saved successfully", obj: docu });

  }).catch((err) => {
    resp.json({ status: false, msg: err.message });
    console.log(err.message);
  })
}




module.exports={saveEqp2}


