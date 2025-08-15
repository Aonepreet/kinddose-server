var express=require("express");
var route1=require("./routesp//routeUser");
var route2=require("./routesp//routeDonor");
var route3=require("./routesp//routeMed");
var route4=require("./routesp//routeNeedy");
let mongoose=require("mongoose");
var fileuploader=require("express-fileupload");

const cors=require("cors");
var dotenv=require('dotenv');
dotenv.config();
console.log(process.env.SEC_KEY);


var ap= express();
ap.use(fileuploader());
ap.use(cors());
ap.use(express.json());






ap.listen(2003,()=>{
    console.log("Server started successfully at 2003");
})


//mongodb atlas connectivity
// connection string:  mongodb+srv://aonepreetsidhu:gxtqwuSqyTUjHCeZ@cluster0.6tuztuo.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0    
// pswd : gxtqwuSqyTUjHCeZ

let mondodbAtlasUrl="mongodb+srv://aonepreetsidhu:gxtqwuSqyTUjHCeZ@cluster0.6tuztuo.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0"
mongoose.connect(mondodbAtlasUrl)
  .then(() => {
    console.log("Connected");
  })
  .catch((err) => {
    console.log(err.message);
  });


ap.use(express.urlencoded(true));
ap.use("/route",route1)
ap.use("/routedonor",route2)
//ap.use("/routeneedy",route4)
//ap.use("/routemed",route3)


ap.use("/",(req,resp)=>{
    resp.send("Welcome to my project");
})

