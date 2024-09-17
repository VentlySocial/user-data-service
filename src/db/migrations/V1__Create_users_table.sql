CREATE DATABASE IF NOT EXISTS `user-data-service`;
USE `user-data-service`; 

CREATE TABLE IF NOT EXISTS "blocks" (
	"userId"	INTEGER NOT NULL,
	"blockedUserId"	INTEGER NOT NULL,
	"createdAt"	DATETIME NOT NULL,
	"updatedAt"	DATETIME NOT NULL,
	PRIMARY KEY("userId","blockedUserId")
);
CREATE TABLE IF NOT EXISTS "followings" (
	"userId"	INTEGER NOT NULL,
	"followingId"	INTEGER NOT NULL,
	"createdAt"	DATETIME NOT NULL,
	"updatedAt"	DATETIME NOT NULL,
	PRIMARY KEY("userId","followingId")
);
CREATE TABLE IF NOT EXISTS "sms_verifications" (
	"id"	INTEGER,
	"userId"	INTEGER NOT NULL,
	"secretCode"	VARCHAR(6) NOT NULL,
	"expirationDate"	DATETIME NOT NULL,
	"isFulfilled"	TINYINT(1) NOT NULL DEFAULT 0,
	"createdAt"	DATETIME NOT NULL,
	"updatedAt"	DATETIME NOT NULL,
	PRIMARY KEY("id" AUTOINCREMENT)
);
CREATE TABLE IF NOT EXISTS "users" (
	"id"	INTEGER,
	"uuid"	VARCHAR(255) NOT NULL,
	"phoneNumber"	VARCHAR(255) NOT NULL UNIQUE,
	"isConfirmed"	TINYINT(1) NOT NULL DEFAULT 0,
	"firstName"	VARCHAR(255),
	"lastName"	VARCHAR(255),
	"bio"	VARCHAR(255),
	"profilePhotoId"	VARCHAR(255),
	"profilePhotoBlurhash"	VARCHAR(255),
	"isActive"	TINYINT(1) NOT NULL DEFAULT 1,
	"createdAt"	DATETIME NOT NULL,
	"updatedAt"	DATETIME NOT NULL,
	PRIMARY KEY("id" AUTOINCREMENT)
);
CREATE INDEX IF NOT EXISTS "followings_following_id" ON "followings" (
	"followingId"
);
CREATE INDEX IF NOT EXISTS "followings_following_id_user_id" ON "followings" (
	"followingId",
	"userId"
);
CREATE UNIQUE INDEX IF NOT EXISTS "users_uuid" ON "users" (
	"uuid"
);
