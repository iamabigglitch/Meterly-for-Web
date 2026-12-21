import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { hash } from 'bcryptjs';
import { Model } from 'mongoose';
import { CreateUserDto } from './dto/create-user.dto.js';
import { User, UserDocument } from './entities/user.entity.js';

const SALT_ROUNDS = 10;

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  async register(dto: CreateUserDto) {
    const emailTaken = await this.userModel.exists({ email: dto.email });
    if (emailTaken) {
      throw new ConflictException('An account with this email already exists');
    }

    const passwordHash = await hash(dto.password, SALT_ROUNDS);

    try {
      const user = await this.userModel.create({
        name: dto.name,
        email: dto.email,
        password: passwordHash,
        profilePicture: dto.profilePicture,
      });
      return this.toResponse(user);
    } catch (error) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictException('An account with this email already exists');
      }
      throw error;
    }
  }

  findByEmail(email: string) {
    return this.userModel.findOne({ email });
  }

  private toResponse(user: UserDocument) {
    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      profilePicture: user.profilePicture ?? null,
      role: user.role,
      isActive: user.isActive,
    };
  }
}