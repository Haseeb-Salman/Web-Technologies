require("dotenv").config();
const express=require("express"), mongoose=require("mongoose"), bcrypt=require("bcryptjs");
const jwt=require("jsonwebtoken"), cookieParser=require("cookie-parser"), helmet=require("helmet");
const rateLimit=require("express-rate-limit"), path=require("path");
const app=express();
app.use(helmet({contentSecurityPolicy:false}));
app.use(express.json({limit:"1mb"})); app.use(cookieParser());
app.use(express.static(path.join(__dirname,"public")));
const PORT=process.env.PORT||5000, SECRET=process.env.JWT_SECRET;
if(!SECRET||SECRET.length<32) throw new Error("Set JWT_SECRET in .env to at least 32 characters.");
mongoose.connect(process.env.MONGODB_URI||"mongodb://127.0.0.1:27017/librarypro")
 .then(()=>console.log("MongoDB connected")).catch(e=>{console.error("MongoDB connection failed:",e.message);process.exit(1)});

const UserSchema=new mongoose.Schema({
 name:{type:String,required:true,trim:true},email:{type:String,required:true,unique:true,lowercase:true,trim:true},
 password:{type:String,required:true},role:{type:String,enum:["admin","librarian","member"],default:"member"},
 phone:String, membershipNo:String, active:{type:Boolean,default:true}
},{timestamps:true});
const BookSchema=new mongoose.Schema({
 title:{type:String,required:true,trim:true},author:{type:String,required:true,trim:true},
 isbn:{type:String,trim:true},category:{type:String,default:"General"},publisher:String,
 publishedYear:Number, shelf:String, description:String, coverUrl:String,
 totalCopies:{type:Number,default:1,min:0}, availableCopies:{type:Number,default:1,min:0}
},{timestamps:true});
const LoanSchema=new mongoose.Schema({
 book:{type:mongoose.Schema.Types.ObjectId,ref:"Book",required:true},
 member:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true},
 issuedBy:{type:mongoose.Schema.Types.ObjectId,ref:"User"}, issueDate:{type:Date,default:Date.now},
 dueDate:{type:Date,required:true}, returnDate:Date, status:{type:String,enum:["issued","returned"],default:"issued"},
 fine:{type:Number,default:0}, finePaid:{type:Boolean,default:false}
},{timestamps:true});
const ReservationSchema=new mongoose.Schema({
 book:{type:mongoose.Schema.Types.ObjectId,ref:"Book",required:true},
 member:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true},
 status:{type:String,enum:["waiting","fulfilled","cancelled"],default:"waiting"}
},{timestamps:true});
const ActivitySchema=new mongoose.Schema({message:String,actor:String,type:String},{timestamps:true});
const User=mongoose.model("User",UserSchema),Book=mongoose.model("Book",BookSchema),
 Loan=mongoose.model("Loan",LoanSchema),Reservation=mongoose.model("Reservation",ReservationSchema),
 Activity=mongoose.model("Activity",ActivitySchema);
const asyncHandler=fn=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
const auth=asyncHandler(async(req,res,next)=>{
 const token=req.cookies.lms_token;if(!token)return res.status(401).json({message:"Please sign in."});
 try{const p=jwt.verify(token,SECRET);req.user=await User.findById(p.id).select("-password");if(!req.user||!req.user.active)return res.status(401).json({message:"Account unavailable."});next();}
 catch(e){return res.status(401).json({message:"Session expired. Please sign in again."});}
});
const allow=(...roles)=>(req,res,next)=>roles.includes(req.user.role)?next():res.status(403).json({message:"You do not have permission for this action."});
const log=async(message,actor,type="activity")=>Activity.create({message,actor,type});
const safeUser=u=>({id:u._id,name:u.name,email:u.email,role:u.role,phone:u.phone,membershipNo:u.membershipNo,active:u.active});
app.use("/api/auth/login",rateLimit({windowMs:15*60*1000,max:20,standardHeaders:true,legacyHeaders:false}));
app.post("/api/auth/login",asyncHandler(async(req,res)=>{
 const {email,password}=req.body;const u=await User.findOne({email:String(email||"").toLowerCase().trim()});
 if(!u||!u.active||!await bcrypt.compare(password||"",u.password))return res.status(401).json({message:"Invalid email or password."});
 const token=jwt.sign({id:u._id},SECRET,{expiresIn:"8h"});
 res.cookie("lms_token",token,{httpOnly:true,sameSite:"strict",secure:process.env.COOKIE_SECURE==="true",maxAge:8*60*60*1000});
 res.json({user:safeUser(u)});
}));
app.post("/api/auth/logout",(req,res)=>{res.clearCookie("lms_token",{httpOnly:true,sameSite:"strict",secure:process.env.COOKIE_SECURE==="true"});res.json({message:"Signed out."});});
app.get("/api/auth/me",auth,(req,res)=>res.json({user:safeUser(req.user)}));

