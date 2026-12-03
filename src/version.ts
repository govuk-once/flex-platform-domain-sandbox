// The version in `package.json`, which the platform releases the bundle as, so a response names
// the version that is live.
import packageJson from "../package.json" with { type: "json" };

export const VERSION = packageJson.version;
