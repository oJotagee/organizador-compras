import { expect, test } from 'bun:test'

import { extractContent, splitIngredient } from '@/lib/import/extract'

const instagram = `<html><head>
<meta property="og:title" content="Ana Cozinha on Instagram: &quot;Bolo&quot;" />
<meta property="og:image" content="https://cdn.exemplo.com/a.jpg?x=1&amp;y=2" />
<meta property="og:description" content="1,234 likes, 20 comments - anacozinha on December 1, 2026: &quot;Bolo de cenoura&#10;3 cenouras&#10;2 x&#xed;caras de farinha&quot;. " />
</head></html>`

const site = (lang: string) => `<html lang="${lang}"><head><script type="application/ld+json">
{"@context":"https://schema.org","@graph":[{"@type":"WebPage"},{"@type":["Recipe"],"name":"Arroz &amp; feij\u00e3o",
"image":[{"url":"/foto.jpg"}],"author":{"name":"Ana"},"recipeYield":"4 por\u00e7\u00f5es","totalTime":"PT1H15M",
"recipeIngredient":["2 x\u00edcaras (ch\u00e1) de arroz","sal a gosto"],
"recipeInstructions":[{"@type":"HowToSection","itemListElement":[{"@type":"HowToStep","text":"<b>Lave</b> o arroz."}]},{"@type":"HowToStep","text":"Cozinhe."}],
"nutrition":{"calories":"320 kcal","proteinContent":"8 g"}}]}
</script></head><body>texto</body></html>`

test('lê a legenda do Instagram', () => {
  const content = extractContent(instagram, 'https://www.instagram.com/reel/abc/')

  expect(content.text).toBe('Bolo de cenoura\n3 cenouras\n2 xícaras de farinha')
  expect(content.author).toBe('Ana Cozinha')
  expect(content.imageUrl).toBe('https://cdn.exemplo.com/a.jpg?x=1&y=2')
  expect(content.recipe).toBeNull()
})

test('página de login do Instagram não vira receita', () => {
  const html =
    '<title>Login • Instagram</title><meta property="og:title" content="Instagram"><meta property="og:description" content="Create an account or log in to Instagram"><body>Log in</body>'

  expect(extractContent(html, 'https://www.instagram.com/reel/abc/').text).toBe('')
})

test('lê a descrição do TikTok e do YouTube', () => {
  const tiktok =
    '<script id="x">{"itemStruct":{"desc":"Pão \\"rápido\\"\\n2 ovos","author":{"nickname":"Bia"}}}</script>'

  expect(extractContent(tiktok, 'https://www.tiktok.com/@bia/video/1')).toMatchObject({
    text: 'Pão "rápido"\n2 ovos',
    author: 'Bia',
  })

  const youtube =
    '<script>var p = {"videoDetails":{"shortDescription":"Molho\\n3 tomates","author":"Canal"}}</script>'

  expect(extractContent(youtube, 'https://youtu.be/abc')).toMatchObject({
    text: 'Molho\n3 tomates',
    author: 'Canal',
  })
})

test('usa a receita estruturada de site em português', () => {
  const { recipe, imageUrl } = extractContent(site('pt-BR'), 'https://site.com.br/arroz')

  expect(imageUrl).toBe('https://site.com.br/foto.jpg')

  expect(recipe).toMatchObject({
    title: 'Arroz & feijão',
    servings: 4,
    minutes: 75,
    calories: 320,
    protein: 8,
    carbs: null,
    ingredients: [
      { quantity: '2 xícaras (chá)', name: 'arroz' },
      { quantity: '', name: 'sal a gosto' },
    ],
    steps: [{ text: 'Lave o arroz.' }, { text: 'Cozinhe.' }],
  })
})

test('site em outra língua vai como texto para a IA', () => {
  const { recipe, text } = extractContent(site('en'), 'https://site.com/rice')

  expect(recipe).toBeNull()
  expect(text).toContain('Cozinhe.')
})

test('dado estruturado quebrado não derruba a leitura', () => {
  const html = '<script type="application/ld+json">{quebrado</script><body><p>Bolo</p></body>'

  expect(extractContent(html, 'https://site.com').text).toBe('Bolo')
})

test('separa quantidade e ingrediente', () => {
  expect(splitIngredient('200 g de queijo')).toEqual({ quantity: '200 g', name: 'queijo' })
  expect(splitIngredient('1 e 1/2 xícara de chá de açúcar')).toEqual({
    quantity: '1 e 1/2 xícara de chá',
    name: 'açúcar',
  })
  expect(splitIngredient('3 ovos')).toEqual({ quantity: '3', name: 'ovos' })
  expect(splitIngredient('2 dentes de alho')).toEqual({ quantity: '2 dentes', name: 'alho' })
  expect(splitIngredient('1/2 colher de sopa de azeite')).toEqual({
    quantity: '1/2 colher de sopa',
    name: 'azeite',
  })
  expect(splitIngredient('pimenta')).toEqual({ quantity: '', name: 'pimenta' })
})

test('separa "e meia" da medida', () => {
  expect(splitIngredient('1 xícara e meia de leite')).toEqual({
    quantity: '1 xícara e meia',
    name: 'leite',
  })
  expect(splitIngredient('1 e meia xícara de leite')).toEqual({
    quantity: '1 e meia xícara',
    name: 'leite',
  })
  expect(splitIngredient('meia xícara de leite')).toEqual({
    quantity: 'meia xícara',
    name: 'leite',
  })
})

test('lê calorias com ponto de milhar', () => {
  const html = site('pt-BR').replace('320 kcal', '1.200 kcal')

  expect(extractContent(html, 'https://site.com.br/arroz').recipe?.calories).toBe(1200)
})

test('texto do site sai sem menu, script e comentário', () => {
  const html = `<html><head><title>Aba</title><style>a{}</style></head><body><!-- <p>oculto</p> -->
<nav><a href="/">Menu</a></nav><SCRIPT>if (a<b) x()</SCRIPT><h1 title="a > b">Bolo</h1><p>3 ovos &amp; sal<br>5 < 6</p>
<footer>Rodapé</footer></body></html>`

  expect(extractContent(html, 'https://site.com').text).toBe('Bolo\n3 ovos & sal\n5 < 6')
})

test('menu sem fechamento não esconde a receita', () => {
  expect(extractContent('<nav>Menu<p>Bolo</p>', 'https://site.com').text).toContain('Bolo')
})

test('página maliciosa não trava o servidor', () => {
  const pieces = [
    '<',
    '<meta ',
    '<!--',
    '<script ',
    '<script>',
    '<title>',
    '<nav>',
    '<html ',
    '<br ',
    '<a "',
    '<meta property="og:description" content=\'',
    ':"',
  ]

  for (const piece of pieces) {
    const flood = piece.repeat(Math.ceil(200_000 / piece.length))

    const start = performance.now()

    extractContent(flood, 'https://site.com')
    extractContent(flood, 'https://www.tiktok.com/@a/video/1')
    extractContent(
      `<meta property="og:description" content='${flood.replaceAll("'", '')}'>`,
      'https://www.instagram.com/reel/a/',
    )

    expect(performance.now() - start, piece).toBeLessThan(500)
  }
}, 120_000)
