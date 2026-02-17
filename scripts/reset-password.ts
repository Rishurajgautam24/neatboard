import { prisma } from "../src/lib/db.js";

const email = process.argv[2];

if (!email) {
  console.error("Usage: npx tsx scripts/reset-password.ts <email>");
  process.exit(1);
}

async function resetCredentialAccount() {
  try {
    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      console.error(`User not found: ${email}`);
      process.exit(1);
    }

    console.log(`Found user: ${user.id} (${user.email})`);

    // Delete credential account if exists
    const deleted = await prisma.account.deleteMany({
      where: {
        userId: user.id,
        providerId: "credential",
      },
    });

    if (deleted.count > 0) {
      console.log(`✓ Deleted ${deleted.count} credential account(s)`);
    } else {
      console.log("No credential account found (user is OAuth-only)");
    }

    console.log("\nNow you can:");
    console.log("1. Login with Google OAuth");
    console.log("2. Go to /create-password");
    console.log("3. Set a new password (will use proper scrypt hashing)");
  } catch (error) {
    console.error("Error:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

resetCredentialAccount();
