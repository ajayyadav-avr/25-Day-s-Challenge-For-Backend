import mongoose from "mongoose";
import bcrypt from "bcryptjs";

// User schema
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  contact: { type: String, required: false },
  password: { type: String, required: function () { return !this.googleId; } },
  fullName: { type: String, required: true },
  firstName: { type: String, required: false },
  lastName: { type: String, required: false },
  role: { type: String, enum: ["buyer", "seller"], default: "buyer" },
  googleId: { type: String, required: false },
});

// Hash password before save
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

// Compare plain password with hash
userSchema.methods.comparePassword = async function (password) {
  return bcrypt.compare(password, this.password);
};

const userModel = mongoose.model("user", userSchema);

export default userModel;
