import { HttpStatusCode } from "./HttpStatusCode.ts";
import type { MaybeResult } from "./MaybeResult.ts";
import { ProblemDetailError } from "./ProblemDetail.ts";

/**
 * Helper function that is aware of the common pitfalls of fetching JSON,
 * such as incorrect content type or empty response body.
 * It returns a `MaybeResult` that either contains the parsed JSON object or a
 * `ProblemDetailError` describing what went wrong.
 */
export const getJSON = async (
	res: Response,
	contentType = 'application/json',
): Promise<MaybeResult<Record<string, any>>> => {
	if (res.headers.get('content-type')?.includes(contentType) === false)
		return {
			error: new ProblemDetailError({
				title: `No ${contentType} returned from server, got ${res.headers.get('content-type')}!`,
				status: HttpStatusCode.INTERNAL_SERVER_ERROR,
				detail: await res.text(),
			}),
		}
	if (parseInt(res.headers.get('content-length') ?? '-1', 10) <= 0) {
		return {
			error: new ProblemDetailError({
				title: `No content returned from server!`,
				status: HttpStatusCode.INTERNAL_SERVER_ERROR,
			}),
		}
	}
	const maybeJSON = await res.json()
	if (typeof maybeJSON !== 'object')
		return {
			error: new ProblemDetailError({
				title: 'Invalid JSON response',
				status: res.status,
				detail: `No JSON response received from ${res.url.toString()}!`,
			}),
		}
	return { result: maybeJSON }
}
