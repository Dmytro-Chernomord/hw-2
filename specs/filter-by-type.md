# Filter the media list by type

## Goal

A user can see only one kind of item in their media list, for example only books.

## Behavior

Done when:

1. `GET /media` accepts an optional `type` with one value: `book`, `movie`, `series` or `game`. The list then holds only the user's own items of that type.
2. Without `type`, the list holds items of every type, as before this feature.
3. `type` works together with `status`: an item must match both.
4. `type` keeps the order of the list: newest first, or by rating when the client asks for the rating sort.
5. `type` works together with pagination: `totalItems` and `totalPages` count only the items that match all filters in the request.
6. These requests answer 400 with an error under `errors.type`, and return no list:
   - an unknown value, such as `type=podcast`;
   - an empty value: `?type=`;
   - a value in another letter case, such as `type=Book`;
   - `type` given more than once in one request.

## Edge cases

- A user with no items of the requested type gets 200 with an empty `items` array and `totalItems: 0`.
- A page past the last page of the filtered list answers 200 with an empty `items` array, as now.
- `?type=book&type=movie` and `?type=book&type=book` both answer 400.
- `type`, `status`, `sort`, `order`, `page` and `perPage` can all be in one request.
- With `type` and the rating sort, items of that type without a rating stay in the list and come last in both directions.
- After an item's type changes, the item matches its new type and no longer matches the old one.
- Another user's items of the requested type appear neither in the list nor in the totals.

## Out of scope

- Several types in one request, such as movies and series together.
- Excluding a type, such as "everything except games".
- Item counts per type in the response.
- Showing the applied filter in the response.
- Other filters: title search, filter by rating, filter by date.
- Changes to the set of types.
- Changing what a page past the last one returns (`PRD.md`, open question 4).
