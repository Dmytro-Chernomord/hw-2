# mediateka-api: Product Requirements

## Product

A REST API where one person keeps a private list of books, movies, series and games: what they plan to read, watch or play, what they are on now, and what they finished and how they rated it. Each account belongs to one person. There is no frontend; clients call the API over HTTP. The project runs only locally.

## Features

- **Accounts:** register with email and password, log in, log out, get the current user. Login sets a session cookie.
- **Media items:** create, list, read, edit and delete one's own items.
- **List:** paginated, newest first, optional filters by status and type, optional sort by rating.

Out of scope for now: title search, sort by fields other than rating, password change or reset, account deletion, email verification, logging out all sessions, rate limiting.

## Business rules

### Privacy

1. A user sees and changes only their own items. Another user's item behaves as if it does not exist (404).
2. API responses never include the owner's id.

### Media item

3. An item has a title, a type, a status, a rating and a completion date.
4. Type is one of: book, movie, series, game. It may change after creation.
5. Status is one of: planned, in_progress, completed. A new item is planned unless the client sends another status. Any status may change to any other status.
6. Title is trimmed and must be 1 to 100 characters long. Titles may repeat, also with the same type.

### Rating and completion

7. Rating is an integer from 1 to 5.
8. Only completed items have a rating. Sending a rating for an item whose status is not completed is an error (400).
9. The server sets the completion date when an item becomes completed. The client cannot set it.
10. While an item stays completed, edits keep its completion date and keep its rating unless a new rating is sent.
11. When an item leaves completed, its rating and completion date are cleared.

### Accounts and sessions

12. Email is case-insensitive and unique. Password is at least 8 characters.
13. A session lasts 7 days from login and is not extended by use. Each login creates a new session. Logout ends only the current session.
14. Login gives the same error for an unknown email and a wrong password.

### List

15. Page size is 1 to 100 items, 20 by default. Pages start at 1.
16. The list is newest first unless the client asks to sort by rating. The rating sort is highest first by default; the client may ask for lowest first.
17. With the rating sort, items without a rating stay in the list and come last in both directions. Items with the same rating, and items without a rating, are newest first.
18. The rating sort works together with the status filter and pagination. These are errors (400): a sort or direction value that is wrong, empty or given twice, and a direction without the rating sort.
19. The client may filter the list by one type. The type filter works together with the status filter (an item must match both), the rating sort and pagination. It does not change the order, and the totals count only matching items.
20. A type filter value that is unknown, empty, in another letter case or given twice is an error (400).

## Open questions

Undecided by the product owner. Keep the current behavior until they answer.

1. **Rating on completion:** must a rating be given when an item is completed? Now it is optional.
2. **Removing a rating:** how does a user remove the rating of a completed item? Now there is no way.
3. **Completion date:** may the client set or backdate it? Should the first completion date survive leaving and re-entering completed? Now the server sets it and re-completion overwrites it.
4. **Page past the end:** what should a page beyond the last one return? Now it returns 200 with an empty list.
5. **Taken email:** registration answers 409 "Email is already taken", which reveals that an account exists, while login hides it. Which policy is intended?
6. **Title length:** where does the 100-character limit come from, and is it right?
