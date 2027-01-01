# Private YouTube batch uploader

A standalone TypeScript CLI for one channel and sequential private uploads using YouTube Data API v3's documented resumable media endpoint and Google's official Node OAuth client, `google-auth-library`. It keeps local state independently of the video rendering pipeline.

## Local credentials

Copy `.env.example` to `.env` and restrict access with `chmod 600 .env`. Populate only the values needed for your platforms. The YouTube OAuth CLI reads the Desktop app credentials from `.local/credentials.json`; the optional `Youtube_client_id` and `Youtube_client_secret` variables document the manual credential source. Meta reads its platform-specific tokens from `.env`. User access tokens used during setup are distinct from the Facebook Page token needed for posting. The local manifests, OAuth credentials, tokens, and upload records live in ignored files. Keep a private backup of upload records to preserve duplicate detection across machines.

## Install

Run from the repository root:

```bash
cd youtube-uploader
corepack pnpm install --frozen-lockfile
corepack pnpm build
corepack pnpm test
```

If `pnpm` is installed directly, use `pnpm` in place of `corepack pnpm`. If neither is installed, install pnpm with `npm install -g pnpm` and use Node 22 or newer.

Install ffmpeg (provides ffprobe) for Instagram media validation. On Debian/Ubuntu use `sudo apt install ffmpeg`. YouTube probing is optional.

## Google Cloud and OAuth setup

