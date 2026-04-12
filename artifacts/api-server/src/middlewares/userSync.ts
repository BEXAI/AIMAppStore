import { type Request, type Response, type NextFunction } from "express";
import { getAuth, clerkClient } from "@clerk/express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

declare global {
  namespace Express {
    interface Request {
      dbUserId?: string;
    }
  }
}

export async function userSyncMiddleware(req: Request, _res: Response, next: NextFunction) {
  try {
    const auth = getAuth(req);
    const clerkId = auth?.userId;

    if (!clerkId) {
      return next();
    }

    const [existing] = await db
      .select({ id: usersTable.id })
      .from(usersTable)
      .where(eq(usersTable.clerkId, clerkId))
      .limit(1);

    if (existing) {
      req.dbUserId = existing.id;
      return next();
    }

    let email: string | undefined;
    let firstName: string | undefined;
    let lastName: string | undefined;
    let avatarUrl: string | undefined;
    let authProvider: "email" | "google" | "github" | "apple" = "email";

    try {
      const clerkUser = await clerkClient.users.getUser(clerkId);
      email = clerkUser.emailAddresses?.[0]?.emailAddress;
      firstName = clerkUser.firstName ?? undefined;
      lastName = clerkUser.lastName ?? undefined;
      avatarUrl = clerkUser.imageUrl ?? undefined;

      const externalAccounts = clerkUser.externalAccounts ?? [];
      if (externalAccounts.some((a) => a.provider === "google")) {
        authProvider = "google";
      } else if (externalAccounts.some((a) => a.provider === "github")) {
        authProvider = "github";
      } else if (externalAccounts.some((a) => a.provider === "apple")) {
        authProvider = "apple";
      }
    } catch (err) {
      req.log?.warn?.({ err, clerkId }, "Failed to fetch Clerk user details, creating minimal record");
    }

    const [newUser] = await db
      .insert(usersTable)
      .values({
        clerkId,
        email,
        firstName,
        lastName,
        avatarUrl,
        authProvider,
      })
      .onConflictDoNothing({ target: usersTable.clerkId })
      .returning({ id: usersTable.id });

    if (newUser) {
      req.dbUserId = newUser.id;
    } else {
      const [existingAfterConflict] = await db
        .select({ id: usersTable.id })
        .from(usersTable)
        .where(eq(usersTable.clerkId, clerkId))
        .limit(1);
      req.dbUserId = existingAfterConflict?.id;
    }
  } catch (err) {
    req.log?.error?.({ err }, "User sync middleware error");
  }

  next();
}
