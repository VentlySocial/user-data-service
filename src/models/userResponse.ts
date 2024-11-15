import { Social } from "./social";

export interface UserResponse {
    uuid: string;
    name: string;
    photo?: string;
    photoBlurHash?: string;
    socials?: Social[];
    bio?: string;
    followerCount: number;
    followingCount: number;
    isFollowing?: boolean;
    isAdmin: boolean;
}