app.get("/api/dashboard",auth,asyncHandler(async(req,res)=>{
 const [books,members,issued,overdue,recent,category]=await Promise.all([
 Book.countDocuments(),User.countDocuments({role:"member",active:true}),Loan.countDocuments({status:"issued"}),
 Loan.countDocuments({status:"issued",dueDate:{$lt:new Date()}}),
 Loan.find().sort({createdAt:-1}).limit(6).populate("book","title").populate("member","name"),
 Book.aggregate([{$group:{_id:"$category",count:{$sum:"$totalCopies"}}},{$sort:{count:-1}},{$limit:6}])
 ]);
 const copies=await Book.aggregate([{$group:{_id:null,total:{$sum:"$totalCopies"},available:{$sum:"$availableCopies"}}}]);
 res.json({stats:{titles:books,members,issued,overdue,totalCopies:copies[0]?.total||0,availableCopies:copies[0]?.available||0},recent,category});
}));

app.get("/api/books",auth,asyncHandler(async(req,res)=>{
 const q=(req.query.q||"").trim(),filter=q?{$or:["title","author","isbn","category"].map(k=>({[k]:{$regex:q,$options:"i"}}))}:{};
 const books=await Book.find(filter).sort({createdAt:-1}).limit(300);res.json(books);
}));
app.post("/api/books",auth,allow("admin","librarian"),asyncHandler(async(req,res)=>{
 const d=req.body;const total=Math.max(0,Number(d.totalCopies)||0);
 const b=await Book.create({...d,totalCopies:total,availableCopies:total});await log(`Added book: ${b.title}`,req.user.name,"book");res.status(201).json(b);
}));
app.put("/api/books/:id",auth,allow("admin","librarian"),asyncHandler(async(req,res)=>{
 const b=await Book.findById(req.params.id);if(!b)return res.status(404).json({message:"Book not found."});
 const issued=b.totalCopies-b.availableCopies, total=Math.max(issued,Number(req.body.totalCopies??b.totalCopies));
 Object.assign(b,req.body,{totalCopies:total,availableCopies:total-issued});await b.save();await log(`Updated book: ${b.title}`,req.user.name,"book");res.json(b);
}));
app.delete("/api/books/:id",auth,allow("admin"),asyncHandler(async(req,res)=>{
 const active=await Loan.exists({book:req.params.id,status:"issued"});if(active)return res.status(400).json({message:"Cannot delete a book with active loans."});
 await Book.findByIdAndDelete(req.params.id);res.json({message:"Book deleted."});
}));

app.get("/api/members",auth,allow("admin","librarian"),asyncHandler(async(req,res)=>{
 const q=(req.query.q||"").trim(),filter={role:"member"};if(q)filter.$or=["name","email","membershipNo","phone"].map(k=>({[k]:{$regex:q,$options:"i"}}));
 res.json((await User.find(filter).select("-password").sort({createdAt:-1}).limit(300)).map(safeUser));
}));
app.post("/api/members",auth,allow("admin","librarian"),asyncHandler(async(req,res)=>{
 const {name,email,password,phone}=req.body;if(!name||!email||!password||password.length<8)return res.status(400).json({message:"Name, email and password (8+ characters) are required."});
 const membershipNo="MEM-"+Date.now().toString().slice(-8);
 const u=await User.create({name,email,password:await bcrypt.hash(password,12),phone,role:"member",membershipNo});
 await log(`Registered member: ${name}`,req.user.name,"member");res.status(201).json(safeUser(u));
}));
app.put("/api/members/:id",auth,allow("admin","librarian"),asyncHandler(async(req,res)=>{
 const u=await User.findOne({_id:req.params.id,role:"member"});if(!u)return res.status(404).json({message:"Member not found."});
 ["name","phone","active"].forEach(k=>{if(req.body[k]!==undefined)u[k]=req.body[k]});await u.save();res.json(safeUser(u));
}));

