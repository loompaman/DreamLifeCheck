# Manual film orders

The video checkout collects payment and an approved text storyboard. The owner makes a 1080p video with sound, then emails the customer a download link. The photo store uses separate prices and a separate checkout.

## Setup before enabling checkout

Set these **server runtime** variables in Cloudflare. Local development can use `.env.local`.

| Variable | Requirement |
| --- | --- |
| `VIDEO_CHECKOUT_ENABLED` | Exact value `true`. Otherwise all three handlers return 503. |
| `STRIPE_SECRET_KEY` | Stripe secret key. Use test mode for verification first. |
| `SUPABASE_URL` | HTTPS Supabase origin, without a path. |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only service-role key. Never expose to the browser. |
| `SUPABASE_VIDEO_BUCKET` | Dedicated **private** bucket, for example `video-orders`. |
| `NEXT_PUBLIC_BASE_URL` | Canonical HTTPS site origin, without a path. HTTP localhost is permitted outside production. |
| `RESEND_API_KEY` | Resend key allowed to send from the verified domain. |
| `OWNER_EMAIL` | Single operator email address. |
| `RESEND_FROM_EMAIL` | Optional verified sender. Defaults to `DreamLifeCheck Orders <orders@dreamlifecheck.com>`. |

Create the private bucket in Supabase Storage. Do not add anonymous/authenticated object-access policies. Limit allowed MIME types to `image/jpeg`, `image/png`, and `image/webp`, and maximum object size to 10 MiB. Checkout reads the bucket configuration and refuses public buckets. Do not later make the bucket public.

Create this table in the same Supabase project. No browser role should access it.

```sql
create table public.video_orders (
  id uuid primary key,
  goal text not null check (char_length(goal) between 1 and 500),
  tier text not null check (tier in ('clip', 'movie')),
  audience text not null check (audience in ('all', 'girl', 'guy')),
  bucket text not null,
  photo_paths text[] not null check (cardinality(photo_paths) between 1 and 6),
  checkout_session_id text unique,
  customer_email text,
  storyboard text check (char_length(storyboard) between 1 and 2000),
  changes text[] not null default '{}' check (cardinality(changes) <= 3),
  submitted_at timestamptz,
  notification_sent_at timestamptz,
  created_at timestamptz not null default now(),
  check (submitted_at is null or
    (storyboard is not null and customer_email is not null and checkout_session_id is not null))
);
alter table public.video_orders enable row level security;
revoke all on public.video_orders from anon, authenticated;
grant select, insert, update, delete on public.video_orders to service_role;
```

No migrations or live setup are run by these routes. The table must exist and the bucket must be private before checkout can create a Stripe session. Configuration presence is checked, but email delivery and all third-party credentials still require an operator test.

## Before launch

1. Keep film checkout disabled while reviewing the pages. The sample selfie and storyboard editor work locally in the browser. The four 20-second samples use AI stills and original music. Replace the sample MP4s under `public/goals` with finished examples when available. Keep the filenames and adjust the duration labels if needed.
2. In a separate test environment configure the table and private bucket, test Stripe key and verified Resend sender. Use an inbox you control for the owner. Enable the flag in that environment. Set Cloudflare rate limits on uploads before exposing checkout and establish a retention policy for customer photos and abandoned orders.
3. Check both lengths, discount handling, checkout cancellation, incorrect file types, large uploads, unpaid sessions, duplicate approvals and an email failure. Use a payment method that leaves a positive total. A 100% discount can produce a session with no payment required, which this integration does not fulfill.
4. Verify that the order email contains the correct customer address, private photo paths, approved storyboard, length and any changes. Verify that anonymous users cannot read the bucket or the database. Repeat the configuration in production only after the test order succeeds. Keep the service enabled while paid customers finish approval.

## Order flow

- `POST /api/films/checkout` accepts 1–6 files in the repeated field `photos`, up to 10 MiB combined. It accepts a `goal` of 1–500 characters, a `tier` of `clip` ($24 USD) or `movie` ($39 USD), and an `audience` of `all`, `girl` or `guy`. The server sets prices and returns the Stripe checkout URL. Photos are checked for MIME type and file signatures, then stored under `films/<order-id>/`. Treat user uploads as untrusted when processing them.
- Stripe returns to the matching order page at `/for-that-guy/start`, `/for-that-girl/start` or `/start`. Cancellations retain the chosen tier. Successful payments append `?session_id={CHECKOUT_SESSION_ID}`. Older `/start?audience=…` and `/start?session_id=…` links still work. Treat payment return links as private. Exclude query strings and credentials from request logs. The client removes the session ID from the address bar, keeps it in the current history entry for refresh, and excludes these pages from analytics.
- `GET /api/films/order` uses the `X-Checkout-Session` header to verify a paid film session and the corresponding stored order. It returns the goal, tier, audience and submission status. The browser builds three text plans using the templates in `src/lib/storyboards.ts`. Unrecognized goals get a general plan using the customer's own words.
- `POST /api/films/order` accepts JSON fields `session_id`, `storyboard` and `changes`. The first submission saves the approved storyboard and up to three edits with the Stripe customer email. Later submissions cannot overwrite it. Resend sends a production brief to the owner. It contains paths to the photos in the private bucket. Access them with your Supabase account.

## Reconciliation

Review paid Stripe sessions marked `dreamlifecheck_film_v1` against `video_orders`. The `order_id` metadata matches the row ID. There is no webhook or background queue.

- A paid session with no `submitted_at` means the customer has not approved a storyboard. Closing the page after payment can leave an order in this state. Check payment and identity before securely returning the customer to the Stripe success link.
- A submitted order with no `notification_sent_at` needs review even if the customer saw a confirmation. HTTP 202 indicates a saved approval with notification pending. Check Resend delivery history and use the stored order for fulfillment. Reposting valid approval data retries the notification with the same idempotency key. A late retry can duplicate an email.
- Incomplete uploads and checkout cancellations can leave files and rows. Confirm payment status in Stripe using order metadata before deletion, even if `checkout_session_id` is missing. A verified paid return can restore an interrupted session link.

The operator handles final production, delivery, refunds, disputes and changes after approval.