1. Open [Google Cloud Console](https://console.cloud.google.com/) and use the project selector to create or select a project you control.
2. Under APIs & Services > Library, find [YouTube Data API v3](https://console.cloud.google.com/apis/library/youtube.googleapis.com) and enable it for that project.
3. Open [Google Auth Platform](https://console.cloud.google.com/auth/overview). Configure Branding with an app name, support email and developer contact. Under Audience choose External for a personal Google account, or Internal if your organization allows it.
4. For an External app in Testing, add your Google sign-in email as a test user under Audience. Under Data Access configure `https://www.googleapis.com/auth/youtube.upload` and `https://www.googleapis.com/auth/youtube.readonly`. The read scope verifies the destination before using upload permission. Testing-mode refresh tokens for this scope normally expire after seven days; repeat authorization when necessary. Follow Google's consent and verification requirements if prompted.
5. Under Clients, create an OAuth client with application type **Desktop app**. Download its JSON.
6. From this directory, create the private local folder and copy the downloaded file there (substitute the actual download path):

   ```bash
   mkdir -p -m 700 .local
   install -m 600 ~/Downloads/client_secret_YOUR_FILE.json .local/credentials.json
   corepack pnpm cli auth
   ```

7. Before consenting, sign in at [YouTube Studio](https://studio.youtube.com/), open the account menu, and check the channel name, icon and handle. If you manage a Brand Account, use Switch account to select the intended channel (Hop by Bit for the supplied pack). In the Google authorization window select the corresponding Google account and YouTube channel/Brand Account if offered. Verify the selection and requested access, then consent. If the channel is ambiguous, cancel and resolve it before uploading. The tool uses a localhost callback and PKCE. If xdg-open fails, paste the printed authorization URL into your browser on the same desktop. Keep the terminal open. No password or secret is entered into the CLI.
8. Set `YOUTUBE_CHANNEL_ID` in .env to the channel ID from YouTube Studio or your channel URL (UC followed by 22 characters). Run auth again if you have a legacy upload-only token, to authorize channel verification. Token JSON is saved in .local with mode 0600. Keep that directory private. To renew authorization or switch the OAuth grant, run auth again. The local state is shared across manifests and grants, so use this workspace for a single channel. The CLI verifies both OAuth grants using channels.list and binds the local state directory to the configured channel in .local/youtube-channel.json. Existing completed records remain intact and their video ownership is checked before setup or commenting. Use a different workspace for a different channel. Start with one video and verify it in Studio before setting the remaining entries ready.

Official references: [desktop OAuth](https://developers.google.com/identity/protocols/oauth2/native-app), [OAuth token expiration](https://developers.google.com/identity/protocols/oauth2), [switch channels](https://support.google.com/youtube/answer/3046356), [API setup](https://developers.google.com/youtube/data/getting-started).

## First batch

The supplied Hop by Bit upload pack has 21 MP4s, with title.txt and description.txt beside each video. A manifest is already generated in .local/manifest.json. To create it on a fresh checkout:

```bash
corepack pnpm cli generate ../video-engine/renders/upload-pack .local/manifest.json --upload-pack
```

The explicit --upload-pack mode is for that specific pack format. It uses the provided sidecars and the index's audience (false) and synthetic disclosure (true). Review both. For any other folder use ordinary scanning, which recursively finds supported extensions, uses filenames as titles, leaves descriptions blank and requires an explicit audience choice:

```bash
corepack pnpm cli generate ~/Desktop/Shorts .local/another-manifest.json
```

Generation refuses to overwrite a manifest. Edit the JSON in your preferred editor:

```bash
nano .local/manifest.json
```

Keep IDs and absolute file paths stable. Edit titles, descriptions, optional tags/category ID, madeForKids (true/false), and containsSyntheticMedia (true/false or null for manual review). Set ready to true for the reviewed video(s). Start with one. Privacy must always be private. See [manifest.example.json](manifest.example.json). Local validation checks required fields, duplicates, supported extensions, files, title/description/tag limits and rejects other privacy or scheduling fields. Omitted category uses the API default; numeric category IDs are checked syntactically, availability is determined by YouTube. Overlong titles are flagged intact.

```bash
corepack pnpm cli validate .local/manifest.json --probe
corepack pnpm cli upload .local/manifest.json --dry-run
corepack pnpm cli upload .local/manifest.json --delay 5
corepack pnpm cli report .local/manifest.json
```

The dry run and report use local files only. Real upload displays the selection and requires typing YES in an interactive terminal. The optional delay is seconds between uploads for monitoring. Each request explicitly sends private and the declared audience. The CLI stops on errors. Ctrl+C requests a graceful stop after the current upload finishes or reaches its bounded retry limit; the delay is interruptible. A second terminal can run report. An API success means YouTube accepted the upload; processing or copyright checks can still fail later. Review the returned Studio link and privacy, processing, copyright, disclosure, audience, captions and cover. Add thumbnails, playlist membership, or pinned comments manually as desired. Publish or schedule manually in Studio when you choose. No automatic publishing or scheduling is implemented; a future separately authorized workflow can add a publication plan keyed by the stable entry ID and YouTube video ID.

## Recovery

State is saved with file and directory synchronization and atomic replacement in .local/state.json before every upload and immediately after the response. Completed, failed and uncertain entries are excluded from new uploads, and pending ready entries can resume using the same upload command.

During a single operation, the resumable upload protocol probes the same session after network errors and resumes at the confirmed server offset. Temporary transfer errors get limited exponential retries. Session URLs are kept in memory. After a process crash or lost final response there may already be a private video on YouTube even though the local state lacks its ID. Duplicate prevention cannot be guaranteed in that case. Interrupted entries show as uncertain, and will never be automatically retried.

- Open Studio > Content (including Shorts), check private videos by title, upload time, thumbnail and duration, and wait for processing if needed.
- If the matching private video exists, copy its ID from the Studio URL and run `corepack pnpm cli record ENTRY_ID VIDEO_ID`. Confirm after checking the channel and visibility.
- If you establish that no matching upload exists, run `corepack pnpm cli reset ENTRY_ID`, confirm, and rerun upload. This also explicitly allows re-uploading a completed entry if you choose, with duplicate risk. Failed entries require reset once the cause is fixed.
- If you cannot establish whether the video exists, leave the entry uncertain.
- If a crash leaves .local/lock, make sure no uploader/auth command is running before running `rmdir .local/lock`. Then use report and the recovery steps above. Never delete or edit state casually. Keep a private backup of the manifest and state. Moving or renaming videos or changing entry IDs can undermine duplicate detection.

## Official limits and Shorts guidance

Checked December 25, 2026. The [videos.insert reference](https://developers.google.com/youtube/data/reference/rest/v3/videos/insert) documents a separate upload quota bucket, with defaults of 100 uploads/day and 100/minute per API project. Check your Cloud project quotas for actual allocation. YouTube separately limits how many videos a channel may upload during a 24-hour period across devices and API, according to channel history, region and feature access. Stop when either limit is returned. Check [channel feature eligibility](https://support.google.com/youtube/answer/9890437) and [upload errors](https://support.google.com/youtubecreatorstudio/answer/10383400). Current API policy no longer forces unverified API projects' uploads to private, so explicit privacy is essential. [API revision history](https://developers.google.com/youtube/data/revision_history), [quota and audits](https://developers.google.com/youtube/data/guides/quota_and_compliance_audits).

YouTube categorizes new square or vertical uploads up to three minutes as Shorts. #Shorts is optional. ffprobe checks duration and display orientation when available; local checks cannot guarantee classification or processing. Review Studio after upload. Shorts over one minute with an active Content ID claim may be blocked globally. See [three-minute Shorts](https://support.google.com/youtube/answer/15424877) and [upload Shorts](https://support.google.com/youtube/answer/12779649).

Review copyright permissions, audience settings, and applicable [altered or synthetic content disclosures](https://support.google.com/youtube/answer/14328491) for every video. The API supports explicit selfDeclaredMadeForKids and containsSyntheticMedia via its [video resource](https://developers.google.com/youtube/data/reference/rest/v3/videos). The supplied manifest copies the declarations from your pack, which you can review and adjust.

Technical references: [resumable upload protocol](https://developers.google.com/youtube/data/guides/using_resumable_upload_protocol). Actual channel authorization and upload have intentionally not been performed during development.

## Files

- src/manifest.ts: scanner and offline validation.
- src/auth.ts: desktop OAuth and local token handling.
- src/upload.ts: resumable API transport and metadata.
- src/state.ts: atomic progress records and sequential upload orchestration.
- src/cli.ts: CLI, confirmation and manual recovery.
- test/uploader.test.ts: local validation and mocked API/state tests.
- .local/: ignored credentials, tokens, manifest and state.

## Playlists and Shorts thumbnails

The Hop by Bit import reads the playlist definitions under video-engine/data/playlists and uses each episode's accompanying cover PNG. Review the editable `playlist.title`, optional `playlist.id`, `playlist.order`, and `thumbnailFile` fields. The order is the source series order; new playlist members are appended in that order. Existing items are left in place. For a general directory, these fields can be added manually.

Create playlists in Studio yourself (the uploader never creates them). For assignment and processing checks, YouTube requires broader OAuth access than youtube.upload. The separate management authorization requests youtube.force-ssl and preserves the separate upload and channel-read token. It can manage YouTube resources broadly, so authorize it only if you accept that scope; this tool uses it for playlist and processing operations.

```bash
corepack pnpm cli auth-manage
corepack pnpm cli playlists
```

Sign in to the same channel as the original auth. Match the exact playlist title or put its actual YouTube playlist ID into the manifest; this supports different display names. If a playlist is missing or ambiguous, upload preflight stops before video uploads. The upload command applies the assigned playlist and cover after uploading ready entries. Videos are always private. The tool checks actual playlist membership before adding, including manually assigned videos, and saves playlist and thumbnail progress independently of successful upload status.

YouTube's Shorts thumbnail endpoint requires processing to finish first. If processing is incomplete, the video is still recorded as successfully uploaded. When it finishes, run:

```bash
corepack pnpm cli setup .local/manifest.json --dry-run
corepack pnpm cli setup .local/manifest.json
```

The setup command handles completed entries with ready=true and requests confirmation. It never uploads a second copy of the video. If you manually selected a frame in Studio, omit thumbnailFile or hold that entry to preserve the selection. The API uploads an image file, such as a supplied cover or a frame image you extract locally, and requires channel eligibility. If YouTube rejects it, review Studio and retry setup after resolving the error.

Official references: [playlistItems.insert](https://developers.google.com/youtube/data/reference/rest/v3/playlistItems/insert), [playlistItems.list](https://developers.google.com/youtube/data/reference/rest/v3/playlistItems/list), [thumbnails.set](https://developers.google.com/youtube/data/reference/rest/v3/thumbnails/set), [API revision history](https://developers.google.com/youtube/data/revision_history).

## Instagram Reels (Unified Login)

Publishing waits at least five minutes after a publication before the next attempt, including across runs in this workspace. This interval is a precaution, not a guarantee against account restrictions. Keep the local pacing file and state together; separate workspaces do not coordinate. Stop and resolve account restrictions or an uncertain publication before continuing. Transfer failures stop the batch; recovery is an explicit separate action.

The same manifest contains a separate instagram object with caption, ready, shareToFeed and isAiGenerated. The existing Hop by Bit pack imports instagram.txt verbatim. YouTube upload state and Instagram container/publication state are independent.

For a personal Creator account, create your Meta app with Manage messaging & content on Instagram, connect your Business Portfolio, configure Unified Login, invite your account as Instagram Tester, accept the invitation, then generate a dashboard access token. Keep only the required permissions, including instagram_basic and instagram_content_publish. The selected Unified Login configuration also requires instagram_manage_messages; the uploader does not use messaging. A Facebook Page is optional. Standard Access is for accounts with roles on the app. Business verification and App Review are required for advanced access to external accounts. A dashboard token works for testing; we have confirmed account identity and quota read-only, but actual Reel preparation requires a separately authorized test. Store the token in ignored .env with mode 0600 under INSTAGRAM_ACCESS_TOKEN. Do not paste it into a command or share it. Token expiry or revocation requires reauthorization.

```bash
corepack pnpm cli instagram-auth
corepack pnpm cli instagram-validate .local/manifest.json
corepack pnpm cli instagram-prepare .local/manifest.json --dry-run
```

Review the Instagram-specific fields and set instagram.ready true for the intended Reel. The initial manifest holds all entries. Prepare creates an unpublished media container and buffers one local video (up to 300 MB) and sends it to Meta's resumable upload endpoint; the separate publish action explicitly posts the Reel. Each requires an interactive YES. The tool checks container state once per command; wait about a minute between checks during processing.

```bash
corepack pnpm cli instagram-prepare .local/manifest.json
corepack pnpm cli instagram-check .local/manifest.json
corepack pnpm cli instagram-publish .local/manifest.json
corepack pnpm cli instagram-report .local/manifest.json
```

Containers expire in 24 hours. They are not durable private drafts. Review locally before approving. A publish response with a media ID is recorded in .local/instagram-state.json. Uncertain states can be checked by container ID if known; avoid retrying an uncertain publish until reconciled with Instagram. For an interrupted transfer, run `instagram-check MANIFEST` first, then `instagram-recover MANIFEST` for ready entries with incomplete or failed/expired containers. Recovery requires matching media and account, checks the remote status again, and creates a replacement only when the old container is verified unpublished and there is no ambiguous publish attempt. The old container ID is retained. A FINISHED container can be published normally. Unknown creation or publication results must be reconciled manually in Instagram before proceeding. Do not delete successful publication records. Identical media and metadata under different manifest IDs are rejected within an account. The system checks current account publishing quota before each publication. The API accepts immediate publication; a future local scheduler must be running and online at the intended time.

Official references: [Unified Login setup](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/get-started), [authentication](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login/authentication), [publishing](https://developers.facebook.com/documentation/instagram-platform/content-publishing), [media specifications](https://developers.facebook.com/documentation/instagram-platform/instagram-graph-api/reference/ig-user/media).

If Meta rejects an original MP4 for processing, inspect the file against the documented Reel specifications (including absence of edit lists and a front-positioned moov atom). A corrected local copy can be specified with optional `instagram.file` while keeping the original YouTube file. For example, a lossless container remux can use `ffmpeg -i original.mp4 -map 0:v:0 -map 0:a:0 -c copy -movflags +faststart -use_editlist 0 corrected.mp4`. Review the result and retain the prior unpublished container ID if replacing an unsuccessful container. Never publish both containers for the same entry.

## Prepared YouTube comments

The upload pack imports each pinned.txt into the editable pinnedComment field. The following commands show the text and post top-level comments after publication:

```bash
corepack pnpm cli comments .local/manifest.json --dry-run
corepack pnpm cli comments .local/manifest.json
```

The command uses management authorization, checks the authenticated channel, public visibility and audience setting, and checks published/held comments for the exact intended channel-authored text. Held entries are skipped. An unrelated channel comment or unresolved prior comment record blocks automatic submission. Review the comment in Studio, then update the manifest text to match the intended existing comment or, after confirming no intended comment exists, back up the local state and remove only the conflicting comment field from the affected entry. It asks for explicit confirmation before posting. Comment IDs are saved independently of upload state, and ambiguous responses are marked uncertain. Check Studio before retrying an uncertain result. The official API provides no pinning endpoint; use the comment's returned link or Studio's individual video comments view to manually choose More > Pin. See [commentThreads.insert](https://developers.google.com/youtube/data/reference/rest/v3/commentThreads/insert) and [YouTube pinning instructions](https://support.google.com/youtube/answer/6000964).

## Facebook Page text and photo publishing

Facebook has a separate editable queue because its posts need not correspond to video episodes. The live queue is .local/facebook-posts.json and the tracked example is facebook.example.json. A post requires a unique stable ID, reviewed text message, optional images array (paths relative to the manifest or absolute), and ready=true. Each image must be JPEG, PNG, BMP, GIF, or TIFF and at most 10 MB, with a combined limit of 50 MB per post (photos are buffered); Meta recommends smaller PNG files. Keep photos and text together locally.

### Connect the Page

1. Create the Hop by Bit Facebook Page using your Facebook account. Ensure you have full control or CREATE_CONTENT access, and add the Page to your existing Business Portfolio if desired.
2. Open your existing Hop By Bit Uploader app in [Meta App Dashboard](https://developers.facebook.com/apps/). Under Add use cases > Content management, add the Page-management use case (shown as Manage everything on your Page when available). If Meta does not allow adding it to the current app, create a separate Business app with the Page-management use case.
3. Under its permissions, configure pages_show_list, pages_read_engagement and pages_manage_posts. They are required for this workflow. Standard Access covers testing with your own authorized app-role account; external clients may require Advanced Access, App Review and Business Verification.
4. Open [Graph API Explorer](https://developers.facebook.com/tools/explorer/). Select the app with the Page use case, generate a user access token with the three permissions, and authorize the intended Page. Run the read-only query `me/accounts?fields=name,id,access_token,tasks` to retrieve the Page token and ID, or select the Page from the token selector. Ensure the Page grants CREATE_CONTENT or equivalent full access. Do not share the token or responses containing tokens.
5. Save the Page ID and the **Page access token** in the private .env file as FACEBOOK_PAGE_ID and FACEBOOK_PAGE_ACCESS_TOKEN. Keep the existing Instagram token assigned to INSTAGRAM_ACCESS_TOKEN. A long-lived Page token may be preferable for ongoing unattended scheduling, but availability and expiration are governed by Meta; renew credentials if revoked or expired.
6. Run `corepack pnpm cli facebook-auth` to verify which Page the token represents. Confirm the name and ID. This read-only check verifies identity; write permissions are tested only with an explicitly approved post.

References: [Page feed](https://developers.facebook.com/docs/graph-api/reference/page/feed/), [Page photo publishing](https://developers.facebook.com/docs/graph-api/reference/page/photos/), [Graph API Explorer](https://developers.facebook.com/docs/graph-api/guides/explorer/), [Page access token setup](https://developers.facebook.com/docs/insights/get-started).

### Publish reviewed posts

```bash
corepack pnpm cli facebook-validate .local/facebook-posts.json
corepack pnpm cli facebook-publish .local/facebook-posts.json --dry-run
corepack pnpm cli facebook-publish .local/facebook-posts.json
corepack pnpm cli facebook-report .local/facebook-posts.json
corepack pnpm cli facebook-check .local/facebook-posts.json
```

The publisher sends each optional local photo as multipart/form-data with published=false, then publishes the text and all photo IDs in a single Page feed post. Text-only posts go directly to the feed endpoint. Dry run and report are offline. Actual publishing requires typing YES after reviewing the Page identity and selected posts.

The independent Facebook state file .local/facebook-state.json records Page ID, content fingerprint, photo IDs, post ID, and status. It skips existing records and stops on errors. A lost response during final publication is uncertain; check the Page and Business Suite before any retry. The state intentionally holds failed/uncertain records for manual reconciliation. Do not remove an uncertain record unless you have established the post was never published or scheduled. Partial unpublished photo uploads may remain temporarily (Meta documents roughly 24 hours). To recover a failed staging operation, stop all uploader processes, back up .local/facebook-state.json, check the configured Page and Business Suite for both published and scheduled posts, and inspect the saved photoIds (and any unattached photos from the failed request). Delete unwanted unpublished photos through Meta if available, or allow temporary photos to expire. Once you have verified that the corresponding feed post was never created, remove only that failed entry from the state file, keep its manifest ID, and rerun the reviewed command. For an ambiguous final feed request, first verify the post in Business Suite. If found, retain the record and fill in its verified postId and published or scheduled status; if you cannot determine the outcome, leave it uncertain. Never remove a known accepted post. Equivalent scheduled timestamps are deduplicated. Use the Page's permalink returned by facebook-check to review accepted posts. No Facebook posts have been published during implementation.

### Schedule on Meta (optional)

Set scheduledAt to an ISO-8601 timestamp with the timezone, for example 2027-01-02T09:00:00-08:00. Use the explicit scheduling command after review:

```bash
corepack pnpm cli facebook-schedule .local/facebook-posts.json --dry-run
corepack pnpm cli facebook-schedule .local/facebook-posts.json
```

The official Page feed supports native scheduling from 10 minutes to 75 days ahead. The CLI reserves two additional minutes per remaining photo and feed request, and rechecks the window before each request. The tool uploads photos and submits the scheduled Page post to Meta after confirmation. Once accepted, Meta handles publication even with your desktop off. Immediate publish will not select scheduled entries and scheduling will not select immediate entries. A scheduled response is acceptance, so confirm eventual publication with facebook-check or Meta Business Suite. [Page feed scheduling parameters](https://developers.facebook.com/docs/graph-api/reference/page/feed/).

## Offline checks and recovery

Report and check commands can inspect recorded state even when original media has been archived. Comments and playlist-only setup do not require source video bytes. Unsupported dry-run flag combinations and unknown commands exit with an error. A dry run never posts or changes state. CI runs a frozen dependency install, build and tests on Node 22.
