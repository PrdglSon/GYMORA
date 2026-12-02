import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { applyContactRules } from '../utils/validators.js';

export const accountFields = {
  email: { type: String, required: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false, minlength: 8 },
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  phoneNumber: String,
  avatarUrl: String,
  lastLoginAt: Date,
  resetTokenHash: { type: String, select: false },
  resetTokenExpires: { type: Date, select: false },
};

export const ACCOUNT_MODEL_NAMES = ['PlatformAdmin', 'StaffAdmin', 'Coach', 'Member'];
export const EMAIL_TAKEN = 'This email is already used by another GYMORA account. Each person needs their own email address.';

export async function emailInUse(email, except) {
  const value = String(email || '').trim().toLowerCase();
  if (!value) return false;
  for (const name of ACCOUNT_MODEL_NAMES) {
    const M = mongoose.models[name];
    if (!M) continue;
    const q = { email: value };
    if (except && except.model === name) q._id = { $ne: except.id };
    if (await M.exists(q)) return true;
  }
  return false;
}

export function applyAccount(schema) {
  applyContactRules(schema, { phones: ['phoneNumber'], names: ['firstName', 'lastName'] });
  schema.virtual('fullName').get(function fullName() {
    return `${this.firstName} ${this.lastName}`.trim();
  });
  schema.pre('validate', async function uniqueEmail(next) {
    try {
      if (!this.email || !(this.isNew || this.isModified('email'))) return next();
      const email = String(this.email).trim().toLowerCase();
      const self = this.constructor.modelName;
      for (const name of ACCOUNT_MODEL_NAMES) {
        const M = mongoose.models[name];
        if (!M) continue;
        const q = { email };
        if (name === self) q._id = { $ne: this._id };
        if (await M.exists(q)) {
          this.invalidate('email', EMAIL_TAKEN);
          break;
        }
      }
      return next();
    } catch (err) {
      return next(err);
    }
  });
  schema.pre('save', async function hash(next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 12);
    next();
  });
  schema.methods.checkPassword = function checkPassword(plain) {
    return bcrypt.compare(plain, this.password);
  };
  schema.set('toJSON', { virtuals: true, transform: (doc, ret) => { delete ret.password; delete ret.resetTokenHash; delete ret.resetTokenExpires; return ret; } });
  schema.set('toObject', { virtuals: true });
}
