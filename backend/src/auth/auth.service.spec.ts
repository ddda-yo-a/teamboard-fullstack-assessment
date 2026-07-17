import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { SignupDto } from './dto/signup.dto';
import { UserDocument } from '../users/schemas/user.schema';
import { UsersService } from '../users/users.service';
import { PublicUser } from '../users/users.types';

type UsersServiceMock = jest.Mocked<
  Pick<UsersService, 'findByEmail' | 'create' | 'findByEmailWithPassword' | 'toPublicUser'>
>;

type JwtServiceMock = jest.Mocked<Pick<JwtService, 'signAsync'>>;

const publicUser: PublicUser = {
  id: '64b7f85f9c7a8a7ddbd6b001',
  name: 'Caleb Obode',
  email: 'caleb@example.com',
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
};

describe('AuthService', () => {
  let service: AuthService;
  let usersService: UsersServiceMock;
  let jwtService: JwtServiceMock;

  beforeEach(() => {
    usersService = {
      findByEmail: jest.fn(),
      create: jest.fn(),
      findByEmailWithPassword: jest.fn(),
      toPublicUser: jest.fn(),
    };
    jwtService = {
      signAsync: jest.fn().mockResolvedValue('signed-token'),
    };

    service = new AuthService(
      usersService as unknown as UsersService,
      jwtService as unknown as JwtService,
    );
  });

  it('rejects duplicate email registration', async () => {
    const dto: SignupDto = {
      name: 'Caleb Obode',
      email: 'caleb@example.com',
      password: 'StrongPass123!',
    };
    usersService.findByEmail.mockResolvedValue(publicUser);

    await expect(service.signup(dto)).rejects.toBeInstanceOf(ConflictException);
    expect(usersService.create).not.toHaveBeenCalled();
  });

  it('rejects an invalid password with a generic unauthorized error', async () => {
    const dto: LoginDto = {
      email: 'caleb@example.com',
      password: 'WrongPass123!',
    };
    const userDocument = {
      passwordHash: await bcrypt.hash('StrongPass123!', 4),
    } as unknown as UserDocument;
    usersService.findByEmailWithPassword.mockResolvedValue(userDocument);

    await expect(service.login(dto)).rejects.toBeInstanceOf(UnauthorizedException);
    expect(jwtService.signAsync).not.toHaveBeenCalled();
  });
});
