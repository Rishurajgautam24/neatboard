"use server";

import { auth } from "@/modules/auth/auth.config";
import { prisma } from "@/lib/db";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export async function getCurrentUser() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  return session?.user || null;
}

export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}

export async function hasPasswordAccount(userId: string): Promise<boolean> {
  const account = await prisma.account.findFirst({
    where: {
      userId,
      providerId: "credential",
    },
  });
  return !!account;
}

export async function createCredentialAccount(
  userId: string,
  email: string,
  password: string,
  name?: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    // Check if credential account already exists
    const existingAccount = await prisma.account.findFirst({
      where: {
        userId,
        providerId: "credential",
      },
    });

    if (existingAccount) {
      return { success: false, error: "Password account already exists" };
    }

    // Use Better Auth's setPassword API to properly set the password
    // This creates the credential account with the correct hash format
    await auth.api.setPassword({
      body: {
        newPassword: password,
      },
      headers: await headers(),
    });

    // Update user name if provided
    if (name) {
      await prisma.user.update({
        where: { id: userId },
        data: { name },
      });
    }

    return { success: true };
  } catch (error) {
    console.error("Error creating credential account:", error);
    const errorMessage =
      error instanceof Error
        ? error.message
        : "Failed to create password account";
    return { success: false, error: errorMessage };
  }
}
