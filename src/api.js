const API_BASE_URL = 'http://127.0.0.1:3001/api'

const endpointMap = {
  courses_clean: '/courses',
  comments_clean: '/comments',
}

async function requestJson(path, { fetcher = fetch, method = 'GET', body } = {}) {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
  }

  if (body !== undefined) {
    options.body = JSON.stringify(body)
  }

  const response = await fetcher(`${API_BASE_URL}${path}`, options)
  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`)
  }

  const payload = await response.json()
  if (payload.code !== 200) {
    throw new Error(payload.message || 'API request failed')
  }

  return payload
}

function withPagination(path, page, pageSize) {
  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
  })
  return `${path}?${params.toString()}`
}

export async function fetchCourses({ page = 1, pageSize = 20, fetcher } = {}) {
  const payload = await requestJson(withPagination('/courses', page, pageSize), { fetcher })
  return {
    data: payload.data,
    total: payload.total,
  }
}

export async function fetchComments({ page = 1, pageSize = 20, fetcher } = {}) {
  const payload = await requestJson(withPagination('/comments', page, pageSize), { fetcher })
  return {
    data: payload.data,
    total: payload.total,
  }
}

export async function fetchDashboardSummary({ fetcher } = {}) {
  const payload = await requestJson('/dashboard/summary', { fetcher })
  return payload.data
}

export async function createRecord(tableName, values, { fetcher } = {}) {
  const payload = await requestJson(endpointMap[tableName], {
    fetcher,
    method: 'POST',
    body: values,
  })
  return payload.data
}

export async function updateRecord(tableName, id, values, { fetcher } = {}) {
  const payload = await requestJson(`${endpointMap[tableName]}/${id}`, {
    fetcher,
    method: 'PUT',
    body: values,
  })
  return payload.data
}

export async function deleteRecord(tableName, id, { fetcher } = {}) {
  const payload = await requestJson(`${endpointMap[tableName]}/${id}`, {
    fetcher,
    method: 'DELETE',
  })
  return payload.data
}
