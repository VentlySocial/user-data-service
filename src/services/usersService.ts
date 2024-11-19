import { LRUCache } from "lru-cache";
import User from "../models/user";
import UserSocial from "../models/userSocial";
import { getSocialType } from "../models/social";
import { UpdateUser } from "../models/updateUser";
import { col, fn, Op, where } from "sequelize";

interface SearchUsersParams {
    name?: string;
    phoneNumber?: string;
    limit: number;
    offset: number;
}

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

        const userSocials = await UserSocial.findAll({
            where: {
                userId: userId,
            },
        });

        const newSocials = [];

        if (updateData.socials) {
            for (const newUserSocial of updateData.socials) {
                const newSocialTypeId = getSocialType(newUserSocial.type);
                if (!newSocialTypeId ||newSocialTypeId === null) {
                    continue;
                }
                if (!newUserSocial.username || newUserSocial.username.length === 0) {
                    continue;
                }
                newSocials.push({
                    userId: userId,
                    socialTypeId: newSocialTypeId,
                    username: newUserSocial.username,
                });
            }
        }

        if (userSocials.length > 0 && (newSocials.length === 0)) {
            await UserSocial.destroy({
                where: {
                    userId: userId,
                },
            });
        } else if (newSocials.length > 0) {

            for (const newSocial of newSocials) {
                const existingSocial = userSocials.find(s => s.socialTypeId === newSocial.socialTypeId);
                if (existingSocial) {
                    if (existingSocial.username !== newSocial.username) {
                        existingSocial.username = newSocial.username;
                        await existingSocial.save();
                    }
                } else {
                    await UserSocial.create({
                        userId: userId,
                        socialTypeId: newSocial.socialTypeId,
                        username: newSocial.username,
                    });
                }
            }

            for (const existingSocial of userSocials) {
                if (!newSocials.find(s => s.socialTypeId === existingSocial.socialTypeId)) {
                    await UserSocial.destroy({
                        where: {
                            userId: userId,
                            socialTypeId: existingSocial.socialTypeId,
                        },
                    });
                }
            }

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

    public async getAllUsers(keyword?: string, limit?: number, offset?: number) {
        const users = await User.findAll({
            where: {
                [Op.or]: [
                    { firstName: { [Op.like]: `%${keyword}%` } },
                    { lastName: { [Op.like]: `%${keyword}%` } },
                    { phoneNumber: { [Op.like]: `%${keyword}%` } }
                ]
            },
            limit,
            offset
        });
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

    public async searchUsers(params: SearchUsersParams) {
        const {name, phoneNumber, limit, offset} = params;
        const whereClause: any = {};

        if (name) {
            whereClause[Op.or] = [
                where(fn('LOWER', col('firstName')), {
                    [Op.like]: `%${name.toLowerCase()}%`
                }),
                where(fn('LOWER', col('lastName')), {
                    [Op.like]: `%${name.toLowerCase()}%`
                })
            ];
        }

        if (phoneNumber) {
            // Case insensitive phone number search
            whereClause.phoneNumber = where(
                fn('LOWER', col('phoneNumber')),
                { [Op.like]: `%${phoneNumber.toLowerCase()}%` }
            );
        }

        const users = await User.findAll({
            where: whereClause,
            limit,
            offset,
            attributes: [
                'uuid', 
                'firstName', 
                'lastName', 
                'phoneNumber', 
                'profilePhotoId', 
                'profilePhotoBlurhash',
                'bio', 
                'isActive'
            ],
            order: [['createdAt', 'DESC']] // Add ordering to ensure consistent results
        });

        return users;
    }
}

export default new UsersService();