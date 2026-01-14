import mongoose from "mongoose";

const UserSchema = mongoose.Schema(
  {
    email: { type: String, required: [true, "Please enter email"] },
    password: { type: String, required: [true, "Please enter password"] },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", UserSchema);
export default User;
