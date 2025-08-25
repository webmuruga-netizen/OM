import connectDB from '../lib/mongodb';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

export interface UserInput {
  email: string;
  password: string;
  name: string;
}

export interface User {
  _id: string;
  email: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  name: { type: String, required: true }
}, { timestamps: true });

const UserModel = mongoose.models.User || mongoose.model('User', UserSchema);

export const registerUser = async (userInput: UserInput): Promise<User> => {
  await connectDB();

  const { email, password, name } = userInput;

  const existingUser = await UserModel.findOne({ email });
  if (existingUser) {
    throw new Error('User already exists');
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const newUser = new UserModel({
    email,
    password: hashedPassword,
    name
  });

  await newUser.save();
  
  // Return user without password
  const userObj = newUser.toObject();
  delete userObj.password;
  return userObj as User;
};

export const loginUser = async (email: string, password: string): Promise<User> => {
  await connectDB();

  const user = await UserModel.findOne({ email });
  if (!user) {
    throw new Error('Invalid credentials');
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new Error('Invalid credentials');
  }

  // Return user without password
  const userObj = user.toObject();
  delete userObj.password;
  return userObj as User;
};
