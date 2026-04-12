import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { usersTable, sellersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { getAuth } from "@clerk/express";
import { z } from "zod";

const urlSchema = z
  .string()
  .url()
  .refine((u: string) => /^https?:\/\//.test(u), { message: "URL must use http or https" })
  .nullable()
  .optional();

const UpdateAccountBodySchema = z.object({
  displayName: z.string().min(1).max(100).optional(),
  bio: z.string().max(500).nullable().optional(),
  githubUrl: urlSchema,
  websiteUrl: urlSchema,
});

const router: IRouter = Router();

router.get("/account/me", async (req, res) => {
  const auth = getAuth(req);
  const clerkId = auth?.userId;
  if (!clerkId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const [user] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.clerkId, clerkId))
      .limit(1);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const [seller] = await db
      .select()
      .from(sellersTable)
      .where(eq(sellersTable.clerkUserId, clerkId))
      .limit(1);

    return void res.json({
      id: user.id,
      clerkId: user.clerkId,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      avatarUrl: user.avatarUrl,
      authProvider: user.authProvider,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
      profile: seller
        ? {
            displayName: seller.displayName,
            bio: seller.bio,
            avatarUrl: seller.avatarUrl,
            githubUrl: seller.githubUrl,
            websiteUrl: seller.websiteUrl,
          }
        : null,
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching account");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/account/me", async (req, res) => {
  const auth = getAuth(req);
  const clerkId = auth?.userId;
  if (!clerkId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const body = UpdateAccountBodySchema.safeParse(req.body);
  if (!body.success) {
    return res.status(400).json({ error: "Validation failed", details: body.error.issues });
  }

  try {
    const { displayName, bio, githubUrl, websiteUrl } = body.data;

    const [user] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.clerkId, clerkId))
      .limit(1);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const [seller] = await db
      .insert(sellersTable)
      .values({
        clerkUserId: clerkId,
        userId: user.id,
        displayName: displayName ?? user.firstName ?? "Unknown",
        bio: bio ?? null,
        githubUrl: githubUrl ?? null,
        websiteUrl: websiteUrl ?? null,
        avatarUrl: user.avatarUrl,
      })
      .onConflictDoUpdate({
        target: sellersTable.clerkUserId,
        set: {
          ...(displayName !== undefined ? { displayName } : {}),
          ...(bio !== undefined ? { bio } : {}),
          ...(githubUrl !== undefined ? { githubUrl } : {}),
          ...(websiteUrl !== undefined ? { websiteUrl } : {}),
          userId: user.id,
        },
      })
      .returning();

    return void res.json({
      id: user.id,
      clerkId: user.clerkId,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      avatarUrl: user.avatarUrl,
      authProvider: user.authProvider,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
      profile: {
        displayName: seller.displayName,
        bio: seller.bio,
        avatarUrl: seller.avatarUrl,
        githubUrl: seller.githubUrl,
        websiteUrl: seller.websiteUrl,
      },
    });
  } catch (err) {
    req.log.error({ err }, "Error updating account");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
