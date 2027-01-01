import { flagshipProjects } from "../src/data/projects.ts";
import { moreProjects } from "../src/data/moreProjects.ts";
const targets = [...new Set([...flagshipProjects, ...moreProjects].map(p => p.link))];
for (const url of targets) {
  try {
    const r = await fetch(url,{method:"GET",redirect:"follow",signal:AbortSignal.timeout(20000)});
    await r.body?.cancel();
    console.log(`${r.status} ${url}`);
    if (!r.ok) console.log(`::warning::Project link returned HTTP ${r.status}: ${url}`);
  } catch { console.log(`::warning::Project link timed out or was unreachable: ${url}`); }
}
