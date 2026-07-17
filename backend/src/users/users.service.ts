import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import bcrypt from 'bcrypt';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { PublicUser } from './users.types';

const SALT_ROUNDS = 12;

type MongoDuplicateKeyError = {
  code?: number;
};

function isDuplicateKeyError(error: unknown): error is MongoDuplicateKeyError {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 11000;
}

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private readonly userModel: Model<UserDocument>) {}

  async create(input: { name: string; email: string; password: string }): Promise<PublicUser> {
    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);

    try {
      const user = await this.userModel.create({
        name: input.name.trim(),
        email: input.email.trim().toLowerCase(),
        passwordHash,
      });

      return this.toPublicUser(user);
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new ConflictException('An account with this email already exists');
      }

      throw error;
    }
  }

  async findByEmail(email: string): Promise<PublicUser | null> {
    const user = await this.userModel.findOne({ email: email.trim().toLowerCase() }).exec();
    return user ? this.toPublicUser(user) : null;
  }

  async findByEmailWithPassword(email: string): Promise<UserDocument | null> {
    return this.userModel
      .findOne({ email: email.trim().toLowerCase() })
      .select('+passwordHash')
      .exec();
  }

  async findPublicByIdOrThrow(userId: string): Promise<PublicUser> {
    const user = await this.userModel.findById(userId).exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.toPublicUser(user);
  }

  toPublicUser(user: UserDocument): PublicUser {
    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    };
  }
}
