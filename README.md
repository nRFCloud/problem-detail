# `@nrfcloud/problem-detail`

<https://github.com/nRFCloud/problem-detail/pkgs/npm/problem-detail>

Helper function for implementing <https://datatracker.ietf.org/doc/rfc9457/>.

Use problem detail to carry machine-readable details of errors in HTTP response
content.

## Installation

The package is published to the
[GitHub Packages registry](https://github.com/nRFCloud/problem-detail/pkgs/npm/problem-detail).
Releases are also published to
[npm](https://www.npmjs.com/package/@nrfcloud/problem-detail).

To install it, point the `@nrfcloud` scope to it in your project's `.npmrc` and
[authenticate](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-npm-registry#authenticating-to-github-packages)
with a token that has the `read:packages` scope:

```
@nrfcloud:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

```bash
npm i (--save-prod|--save-dev) @nrfcloud/problem-detail
```

## Usage

### Validating JSON with `validateJSON`

`validateJSON` takes a JSON object and a validation function that returns either
`{ value }` or `{ errors }` (a list of TypeBox `ValueError`s). It returns a
`MaybeResult`: either the validated value, or a `ProblemDetailError` (status
500) describing the validation errors.

```typescript
import { validateJSON } from "@nrfcloud/problem-detail";
import { Type, type Static } from "@sinclair/typebox";
import { Value } from "@sinclair/typebox/value";

const Device = Type.Object({ id: Type.String(), name: Type.String() });

const maybeDevice = validateJSON({ id: "123" }, (json) =>
  Value.Check(Device, json)
    ? { value: json as Static<typeof Device> }
    : { errors: [...Value.Errors(Device, json)] },
);

if ("error" in maybeDevice) {
  console.error(maybeDevice.error.problem.detail);
  // Response validation failed: ...!
  return;
}

console.log(maybeDevice.result.name);
```

### Fetching JSON with `getJSON`

`getJSON` takes a fetch `Response` and returns a `MaybeResult`: either the
parsed JSON object, or a `ProblemDetailError` if the content type does not
match, the body is empty, or the body is not a JSON object.

```typescript
import { getJSON } from "@nrfcloud/problem-detail";

const res = await fetch("https://api.example.com/devices/123");
const maybeJSON = await getJSON(res);

if ("error" in maybeJSON) {
  console.error(maybeJSON.error.problem.title);
  return;
}

console.log(maybeJSON.result);
```

To expect a different content type, pass it as the second argument, for example
`getJSON(res, "application/problem+json")`.

## TypeScript 6 and 7

This repo
[runs TypeScript 6 and 7 side by side](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/#running-side-by-side-with-typescript-6.0),
[so that eslint works](https://github.com/typescript-eslint/typescript-eslint/issues/10940#issuecomment-4922812181).
