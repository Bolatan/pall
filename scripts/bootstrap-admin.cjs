// Run once in a secure local environment. This script never promotes an existing account.
const mongoose=require('mongoose');
const {randomBytes,scryptSync}=require('node:crypto');
async function run(){
 const {MONGODB_URI,PALL_ADMIN_EMAIL,PALL_ADMIN_PASSWORD,PALL_ADMIN_NAME}=process.env;
 if(!MONGODB_URI||!PALL_ADMIN_EMAIL||!PALL_ADMIN_NAME||!PALL_ADMIN_PASSWORD||PALL_ADMIN_PASSWORD.length<12||PALL_ADMIN_PASSWORD.length>128||!/^\S+@\S+\.\S+$/.test(PALL_ADMIN_EMAIL))throw new Error('Set MONGODB_URI, PALL_ADMIN_EMAIL, PALL_ADMIN_NAME and a 12–128 character PALL_ADMIN_PASSWORD.');
 await mongoose.connect(MONGODB_URI);
 const users=mongoose.connection.db.collection('users'),email=PALL_ADMIN_EMAIL.trim().toLowerCase();
 await users.createIndex({email:1},{unique:true,sparse:true});await users.createIndex({phone:1},{unique:true,sparse:true});
 if(await users.findOne({email}))throw new Error('Account already exists; no changes made.');
 if(await users.findOne({role:'SUPER_ADMIN'}))throw new Error('A super administrator already exists; no changes made.');
 const salt=randomBytes(24).toString('hex'),now=new Date();
 await users.insertOne({email,name:PALL_ADMIN_NAME.trim(),role:'SUPER_ADMIN',passwordSalt:salt,passwordHash:scryptSync(PALL_ADMIN_PASSWORD,salt,64).toString('hex'),isActive:true,membershipStatus:'APPROVED',createdAt:now,updatedAt:now});
 console.log('Administrator created. Sign in using the configured email and complete OTP verification.');
}
run().catch(e=>{console.error(e.message);process.exitCode=1;}).finally(()=>mongoose.disconnect());
