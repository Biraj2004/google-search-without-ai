import config from "../../project.config.json";
import domains from "./google-domains.json";

export const NAME = config.name;
export const STATE_KEY = "enabled";
export const GOOGLE_DOMAINS: readonly string[] = domains;
