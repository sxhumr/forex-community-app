# API checks and limits

`backend/utils/validate.js` checks everything a client sends. Fields that aren't text count as empty.

## Accounts

- New accounts need a real-looking email address and a password of at least 8 characters. Older accounts keep working.
- **Login:** 10 failures per email from one address in 15 minutes, and 50 per address.
- **Email codes:** the same limits as login.
- **Sign-up:** 10 attempts per address in an hour.

The limits are in `backend/utils/attempts.js`. Counts are kept in the `attempts` collection, so they hold across every running copy of the API. Emails and addresses are hashed, and MongoDB deletes each count after it expires.

To unblock someone early, delete the documents in `attempts`.

## Chat

- Messages can have up to 4,000 characters.
- Each user can send 10 messages and delete 10 in any 10 seconds. This is counted separately by each running copy.
- History returns at most 50 messages.
- Media links are refused until the API can store uploads.

## Requests

JSON bodies and socket messages can be up to 100 KB.
