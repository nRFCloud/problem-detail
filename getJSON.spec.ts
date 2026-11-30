import assert from 'node:assert/strict'
import { describe, test as it } from 'node:test'
import { getJSON } from './getJSON.ts'
import { HttpStatusCode } from './HttpStatusCode.ts'

const makeResponse = ({
	body,
	contentType = 'application/json',
	omitContentLength = false,
	contentLength,
	status = 200,
}: {
	body?: unknown
	contentType?: string | null
	omitContentLength?: boolean
	contentLength?: number
	status?: number
}): Response => {
	const text = body !== undefined ? JSON.stringify(body) : ''
	const headers = new Headers()
	if (contentType !== null) headers.set('content-type', contentType)
	if (!omitContentLength) {
		headers.set(
			'content-length',
			String(contentLength ?? (text.length > 0 ? text.length : -1)),
		)
	}
	return new Response(text, { status, headers })
}

void describe('getJSON', () => {
	void it('returns the parsed JSON on success', async () => {
		const payload = { foo: 'bar' }
		const res = makeResponse({ body: payload })
		const result = await getJSON(res)
		assert.ok('result' in result)
		assert.deepEqual(result.result, payload)
	})

	void it('returns error when content-type does not match', async () => {
		const res = makeResponse({ body: 'hello', contentType: 'text/html' })
		const result = await getJSON(res)
		assert.ok('error' in result)
		assert.equal(
			result.error.problem.status,
			HttpStatusCode.INTERNAL_SERVER_ERROR,
		)
		assert.match(result.error.problem.title, /No application\/json returned/)
	})

	void it('returns error when content-type is missing', async () => {
		const res = makeResponse({ body: 'hello', contentType: null })
		const result = await getJSON(res)
		assert.ok('error' in result)
		assert.equal(
			result.error.problem.status,
			HttpStatusCode.INTERNAL_SERVER_ERROR,
		)
	})

	void it('returns error when content-length is 0', async () => {
		const res = makeResponse({ body: {}, contentLength: 0 })
		const result = await getJSON(res)
		assert.ok('error' in result)
		assert.equal(result.error.problem.title, 'No content returned from server!')
		assert.equal(
			result.error.problem.status,
			HttpStatusCode.INTERNAL_SERVER_ERROR,
		)
	})

	void it('returns error when content-length header is absent', async () => {
		const res = makeResponse({ body: {}, omitContentLength: true })
		const result = await getJSON(res)
		assert.ok('error' in result)
		assert.equal(result.error.problem.title, 'No content returned from server!')
	})

	void it('returns error when response body is not an object', async () => {
		const text = JSON.stringify(42)
		const headers = new Headers({
			'content-type': 'application/json',
			'content-length': String(text.length),
		})
		const res = new Response(text, { status: 200, headers })
		const result = await getJSON(res)
		assert.ok('error' in result)
		assert.equal(result.error.problem.title, 'Invalid JSON response')
	})

	void it('accepts a custom content-type', async () => {
		const payload = { x: 1 }
		const body = JSON.stringify(payload)
		const headers = new Headers({
			'content-type': 'application/vnd.api+json',
			'content-length': String(body.length),
		})
		const res = new Response(body, { status: 200, headers })
		const result = await getJSON(res, 'application/vnd.api+json')
		assert.ok('result' in result)
		assert.deepEqual(result.result, payload)
	})
})