app.get("/api/loans",auth,asyncHandler(async(req,res)=>{
 const filter={};if(req.user.role==="member")filter.member=req.user._id;
 if(req.query.status)filter.status=req.query.status;
 const loans=await Loan.find(filter).populate("book","title author isbn").populate("member","name email membershipNo").populate("issuedBy","name").sort({createdAt:-1}).limit(500);res.json(loans);
}));
app.post("/api/loans",auth,allow("admin","librarian"),asyncHandler(async(req,res)=>{
 const {bookId,memberId}=req.body;const [book,member]=await Promise.all([Book.findById(bookId),User.findOne({_id:memberId,role:"member",active:true})]);
 if(!book)return res.status(404).json({message:"Book not found."});if(!member)return res.status(404).json({message:"Active member not found."});
 if(book.availableCopies<1)return res.status(400).json({message:"No copies are currently available."});
 const existing=await Loan.exists({book:bookId,member:memberId,status:"issued"});if(existing)return res.status(400).json({message:"This member already has this book on loan."});
 book.availableCopies--;await book.save();
 const due=new Date();due.setDate(due.getDate()+Number(process.env.LOAN_DAYS||14));
 const loan=await Loan.create({book:bookId,member:memberId,issuedBy:req.user._id,dueDate:due});
 await Reservation.updateOne({book:bookId,member:memberId,status:"waiting"},{$set:{status:"fulfilled"}});
 await log(`Issued "${book.title}" to ${member.name}`,req.user.name,"loan");res.status(201).json(loan);
}));
app.post("/api/loans/:id/return",auth,allow("admin","librarian"),asyncHandler(async(req,res)=>{
 const loan=await Loan.findOne({_id:req.params.id,status:"issued"}).populate("book").populate("member");
 if(!loan)return res.status(404).json({message:"Active loan not found."});
 const days=Math.max(0,Math.ceil((Date.now()-loan.dueDate.getTime())/86400000));
 loan.status="returned";loan.returnDate=new Date();loan.fine=days*Number(process.env.FINE_PER_DAY||10);await loan.save();
 loan.book.availableCopies=Math.min(loan.book.totalCopies,loan.book.availableCopies+1);await loan.book.save();
 await log(`Returned "${loan.book.title}" by ${loan.member.name}; fine Rs. ${loan.fine}`,req.user.name,"return");res.json(loan);
}));
app.patch("/api/loans/:id/fine",auth,allow("admin","librarian"),asyncHandler(async(req,res)=>{
 const loan=await Loan.findById(req.params.id);if(!loan)return res.status(404).json({message:"Loan not found."});
 loan.finePaid=true;await loan.save();res.json(loan);
}));
app.get("/api/reservations",auth,asyncHandler(async(req,res)=>{
 const f=req.user.role==="member"?{member:req.user._id}:{};res.json(await Reservation.find(f).populate("book","title author availableCopies").populate("member","name email").sort({createdAt:-1}).limit(300));
}));
app.post("/api/reservations",auth,asyncHandler(async(req,res)=>{
 const book=await Book.findById(req.body.bookId);if(!book)return res.status(404).json({message:"Book not found."});
 if(book.availableCopies>0)return res.status(400).json({message:"This book is available. You can borrow it from the library."});
 const exists=await Reservation.exists({book:book._id,member:req.user._id,status:"waiting"});if(exists)return res.status(400).json({message:"You already have a reservation for this book."});
 const r=await Reservation.create({book:book._id,member:req.user._id});res.status(201).json(r);
}));
app.get("/api/activity",auth,allow("admin","librarian"),asyncHandler(async(req,res)=>res.json(await Activity.find().sort({createdAt:-1}).limit(100))));
app.get("/api/reports/summary",auth,allow("admin","librarian"),asyncHandler(async(req,res)=>{
 const [loans,overdue,fines,top]=await Promise.all([
 Loan.countDocuments(),Loan.countDocuments({status:"issued",dueDate:{$lt:new Date()}}),
 Loan.aggregate([{$group:{_id:null,total:{$sum:"$fine"},paid:{$sum:{$cond:["$finePaid","$fine",0]}}}}]),
 Loan.aggregate([{$group:{_id:"$book",count:{$sum:1}}},{$sort:{count:-1}},{$limit:5},{$lookup:{from:"books",localField:"_id",foreignField:"_id",as:"book"}},{$unwind:"$book"},{$project:{title:"$book.title",count:1}}])
 ]);res.json({loans,overdue,fines:fines[0]||{total:0,paid:0},top});
}));
app.get("*",(req,res)=>res.sendFile(path.join(__dirname,"public","index.html")));
app.use((err,req,res,next)=>{console.error(err);if(err.code===11000)return res.status(409).json({message:"That email or ISBN already exists."});res.status(500).json({message:err.message||"Server error."});});
app.listen(PORT,()=>console.log(`Library Pro running at http://localhost:${PORT}`));
