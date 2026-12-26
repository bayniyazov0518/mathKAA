/**
 * KAAKlass server settings. Empty address = the site works without a server, as before.
 * After `wrangler deploy` write the Worker's address here, for example
 * "https://mathkaa-klass.NAME.workers.dev/api". Steps: klass-server/README.md
 * SECURITY: nothing secret belongs in this file. The Google client ID is public by design.
 */
window.MATHKAA_KLASS_API = "";
window.MATHKAA_GOOGLE_CLIENT_ID = "";
// Where someone who forgot a password writes to: a full https:// link.
window.MATHKAA_ADMIN_CONTACT = "";
