var mongoose=require('mongoose');
var userObj={
    emailid:{type:String ,require:true, index:true ,unique:true},
    pwd:String,
    usertype:String
}
var ver={
    versionKey: false,
    //it is to avoid _v field in table that is bydefault to maintain concurrency
};

var schema=new mongoose.Schema(userObj,ver);
var CollRef=mongoose.model("ProjectCollectionSignup",schema);

module.exports=CollRef;