---
name: Orval generated query option quirk
description: Why overriding react-query options on generated hooks needs an explicit queryKey
---

The Orval-generated react-query hooks in `lib/api-client-react` type the `query` option as the full `UseQueryOptions`, whose `queryKey` is **required** under react-query v5.

So passing only `{ query: { enabled, retry } }` fails typecheck with TS2741 "Property 'queryKey' is missing". The hook does default the queryKey at runtime, but the type still demands it.

**How to apply:** when overriding any query option (e.g. `enabled`), also pass the matching key helper: `{ query: { enabled, queryKey: getListRatingsQueryKey(params) } }`. Each list hook has a `getXQueryKey(params?)` and item hooks `getXQueryKey()`. For paramized hooks (`useListActivities(params, options)`) the params are the FIRST arg — pass `undefined` if you only want options.
