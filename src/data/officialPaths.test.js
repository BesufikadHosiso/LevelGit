import test from 'node:test'
import assert from 'node:assert/strict'
import { OFFICIAL_LANGUAGES, OFFICIAL_PATHS, filterOfficialPaths, getOfficialPathForRow } from './officialPaths.js'

test('official catalog covers each language with all three levels', () => {
  assert.ok(OFFICIAL_LANGUAGES.length >= 12)
  for (const language of OFFICIAL_LANGUAGES) {
    for (const level of ['beginner', 'intermediate', 'advanced']) {
      const match = OFFICIAL_PATHS.find(
        (path) => path.language === language && path.level === level,
      )
      assert.ok(match, `${language} is missing ${level}`)
    }
  }
})

test('official catalog paths have unique ids and https official resources', () => {
  const ids = new Set()
  for (const path of OFFICIAL_PATHS) {
    assert.equal(ids.has(path.templateId), false, `duplicate ${path.templateId}`)
    ids.add(path.templateId)
    assert.match(path.templateId, /^[a-z0-9-]+-(beginner|intermediate|advanced)$/)
    assert.ok(path.steps.length >= 4, `${path.templateId} needs at least 4 steps`)
    for (const step of path.steps) {
      assert.ok(step.title.length > 5)
      const url = new URL(step.resource_url)
      assert.equal(url.protocol, 'https:')
      assert.ok(step.resource_label)
    }
  }
})

test('official catalog search matches language, level, and keywords', () => {
  const pythonBeginner = filterOfficialPaths({ query: 'python', level: 'beginner' })
  assert.ok(pythonBeginner.length >= 1)
  assert.ok(pythonBeginner.every((path) => path.language === 'Python' && path.level === 'beginner'))

  const jsAdvanced = filterOfficialPaths({ query: 'js', level: 'advanced' })
  assert.ok(jsAdvanced.some((path) => path.language === 'JavaScript'))

  const rust = filterOfficialPaths({ language: 'Rust' })
  assert.equal(rust.length, 3)

  assert.equal(filterOfficialPaths({ query: 'zzzz-not-a-language' }).length, 0)
})

test('joined rows resolve back to their official catalog entry', () => {
  const found = getOfficialPathForRow({ template_id: 'python', template_level: 'intermediate' })
  assert.equal(found?.language, 'Python')
  assert.equal(found?.level, 'intermediate')
  assert.equal(getOfficialPathForRow({ template_id: null, template_level: null }), null)
})
