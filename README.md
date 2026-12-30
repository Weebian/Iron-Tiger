# Iron Tiger setup (no software to install)

## 1. Save your current data
In the current app: Settings > Download JSON. Keep the file.

## 2. Supabase (database)
1. supabase.com > New project (your second free project). name it iron-tiger.
2. SQL Editor > paste everything in schema.sql > Run. It should say success.
3. Note the Project URL (https://xxxx.supabase.co, shown under Connect).
4. Settings > API Keys > copy a SECRET key (starts sb_secret_). Not the publishable one.

## 3. GitHub (stores the code)
1. Unzip the download on your PC.
2. github.com > New repository > name iron-tiger > Private > Create.
3. Click "uploading an existing file", then drag in the CONTENTS of the iron-tiger
   folder, including the api folder. index.html must be at the top level. Commit.

## 4. Vercel (hosting)
1. vercel.com > sign in with GitHub > Add New > Project > import iron-tiger.
2. Framework preset: Other. Leave build settings empty.
3. Add two Environment Variables:
   SUPABASE_URL          your project URL
   SUPABASE_SECRET_KEY   the sb_secret_ key
4. Deploy. Open the https://....vercel.app address.

## 5. First use
Settings > choose your JSON backup > Restore.

## 6. Phone
Open the same address in Chrome > menu > Add to Home screen / Install app.

## 7. Check
- Name a plan on the PC; it should show on the phone within about 20 seconds.
- Finish a test workout, then undo it.
- Download a JSON backup.

## Security
There is no login. Anyone with the address can read, change or delete your data,
so don't post the link. The Supabase secret key still goes only into Vercel.

## Backups
There are NO automatic independent backups. The history table lives in the same
database, so it does not protect against losing the project. Download JSON often.

## Changing variables or files
Variables need a redeploy. Uploading a changed file to GitHub redeploys by itself.
