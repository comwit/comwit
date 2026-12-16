import assert from 'node:assert/strict'
import { sourceFiles } from '../packages/template/src/source.js'
import { test } from 'node:test'
import { readFileSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

const root = fileURLToPath(new URL('../', import.meta.url))
const repositories = {
  'packages/state': { repository: 'state', branch: 'main' },
  'packages/ui': { repository: 'ui', branch: 'main' },
  'templates/base': { repository: 'template', branch: 'main' },
  'templates/shop': { repository: 'template', branch: 'shop' },
  'templates/course': { repository: 'template', branch: 'course' },
}

test('the parent pins product repositories and every template branch as gitlinks', () => {
  for (const [path, { repository, branch }] of Object.entries(repositories)) {
    const index = execFileSync('git', ['ls-files', '--stage', path], {
      cwd: root,
      encoding: 'utf8',
    })
    assert.match(index, /^160000 /, path)
    const remote = execFileSync('git', ['config', '-f', '.gitmodules', `submodule.${path}.url`], {
      cwd: root,
      encoding: 'utf8',
    }).trim()
    assert.equal(remote, `https://github.com/comwit/${repository}.git`)
    assert.equal(
      execFileSync('git', ['config', '-f', '.gitmodules', `submodule.${path}.branch`], {
        cwd: root,
        encoding: 'utf8',
      }).trim(),
      branch,
      `${path}: maintained branch`
    )
    assert.ok(existsSync(join(root, path, 'package.json')), `${path}: initialized source`)
  }
})

test('public manifests cover every shipped template file and its contents', () => {
  for (const dir of ['templates/base', 'templates/shop', 'templates/course']) {
    const manifest = JSON.parse(readFileSync(join(root, dir, 'PUBLIC_SOURCE.json'), 'utf8'))
    const files = sourceFiles(join(root, dir)).filter((file) => file !== 'PUBLIC_SOURCE.json')
    assert.deepEqual(Object.keys(manifest.files).sort(), files, dir)
    for (const [file, hash] of Object.entries(manifest.files)) {
      assert.equal(
        createHash('sha256')
          .update(readFileSync(join(root, dir, file)))
          .digest('hex'),
        hash,
        `${dir}/${file}`
      )
    }
    assert.ok(existsSync(join(root, dir, 'pnpm-lock.yaml')))
    assert.ok(existsSync(join(root, dir, 'pnpm-workspace.yaml')))
    assert.equal(
      execFileSync('git', ['-C', join(root, dir), 'ls-files', '--', '.env'], {
        encoding: 'utf8',
      }).trim(),
      '',
      'real environment files must remain untracked'
    )
  }
})

test('the installed parent workspace excludes independent template applications', () => {
  const packages = JSON.parse(
    execFileSync('pnpm', ['list', '-r', '--depth', '-1', '--json'], { cwd: root, encoding: 'utf8' })
  )
  assert.ok(packages.some((item) => item.name === '@comwit/state'))
  assert.ok(packages.some((item) => item.name === '@comwit/ui'))
  assert.ok(packages.some((item) => item.name === 'storybook'))
  assert.ok(!packages.some((item) => /\/templates\/(base|shop|course)(\/|$)/.test(item.path)))
  for (const dir of ['packages/state', 'packages/ui']) {
    assert.ok(existsSync(join(root, dir, 'pnpm-lock.yaml')))
    assert.ok(existsSync(join(root, dir, 'tsconfig.base.json')))
  }
})
