import { CanActivate, ExecutionContext } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AuthController } from '../src/auth/auth.controller';
import { AuthResponse } from '../src/auth/auth.types';
import { AuthService } from '../src/auth/auth.service';
import { JwtAuthGuard } from '../src/auth/jwt-auth.guard';
import { AuthenticatedUser } from '../src/common/types/authenticated-user';
import { UsersService } from '../src/users/users.service';
import { PublicUser } from '../src/users/users.types';

type RequestWithUser = {
  user?: AuthenticatedUser;
};

const publicUser: PublicUser = {
  id: '64b7f85f9c7a8a7ddbd6b001',
  name: 'Caleb Obode',
  email: 'caleb@example.com',
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
};

const authResponse: AuthResponse = {
  user: publicUser,
  accessToken: 'access-token',
};

describe('Auth flow (controller)', () => {
  let controller: AuthController;

  beforeAll(async () => {
    const authService = {
      signup: jest.fn().mockResolvedValue(authResponse),
      login: jest.fn().mockResolvedValue(authResponse),
    };
    const usersService = {
      findPublicByIdOrThrow: jest.fn().mockResolvedValue(publicUser),
    };
    const authGuard: CanActivate = {
      canActivate(context: ExecutionContext): boolean {
        const requestContext = context.switchToHttp().getRequest<RequestWithUser>();
        requestContext.user = { id: publicUser.id, email: publicUser.email };
        return true;
      },
    };

    const moduleRef = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        { provide: AuthService, useValue: authService },
        { provide: UsersService, useValue: usersService },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue(authGuard)
      .compile();

    controller = moduleRef.get(AuthController);
  });

  it('covers signup, login and a protected current-user endpoint', async () => {
    await expect(
      controller.signup({
        name: 'Caleb Obode',
        email: 'caleb@example.com',
        password: 'StrongPass123!',
      }),
    ).resolves.toEqual(authResponse);

    await expect(
      controller.login({
        email: 'caleb@example.com',
        password: 'StrongPass123!',
      }),
    ).resolves.toEqual(authResponse);

    await expect(controller.me({ id: publicUser.id, email: publicUser.email })).resolves.toEqual(
      publicUser,
    );
  });
});
