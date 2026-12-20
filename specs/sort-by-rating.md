# Sort the media list by rating

## Goal

A user can see their media list ordered by rating, so the items they rated best (or worst) come first. Clients that do not ask for the sort keep getting the list newest first, as now.

## Behavior

Done when:

1. `GET /media` without `sort` and without `order` returns items newest first, exactly as before this feature.
2. `sort=rating` turns on the rating sort.
3. `order` sets the direction of the rating sort: `order=desc` is highest rating first (5 → 1), `order=asc` is lowest rating first (1 → 5). Without `order`, the direction is `desc`.
4. With the rating sort, every item that matches the request stays in the list, also items without a rating. `totalItems` and `totalPages` are the same as without the sort.
5. Items without a rating come after all rated items, in both directions. This covers items that are not `completed` and `completed` items that have no rating.
6. Inside a group of items with the same rating, and inside the group without a rating, items are newest first, in the same order the list uses now.
7. The order is stable between pages: while the data does not change, reading every page in turn returns each item exactly once.
8. The rating sort works together with `status`, `page` and `perPage`.
9. These requests answer 400 with an error under `errors.sort` or `errors.order`, and return no list:
   - a value other than exactly `rating` for `sort`, or other than exactly `desc` or `asc` for `order`;
   - an empty value: `?sort=` or `?order=`;
   - `sort` or `order` given more than once in one request;
   - `order` without `sort`; the error is under `errors.order`.
10. The response has the same shape as now (`items`, `page`, `perPage`, `totalItems`, `totalPages`) and does not show the applied sort or direction.
11. `docs/openapi.yaml` describes `sort` and `order`, their allowed values and defaults, the place of items without a rating, and the 400 errors with an example.
12. `PRD.md` lists the rating sort in its List rules and no longer lists sort options as out of scope.
13. Tests confirm each point above from 1 to 10.

## Edge cases

- `status=planned` or `status=in_progress` with `sort=rating`: no item has a rating, so the order is newest first.
- `status=completed` with `sort=rating`: completed items without a rating come last.
- A user with no rated items gets the list newest first, with either `order`.
- A user with no items gets 200 with an empty `items` array.
- A page past the last one answers 200 with an empty `items` array, as now (`PRD.md`, open question 4).
- A rating that changes or is cleared moves the item to its new place on the next request.
- Values in another letter case, such as `sort=Rating` or `order=DESC`, answer 400.
- `?order=asc` alone answers 400 under `errors.order`, also when the list is empty.
- `?sort=rating&sort=rating` answers 400, also when both values are valid.
- Unknown query parameters stay ignored, as now.

## Out of scope

- Sorting by any other field: title, type, creation date, completion date.
- Sorting by more than one field at a time.
- A direction for the default newest-first order, such as oldest first.
- Filtering by rating, such as "only items rated 4 or higher".
- Filtering by type: a separate task in `ROADMAP.md`.
- Changes to how a rating is set or removed (`PRD.md`, open questions 1 and 2).
