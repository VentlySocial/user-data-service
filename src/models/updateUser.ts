import { Social } from "./social";

export interface UpdateUser {
    firstName?: string;
    lastName?: string;
    bio?: string;
    profilePhotoId?: string;
    profilePhotoBlurhash?: string;
    socials?: Social[];
}