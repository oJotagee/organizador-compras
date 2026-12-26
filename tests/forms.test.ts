import { expect, test } from 'bun:test'

test('nenhum formulário pode mandar os campos no endereço antes de carregar', async () => {
  const unsafe: string[] = []

  for await (const path of new Bun.Glob('src/app/**/*.tsx').scan('.')) {
    const source = await Bun.file(path).text()

    for (const [form] of source.matchAll(/<form\b[\s\S]*?>\n/g)) {
      if (!/method="post"|action=\{/.test(form)) unsafe.push(path)
    }
  }

  expect(unsafe).toEqual([])
})
