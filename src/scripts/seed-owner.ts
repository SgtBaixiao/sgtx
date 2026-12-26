import { getDbHandle } from "@/db";
import { bootstrapOwner } from "@/modules/auth";

function main() {
  const username = process.env.OWNER_USERNAME || "Sgt.X";
  const displayName = process.env.OWNER_DISPLAY_NAME || "Sgt.X";
  const password = process.env.OWNER_INITIAL_PASSWORD;

  if (!password) {
    console.error("OWNER_INITIAL_PASSWORD environment variable is required.");
    process.exit(1);
  }

  const { db, close } = getDbHandle();
  try {
    const result = bootstrapOwner(db, { username, displayName, password });
    console.log(
      result.created
        ? `Owner bootstrapped: ${result.username}`
        : `Owner already exists: ${result.username}`
    );
  } finally {
    close();
  }
}

main();
