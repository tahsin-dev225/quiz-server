/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextFunction, Request, Response } from "express";
import status from "http-status";
import AppError from "../errorHelpers/appError";
import { jwtHelpers } from "../utils/jwt";
import { envVar } from "../config/env";
import { prisma } from "../lib/prisma";
import { Role } from "../../generated/prisma/enums";
import { cookieHelpers } from "../utils/cookie";

export const checkAuth =
  (...authRoles: Role[]) =>
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const accessToken =
          cookieHelpers.getCookie(req, "accessToken") ||
          req.headers.authorization;

        if (!accessToken) {
          throw new AppError(
            status.UNAUTHORIZED,
            "Unauthorized access! No access token provided.",
          );
        }

        const verifiedToken = jwtHelpers.verifyToken(
          accessToken.startsWith("Bearer ")
            ? accessToken.split(" ")[1]
            : accessToken,
          envVar.JWT_ACCESS_TOKEN_SECRET,
        );

        if (!verifiedToken.success) {
          throw new AppError(
            status.UNAUTHORIZED,
            "Unauthorized access! Invalid access token.",
          );
        }

        const user = verifiedToken.data;

        const databaseUser = await prisma.user.findUnique({
          where: { id: user!.userId },
        });
        console.log('databaseUser', databaseUser)

        if (authRoles.length > 0 && !authRoles.includes(databaseUser?.role as Role)) {
          throw new AppError(
            status.FORBIDDEN,
            "Forbidden access! You do not have permission to access this resource.",
          );
        }



        req.user = {
          userId: user!.userId,
          role: databaseUser?.role as Role,
          email: user!.email,
          name: user!.name,
        };

        next();
      } catch (error: any) {
        next(error);
      }
    };
