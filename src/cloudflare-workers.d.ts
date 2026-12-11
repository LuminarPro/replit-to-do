declare module "cloudflare:workers" {
  export const env: {
    HOMOLOGATION_PASSWORD?: string;
    HOMOLOGATION_SIGNING_KEY?: string;
    PRIVATE_FILES?: unknown;
  };
}
