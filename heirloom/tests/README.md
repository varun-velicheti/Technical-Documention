# Tests

## Database rules (`policies.sql`)
These check, against a real Postgres 16, that each person sees only what they should. `supabase-stub.sql` stands in for the parts of Supabase the schema relies on (sign-in and storage).

```bash
createdb heirloom_test
psql -d heirloom_test -f tests/supabase-stub.sql
psql -d heirloom_test -v ON_ERROR_STOP=1 -f supabase/schema.sql
psql -d heirloom_test -f tests/policies.sql
```

Every line starting `T` should show the expected value from its own label. The `ERROR` lines are the database correctly refusing something, such as a stranger reading records, an invite used twice, or a family member editing someone else's memory.

## Family sharing end to end (`family-sharing.e2e.js`)
Three browsers (storyteller, grandson and keeper) share a stand-in server that applies the same rules. The test covers inviting, joining, privacy, photos, adding your side of a story, the keeper releasing a letter and the grandson reading it.

```bash
cd heirloom && python3 -m http.server 8765 &
node tests/family-sharing.e2e.js
```

It needs Playwright with Chromium.
