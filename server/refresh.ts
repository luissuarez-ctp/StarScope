import { refresh } from "./catalog";
import { disk } from "./storage";
try {
  const data = await refresh(disk());
  console.log(
    "Snapshot",
    data.date,
    data.sources,
    "queries,",
    data.rows.length,
    "projects",
  );
} catch {
  console.error(
    "Refresh incomplete. Check network and GitHub search rate limits before retrying. Existing snapshot retained.",
  );
  process.exitCode = 1;
}
