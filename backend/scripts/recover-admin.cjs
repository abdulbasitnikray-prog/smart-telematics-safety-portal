const bcrypt = require("bcryptjs");
const { PrismaClient, Role } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  if (process.env.ADMIN_RECOVERY_CONFIRM !== "YES") {
    throw new Error("Set ADMIN_RECOVERY_CONFIRM=YES to confirm this database change.");
  }

  const name = process.env.BOOTSTRAP_ADMIN_NAME?.trim();
  const email = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.BOOTSTRAP_ADMIN_PASSWORD;
  const employeeId = process.env.BOOTSTRAP_ADMIN_EMPLOYEE_ID?.trim();

  if (!name || !email || !password || !employeeId) {
    throw new Error("All BOOTSTRAP_ADMIN_* environment variables are required.");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("BOOTSTRAP_ADMIN_EMAIL must be a valid email address.");
  }
  if (
    password.length < 12 ||
    !/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)
  ) {
    throw new Error(
      "BOOTSTRAP_ADMIN_PASSWORD must be at least 12 characters with uppercase, lowercase, and numeric characters.",
    );
  }
  if (employeeId.length < 3) {
    throw new Error("BOOTSTRAP_ADMIN_EMPLOYEE_ID must be at least 3 characters.");
  }

  const existingUser = await prisma.user.findUnique({ where: { email } });
  const hashedPassword = await bcrypt.hash(password, 12);

  if (existingUser) {
    if (existingUser.role !== Role.ADMIN) {
      throw new Error("The specified email belongs to a non-admin account.");
    }

    await prisma.user.update({
      where: { id: existingUser.id },
      data: { password: hashedPassword },
    });
    console.log(`Admin password reset for ${email}.`);
    return;
  }

  const existingEmployee = await prisma.user.findUnique({
    where: { employeeId },
  });
  if (existingEmployee) {
    throw new Error("The specified employee ID is already in use.");
  }

  await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
      role: Role.ADMIN,
      employeeId,
    },
  });
  console.log(`Admin account created for ${email}.`);
}

main()
  .catch((error) => {
    console.error("Admin recovery failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
