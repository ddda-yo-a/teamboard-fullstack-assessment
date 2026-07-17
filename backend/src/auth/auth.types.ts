import { PublicUser } from '../users/users.types';

export type AuthResponse = {
  user: PublicUser;
  accessToken: string;
};
