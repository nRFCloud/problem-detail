import { Type } from '@sinclair/typebox'
import { TypeCompiler } from '@sinclair/typebox/compiler'
import { Value } from '@sinclair/typebox/value'
import assert from 'node:assert/strict'
import { describe, test as it } from 'node:test'
import { HttpStatusCode } from './HttpStatusCode.ts'
import { ProblemDetailError } from './ProblemDetail.ts'
import { validateJSON } from './validateJSON.ts'

const Schema = Type.Object({ name: Type.String(), age: Type.Number() })
const compiled = TypeCompiler.Compile(Schema)

const validateFn = (json: Record<string, any>) =>
	compiled.Check(json)
		? { value: json as { name: string; age: number } }
		: { errors: [...compiled.Errors(json)] }

describe('validateJSON()', () => {
	it('should return the value as result if validation succeeds', () => {
		const input = { name: 'Alice', age: 42 }
		const res = validateJSON(input, validateFn)
		assert.deepEqual(res, { result: input })
	})

	it('should return a ProblemDetailError if validation fails', () => {
		const res = validateJSON({ name: 'Alice' }, validateFn)
		assert.equal('error' in res, true)
		if (!('error' in res)) return
		assert.equal(res.error instanceof ProblemDetailError, true)
		assert.equal(res.error.problem.title, 'Invalid JSON response')
		assert.equal(res.error.problem.status, HttpStatusCode.INTERNAL_SERVER_ERROR)
		assert.match(
			res.error.problem.detail ?? '',
			/^Response validation failed: .+!$/,
		)
		assert.match(res.error.problem.detail ?? '', /age/)
	})

	it('should work with Value.Errors based validation', () => {
		const res = validateJSON({ name: 1, age: 'x' }, (json) =>
			Value.Check(Schema, json)
				? { value: json as { name: string; age: number } }
				: { errors: [...Value.Errors(Schema, json)] },
		)
		assert.equal('error' in res, true)
	})
})
