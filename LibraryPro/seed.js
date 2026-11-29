require("dotenv").config();
const mongoose=require("mongoose"),bcrypt=require("bcryptjs");
const UserSchema=new mongoose.Schema({name:String,email:{type:String,unique:true},password:String,role:String,phone:String,membershipNo:String,active:{type:Boolean,default:true}},{timestamps:true});
const BookSchema=new mongoose.Schema({title:String,author:String,isbn:String,category:String,publisher:String,publishedYear:Number,shelf:String,description:String,coverUrl:String,totalCopies:Number,availableCopies:Number},{timestamps:true});
const User=mongoose.model("User",UserSchema),Book=mongoose.model("Book",BookSchema);
(async()=>{await mongoose.connect(process.env.MONGODB_URI||"mongodb://127.0.0.1:27017/librarypro");
 const email="admin@librarypro.com";if(!await User.findOne({email}))await User.create({name:"System Administrator",email,password:await bcrypt.hash("Admin@12345",12),role:"admin"});
 if(await Book.countDocuments()===0)await Book.insertMany([
 {title:"Atomic Habits",author:"James Clear",isbn:"9780735211292",category:"Personal Development",publisher:"Avery",publishedYear:2018,shelf:"A-01",totalCopies:5,availableCopies:5},
 {title:"Clean Code",author:"Robert C. Martin",isbn:"9780132350884",category:"Technology",publisher:"Prentice Hall",publishedYear:2008,shelf:"T-02",totalCopies:3,availableCopies:3},
 {title:"The Alchemist",author:"Paulo Coelho",isbn:"9780061122415",category:"Fiction",publisher:"HarperOne",publishedYear:1988,shelf:"F-03",totalCopies:4,availableCopies:4},
 {title:"Introduction to Algorithms",author:"Thomas H. Cormen",isbn:"9780262046305",category:"Technology",publisher:"MIT Press",publishedYear:2022,shelf:"T-04",totalCopies:2,availableCopies:2}
 ]);
 console.log("Seed complete. Admin: admin@librarypro.com / Admin@12345");await mongoose.disconnect();
})().catch(e=>{console.error(e);process.exit(1)});
