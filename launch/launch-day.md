# Launch day checklist

Times are local to you. Adjust to your audience.

- [ ] Day before: make sure sign-up, confirmation email and password reset work on the live site with a fresh address.
- [ ] 00:01 PT: publish the Product Hunt post (launch/product-hunt.md) and add the maker comment.
- [ ] 08:00: post the X/Threads thread and the LinkedIn post (launch/posts.md).
- [ ] 09:00: post to r/SideProject, following the subreddit rules.
- [ ] 09:30: email the "get updates" list (see below) with the link.
- [ ] 08:00 to 14:00: reply to every comment and message within the hour.
- [ ] Midday: check PostHog (signed_up, activated) and Sentry for new issues.
- [ ] Evening: thank people, note the feedback that came up more than once.

## Exporting the updates list

The landing page form stores addresses in the `email_signups` table in Supabase (Table Editor, export as CSV). Only email people who ticked the consent box, and include an unsubscribe line.
