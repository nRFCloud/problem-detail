import { HttpStatusCode } from './HttpStatusCode.ts'
import type { MaybeResult } from './MaybeResult.ts'
import { ProblemDetailError } from './ProblemDetail.ts'
import { formatTypeBoxErrors } from '@nrfcloud/validate-with-typebox'
import type { ValueError } from '@sinclair/typebox/errors'

export const validateJSON = <T>(
	json: Record<string, unknown>,
	validateFn: (json: Record<string, any>) =>
		| { value: T }
		| {
				errors: ValueError[]
		  },
): MaybeResult<T> => {
	const maybeValid = validateFn(json)
	if ('errors' in maybeValid)
		return {
			error: new ProblemDetailError({
				title: 'Invalid JSON response',
				status: HttpStatusCode.INTERNAL_SERVER_ERROR,
				detail: `Response validation failed: ${formatTypeBoxErrors(maybeValid.errors)}!`,
			}),
		}

	return { result: maybeValid.value }
}
