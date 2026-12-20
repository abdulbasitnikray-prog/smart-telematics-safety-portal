const bcrypt = require("bcryptjs");
const { PrismaClient, Role } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  const existingAdmin = await prisma.user.findFirst({
    where: { role: Role.ADMIN },
  });
  if (existingAdmin) {
    console.log("An admin account already exists; skipping bootstrap.");
    return;
  }

  const name = process.env.BOOTSTRAP_ADMIN_NAME?.trim();
  const email = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.BOOTSTRAP_ADMIN_PASSWORD;
  const employeeId = process.env.BOOTSTRAP_ADMIN_EMPLOYEE_ID?.trim();

  if (!name || !email || !password || !employeeId) {
    throw new Error(
      "All BOOTSTRAP_ADMIN_* environment variables are required.",
    );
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
    throw new Error(
      "BOOTSTRAP_ADMIN_EMPLOYEE_ID must be at least 3 characters.",
    );
  }

  const existingAccount = await prisma.user.findFirst({
    where: { OR: [{ email }, { employeeId }] },
  });
  if (existingAccount) {
    throw new Error("The bootstrap email or employee ID is already in use.");
  }

  await prisma.user.create({
    data: {
      name,
      email,
      password: await bcrypt.hash(password, 12),
      role: Role.ADMIN,
      employeeId,
    },
  });
  console.log("Initial admin account created.");
}

main()
  .catch((error) => {
    console.error("Admin bootstrap failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
