import "next-auth";

declare module "next-auth" {
  interface ProfileImage {
    public_id?: string;
    url?: string;
  }

  interface Session {
    accessToken: string;
    refreshToken: string;
    user: {
      _id: string;
      email: string;
      role: string;
      name?: string | null;
      image?: string | null;
      phoneNumber?: string;
      isActive?: boolean;
      isEmailVerified?: boolean;
      profileImage?: ProfileImage;
      createdAt?: string;
      updatedAt?: string;
    };
  }

  interface User {
    _id?: string;
    name?: string | null;
    email?: string | null;
    image?: string | null;
    role?: string;
    phoneNumber?: string;
    isActive?: boolean;
    isEmailVerified?: boolean;
    profileImage?: ProfileImage;
    createdAt?: string;
    updatedAt?: string;
    accessToken?: string;
    refreshToken?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    _id?: string;
    name?: string | null;
    email?: string | null;
    image?: string | null;
    role?: string;
    phoneNumber?: string;
    isActive?: boolean;
    isEmailVerified?: boolean;
    profileImage?: {
      public_id?: string;
      url?: string;
    };
    createdAt?: string;
    updatedAt?: string;
    accessToken?: string;
    refreshToken?: string;
  }
}
