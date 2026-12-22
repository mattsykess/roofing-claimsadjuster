# WordPress deployment

On a live site, install the ZIP and leave it inactive. Activation changes the entire site even with draft pages. Use private staging for setup and preview, with WordPress 6.5+, PHP 8.0+, HTTPS and an upload limit above the ZIP size. Back up files and the database first.

1. In Appearance > Themes > Add New Theme > Upload Theme, select release/infinite-claims.zip. Install and activate. Activation switches the theme site-wide.
2. Open Appearance > Claims setup and choose Create draft pages. A fresh setup creates eleven drafts. Existing pages and homepage settings stay unchanged. Resolve slug conflicts on staging. Use Pages > All Pages > Preview while signed in as an editor. Only after launch approval, publish the pages and select Home under Settings > Reading.
3. Review the default contact details and override them as needed. Publish an approved privacy policy and select it in Settings > Privacy or supply its HTTPS URL. Add an optional booking link and social image URL.
4. Set the claim audit recipient in Appearance > Claims setup or confirm the WordPress administration email is the correct inbox. Configure WP Mail SMTP and verify delivery with a test request. The form appears even without a privacy link. Publish the approved policy before collecting leads. The theme does not store submissions. It limits submissions to five per IP per ten minutes and sixty per site per ten minutes.
5. Before launch, check draft previews signed in. After approved publication, check all eleven URLs signed out on mobile and desktop, including /increase-my-claim/. Test menus, phone links, project sliders and the form. Verify titles, canonical tags and sharing previews. Avoid duplicate metadata from SEO plugins. Review fees, licensing, image rights, consent and disclaimers. Clear host and CDN caches. Repeat domain-specific checks after promotion.

## Editing and updates

In Appearance > Customize > Site background, select or upload an image, preview it, then choose Publish. Remove the image and publish to restore the blueprint. This changes the page, footer and audit panel together while preserving the existing tints and separate hero photos.

WordPress controls page URLs, privacy content and the Claims setup fields. The eleven React layouts, copy, navigation labels and SEO titles remain in source. The block editor body is unused on those pages. Other pages use a simple WordPress fallback template. The build renders page HTML ahead of time. WordPress inserts the current settings and links, then React adds interactions. JavaScript is required for mobile menus, sliders and form submissions. Avoid delaying theme scripts until user interaction or stripping React comments from the HTML.

Run npm ci and npm run build:wordpress from the project root with Node 26 and tar.exe on Windows or zip on Unix. Upload the new ZIP and replace the installed version. Purge LiteSpeed Cache. Skip page creation on existing installations. Existing page IDs and settings persist. Do not upload the repository or environment files.

To roll back, reactivate the previous theme and restore Reading settings. Review the eleven generated pages before unpublishing them, or restore the staging backup. Switching themes leaves pages and settings in the database.
