import { OrganizationSocial } from './organizationSocial'
import { Point } from './point'

export interface NewOrganization {
    name: string,
    uuid: string,
    bio: string,
    profilePhotoId: string,
    profilePhotoBlurhash: string,
    cityId: string,
    address: string,
    location: Point,
    socials: OrganizationSocial[]
}