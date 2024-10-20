import { LRUCache } from "lru-cache";
import User from "../models/user";
import UserSocial from "../models/userSocial";
import { getSocialType } from "../models/social";
import { UpdateUser } from "../models/updateUser";

class UsersService {

    private userCache = new LRUCache<number, User>({
        max: 100000
    });

    private uuidCache = new LRUCache<string, number>({
        max: 1000000
    });

    public async getUserFromCache(userId: number) {
        if (this.userCache.has(userId)) {
            return this.userCache.get(userId);
        } else {
            const user = await User.findByPk(userId);
            if (user) {
                this.userCache.set(userId, user);
                return user;
            }
        }
    }
    
    public removeUserFromCache(userId: number): void {
        this.userCache.delete(userId);
    }

    public async getIdFromUuid(uuid: string) {
        if (this.uuidCache.has(uuid)) {
            return this.uuidCache.get(uuid);
        } else {
            const id = await User.findOne({
                attributes: ['id'],
                where: { uuid: uuid },
            }).then(user => user?.id);
            if (id) {
                this.uuidCache.set(uuid, id);
                return id;
            }
        }
    }

    public async updateUser(userId: number, updateData: Partial<UpdateUser>) {
        const user = await User.findByPk(userId);
        if (!user) {
            throw new Error('User not found');
        }

        if (updateData.firstName) {
            user.firstName = updateData.firstName;
        }
        if (updateData.lastName) {
            user.lastName = updateData.lastName;
        }
        if (updateData.bio) {
            user.bio = updateData.bio;
        }
        if (updateData.profilePhotoId) {
            user.profilePhotoId = updateData.profilePhotoId;
        }
        if (updateData.profilePhotoBlurhash) {
            user.profilePhotoBlurhash = updateData.profilePhotoBlurhash;
        }

        await user.save();

        if (updateData.socials) {
            await UserSocial.destroy({
                where: {
                    userId: userId,
                },
            });
            await UserSocial.bulkCreate(updateData.socials.map(social => ({
                userId: userId,
                socialTypeId: getSocialType(social.type),
                username: social.username,
            })));
        }

        this.removeUserFromCache(user.id);
        return user;
    }

    public async deactivateUser(userId: number) {
        const user = await User.findByPk(userId);
        if (!user) {
            throw new Error('User not found');
        }
        await user.update({ isActive: false });
        this.removeUserFromCache(user.id);
        return user;
    }

    public async getUser(uuid: string) {
        const userId = await this.getIdFromUuid(uuid);
        if (!userId) {
            throw new Error('User not found');
        }
        const user = await this.getUserFromCache(userId);
        if (!user) {
            throw new Error('User not found');
        }
        return user;
    }

    public async getAllUsers() {
        const users = await User.findAll();
        return users;
    }

    public async getUsers(uuids: string[]) {
        const userIds = await Promise.all(uuids.map(uuid => this.getIdFromUuid(uuid)));
        const users = await User.findAll({
            where: {
                id: userIds,
            },
        });
        return users;
    }

    public async getUserSocials(userId: number) {
        const userSocials = await UserSocial.findAll({
            where: {
                userId: userId,
            },
        });
        return userSocials;
    }

    public async getUserByPhoneNumber(phoneNumber: string) {
        const user = await User.findOne({
            where: {
                phoneNumber: phoneNumber,
            },
        });
        return user;
    }

    public async createUserForPhoneNumber(phoneNumber: string, firstName: string, lastName: string) {
        const user = await User.create({
            phoneNumber: phoneNumber,
            firstName: firstName,
            lastName: lastName,
            isConfirmed: false
        });
        return user;
    }
}

export default new UsersService();