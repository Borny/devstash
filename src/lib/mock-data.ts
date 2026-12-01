// Mock user for the sidebar user area until auth exists.

export interface MockUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatar: string | null;
  isPro: boolean;
}

export const mockUser: MockUser = {
  id: "user-1",
  email: "john@example.com",
  firstName: "Bruce",
  lastName: "Wayne",
  avatar: null,
  isPro: false,
};
