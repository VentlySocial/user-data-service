START TRANSACTION;

DROP TABLE IF EXISTS `blocks`;
CREATE TABLE `blocks` (
    `userId` INT NOT NULL,
    `blockedUserId` INT NOT NULL,
    `createdAt` DATETIME NOT NULL,
    `updatedAt` DATETIME NOT NULL,
    PRIMARY KEY (`userId`, `blockedUserId`)
) ENGINE=InnoDB;

DROP TABLE IF EXISTS `followings`;
CREATE TABLE `followings` (
    `userId` INT NOT NULL,
    `followingId` INT NOT NULL,
    `createdAt` DATETIME NOT NULL,
    `updatedAt` DATETIME NOT NULL,
    PRIMARY KEY (`userId`, `followingId`)
) ENGINE=InnoDB;

DROP TABLE IF EXISTS `organization_followers`;
CREATE TABLE `organization_followers` (
    `organizationId` INT NOT NULL,
    `userId` INT NOT NULL,
    `createdAt` DATETIME NOT NULL,
    `updatedAt` DATETIME NOT NULL,
    UNIQUE KEY (`organizationId`, `userId`),
    PRIMARY KEY (`organizationId`, `userId`),
    FOREIGN KEY (`organizationId`) REFERENCES `organizations` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

DROP TABLE IF EXISTS `organization_owner_invitations`;
CREATE TABLE `organization_owner_invitations` (
    `id` INT AUTO_INCREMENT,
    `organizationId` INT NOT NULL,
    `invitedUserId` INT NOT NULL,
    `invitedByUserId` INT NOT NULL,
    `status` VARCHAR(255) NOT NULL DEFAULT 'pending',
    `expiresAt` DATETIME NOT NULL,
    `createdAt` DATETIME NOT NULL,
    `updatedAt` DATETIME NOT NULL,
    PRIMARY KEY (`id`),
    FOREIGN KEY (`invitedByUserId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (`invitedUserId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (`organizationId`) REFERENCES `organizations` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

DROP TABLE IF EXISTS `organization_owners`;
CREATE TABLE `organization_owners` (
    `organizationId` INT NOT NULL,
    `userId` INT NOT NULL,
    `createdAt` DATETIME NOT NULL,
    `updatedAt` DATETIME NOT NULL,
    PRIMARY KEY (`organizationId`, `userId`)
) ENGINE=InnoDB;

DROP TABLE IF EXISTS `organization_socials`;
CREATE TABLE `organization_socials` (
    `organizationId` INT NOT NULL,
    `socialTypeId` INT NOT NULL,
    `username` VARCHAR(255) NOT NULL,
    `createdAt` DATETIME NOT NULL,
    `updatedAt` DATETIME NOT NULL,
    PRIMARY KEY (`organizationId`, `socialTypeId`),
    FOREIGN KEY (`organizationId`) REFERENCES `organizations` (`id`)
) ENGINE=InnoDB;

DROP TABLE IF EXISTS `organizations`;
CREATE TABLE `organizations` (
    `id` INT AUTO_INCREMENT,
    `name` VARCHAR(128) NOT NULL,
    `uuid` CHAR(36) NOT NULL,
    `bio` VARCHAR(255),
    `profilePhotoId` VARCHAR(255),
    `profilePhotoBlurhash` VARCHAR(255),
    `cityId` VARCHAR(255) NOT NULL,
    `address` VARCHAR(255),
    `latitude` FLOAT,
    `longitude` FLOAT,
    `createdAt` DATETIME NOT NULL,
    `updatedAt` DATETIME NOT NULL,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB;

DROP TABLE IF EXISTS `sms_verifications`;
CREATE TABLE `sms_verifications` (
    `id` INT AUTO_INCREMENT,
    `userId` INT NOT NULL,
    `secretCode` VARCHAR(6) NOT NULL,
    `expirationDate` DATETIME NOT NULL,
    `isFulfilled` TINYINT(1) NOT NULL DEFAULT 0,
    `createdAt` DATETIME NOT NULL,
    `updatedAt` DATETIME NOT NULL,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB;

DROP TABLE IF EXISTS `user_socials`;
CREATE TABLE `user_socials` (
    `userId` INT NOT NULL,
    `socialTypeId` INT NOT NULL,
    `username` VARCHAR(255) NOT NULL,
    `createdAt` DATETIME NOT NULL,
    `updatedAt` DATETIME NOT NULL,
    PRIMARY KEY (`userId`, `socialTypeId`),
    FOREIGN KEY (`userId`) REFERENCES `users` (`id`)
) ENGINE=InnoDB;

DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
    `id` INT AUTO_INCREMENT,
    `uuid` VARCHAR(255) NOT NULL,
    `phoneNumber` VARCHAR(255) NOT NULL UNIQUE,
    `isConfirmed` TINYINT(1) NOT NULL DEFAULT 0,
    `firstName` VARCHAR(255),
    `lastName` VARCHAR(255),
    `bio` VARCHAR(255),
    `profilePhotoId` VARCHAR(255),
    `profilePhotoBlurhash` VARCHAR(255),
    `isActive` TINYINT(1) NOT NULL DEFAULT 1,
    `createdAt` DATETIME NOT NULL,
    `updatedAt` DATETIME NOT NULL,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB;

DROP INDEX IF EXISTS `followings_following_id_user_id` ON `followings`;
CREATE INDEX `followings_following_id_user_id` ON `followings` (
    `followingId`,
    `userId`
);

DROP INDEX IF EXISTS `user_socials_social_type_id_username` ON `user_socials`;
CREATE UNIQUE INDEX `user_socials_social_type_id_username` ON `user_socials` (
    `socialTypeId`,
    `username`
);

DROP INDEX IF EXISTS `users_uuid` ON `users`;
CREATE UNIQUE INDEX `users_uuid` ON `users` (
    `uuid`
);

COMMIT;
