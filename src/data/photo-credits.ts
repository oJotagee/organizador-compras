export type PhotoCredit = { author: string; license: string; url: string; photo?: string }

export const PHOTO_CREDITS: Record<string, PhotoCredit> = {
  'arroz-branco': {
    author: 'Seiya Maeda (@seiya_maeda)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@seiya_maeda?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1680137248876-6ad53db8caef?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8MXx8YnJvd24lMjByaWNlJTIwYm93bHxlbnwxfDB8fHwxNzk4MjU0MjEzfDA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'arroz-integral': {
    author: 'jules / stonesoup',
    license: 'CC BY 2.0',
    url: 'https://commons.wikimedia.org/wiki/File:Par_cooked_brown_rice_-_stonesoup_cropped.jpg',
  },
  'arroz-a-grega': {
    author: 'Louis Hansel (@louishansel)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@louishansel?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8MXx8cmljZSUyMHdpdGglMjB2ZWdldGFibGVzJTIwcGVhcyUyMGNhcnJvdHN8ZW58MXwwfHx8MTc5ODI1NDIxMHww&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'feijao-carioca': {
    author: 'Adriao',
    license: 'CC BY 3.0',
    url: 'https://commons.wikimedia.org/wiki/File:Feij%C3%A3o_com_%C3%B3leo_de_palma.jpg',
  },
  'feijao-preto': {
    author: 'Badagnani',
    license: 'CC BY 3.0',
    url: 'https://commons.wikimedia.org/wiki/File:Blackbeanstew.jpg',
  },
  'feijao-tropeiro': {
    author: 'Jdorbrazil',
    license: 'CC BY-SA 4.0',
    url: 'https://commons.wikimedia.org/wiki/File:Feijao_Tropeiro.jpg',
  },
  'macarrao-alho-e-oleo': {
    author: 'Christine Sandu (@lenscapewithme)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@lenscapewithme?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1576698961137-6832c546e321?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8OHx8c3BhZ2hldHRpJTIwYWdsaW8lMjBlJTIwb2xpb3xlbnwxfDB8fHwxNzk4MjU0MjUxfDA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'macarrao-ao-molho-de-tomate': {
    author: 'Danijela Prijovic (@dacakockica)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@dacakockica?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1598866594230-a7c12756260f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8Mnx8c3BhZ2hldHRpJTIwYm9sb2duZXNlfGVufDF8MHx8fDE3OTgyNTQyNDl8MA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'macarrao-a-bolonhesa': {
    author: 'Homescreenify (@homescreenify)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@homescreenify?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1622973536968-3ead9e780960?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8MXx8c3BhZ2hldHRpJTIwYm9sb2duZXNlfGVufDF8MHx8fDE3OTgyNTQyNDl8MA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'macarrao-ao-molho-branco': {
    author: 'engin akyurt (@enginakyurt)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@enginakyurt?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8MXx8ZmV0dHVjY2luZSUyMGFsZnJlZG98ZW58MXwwfHx8MTc5ODI1NDI1Mnww&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'carne-moida-refogada': {
    author: 'Shelby Cohron (@scohron)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@scohron?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1618670708018-33fd57846013?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8OHx8Z3JvdW5kJTIwYmVlZiUyMHNraWxsZXR8ZW58MXwwfHx8MTc5ODI1NDIyNXww&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'bife-acebolado': {
    author: 'CHUTTERSNAP (@chuttersnap)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@chuttersnap?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1624234763734-c9629a2777c1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8Mnx8c3RlYWslMjB3aXRoJTIwb25pb25zfGVufDF8MHx8fDE3OTgyNTQyMTd8MA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'carne-de-panela': {
    author: 'Holly Spangler (@h_spangler)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@h_spangler?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1664339030060-191ccb53b5d2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8MXx8cG90JTIwcm9hc3QlMjBiZWVmJTIwY2Fycm90cyUyMHBvdGF0b2VzfGVufDF8MHx8fDE3OTgyNTQyMjR8MA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'carne-assada': {
    author: 'Hailey Tong (@haileytong)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@haileytong?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1735190093633-5375b5563c35?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8M3x8cm9hc3QlMjBiZWVmJTIwc2xpY2VkfGVufDF8MHx8fDE3OTgyNTQyMjF8MA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'frango-grelhado': {
    author: 'Elena Leya (@foodistika)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@foodistika?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1670398564097-0762e1b30b3a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8MXx8Z3JpbGxlZCUyMGNoaWNrZW4lMjBicmVhc3R8ZW58MXwwfHx8MTc5ODI1NDI0NHww&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'frango-assado': {
    author: 'Dr Muhammad Amer (@drxyz)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@drxyz?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1652545296821-09a023a9fd08?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8MXx8cm9hc3RlZCUyMGNoaWNrZW4lMjBwaWVjZXN8ZW58MXwwfHx8MTc5ODI1NDI0MXww&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'frango-a-milanesa': {
    author: 'Edward Howell (@edwardhowellphotography)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@edwardhowellphotography?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1595936126366-6e85b4812ca2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8OHx8YnJlYWRlZCUyMGNoaWNrZW4lMjBjdXRsZXR8ZW58MXwwfHx8MTc5ODI1NDIzOHww&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'peixe-grelhado': {
    author: 'Facundo Luca (@faculuca93)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@faculuca93?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1792460238556-62da14e460d2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8MXx8Z3JpbGxlZCUyMGZpc2glMjBmaWxsZXQlMjBwbGF0ZXxlbnwxfDB8fHwxNzk4MjU0MjYxfDA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'peixe-frito': {
    author: 'Iker Merodio (@ikermerodio)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@ikermerodio?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1786997089873-e4c02377bd3d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8NHx8ZnJpZWQlMjBmaXNoJTIwZmlsbGV0fGVufDF8MHx8fDE3OTgyNTQzMTN8MA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'peixe-ensopado': {
    author: 'muffinn from Worcester, UK',
    license: 'CC BY 2.0',
    url: 'https://commons.wikimedia.org/wiki/File:Ann%27s_Caldeirada_De_Peixe_-_Portuguese_Fish_Stew_(24922235061).jpg',
  },
  galinhada: {
    author: 'Pablo Arroyo (@pablogamedev)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@pablogamedev?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1714383611437-485d97141913?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8NHx8Y2hpY2tlbiUyMHllbGxvdyUyMHJpY2UlMjBwYW58ZW58MXwwfHx8MTc5ODI1NDI0N3ww&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'frango-xadrez': {
    author: 'Karolina Kołodziejczak (@rabbit_in_blue)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@rabbit_in_blue?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1605704922285-e82455dba38b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8MXx8a3VuZyUyMHBhbyUyMGNoaWNrZW58ZW58MXwwfHx8MTc5ODI1NDI0NXww&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'carne-com-mandioca': {
    author: 'Emerson Pardo',
    license: 'CC BY 2.0',
    url: 'https://commons.wikimedia.org/wiki/File:Vaca_atolada_(6413068449).jpg',
  },
  'almondegas-ao-molho': {
    author: 'Kris Tian (@kris_tian)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@kris_tian?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1768187067375-4cd5a79fec41?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8NHx8bWVhdGJhbGxzJTIwdG9tYXRvJTIwc2F1Y2V8ZW58MXwwfHx8MTc5ODI1NDIwOHww&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'chili-de-carne': {
    author: 'Svitlana (@kekse_und_ich)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@kekse_und_ich?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1658308766948-01c85ade2737?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8MXx8Y2hpbGklMjBjb24lMjBjYXJuZXxlbnwxfDB8fHwxNzk4MjU0MjI3fDA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'curry-de-grao-de-bico': {
    author: 'Daniela (@daniela_curly)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@daniela_curly?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1582576163090-09d3b6f8a969?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8MXx8Y2hpY2twZWElMjBjdXJyeXxlbnwxfDB8fHwxNzk4MjU0MjMyfDA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'panqueca-de-banana-e-aveia': {
    author: 'Eiliv Aceron (@shootdelicious)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@shootdelicious?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1606149186228-4e5ac94a742e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8M3x8YmFuYW5hJTIwcGFuY2FrZXN8ZW58MXwwfHx8MTc5ODI1NDMwOHww&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'ovos-mexidos': {
    author: 'amirali mirhashemian (@amir_v_ali)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@amir_v_ali?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1563690449029-d6e1b8d6003d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8Mnx8c2NyYW1ibGVkJTIwZWdncyUyMHRvYXN0fGVufDF8MHx8fDE3OTgyNTQyNTh8MA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'mingau-de-aveia': {
    author: 'Yente Van Eynde (@yente95)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@yente95?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1598259298632-e785684cfa90?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8Nnx8b2F0bWVhbCUyMHBvcnJpZGdlJTIwYm93bHxlbnwxfDB8fHwxNzk4MjU0MjU0fDA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'torrada-com-abacate-e-ovo': {
    author: 'David B Townsend (@dbtownsend)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@dbtownsend?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1613769049987-b31b641f25b1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8MXx8YXZvY2FkbyUyMHRvYXN0JTIwZWdnfGVufDF8MHx8fDE3OTgyNTQzMDl8MA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'iogurte-com-frutas': {
    author: 'Klara Fulinova (@klarafulinova)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@klarafulinova?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1588068403046-169c80c69938?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8NHx8eW9ndXJ0JTIwd2l0aCUyMGZydWl0JTIwYm93bHxlbnwxfDB8fHwxNzk4MjU0MjQ4fDA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'bolo-de-fuba': {
    author: 'Nathalie Jolie (@visucy)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@visucy?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1521398359471-8997fbaa9406?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8NHx8YnVuZHQlMjBjYWtlJTIwY29ybm1lYWx8ZW58MXwwfHx8MTc5ODI1NDIxOXww&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'omelete-de-legumes': {
    author: 'Caroline Vass (@bonbonrebel)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@bonbonrebel?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1668283653825-37b80f055b05?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8M3x8dmVnZXRhYmxlJTIwb21lbGV0dGV8ZW58MXwwfHx8MTc5ODI1NDI1N3ww&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'sopa-de-legumes': {
    author: 'Elena Leya (@foodistika)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@foodistika?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1643786661490-966f1877effa?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8M3x8dmVnZXRhYmxlJTIwc291cHxlbnwxfDB8fHwxNzk4MjU0MjY0fDA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'creme-de-abobora': {
    author: 'Elena Leya (@foodistika)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@foodistika?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1666083580269-6f409e1765d8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8Nnx8cHVtcGtpbiUyMHNvdXB8ZW58MXwwfHx8MTc5ODI1NDIzMHww&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'salmao-com-aspargos': {
    author: 'Tim Bish (@tjsocoz)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@tjsocoz?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1573691843386-8b311aefa811?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8Nnx8YmFrZWQlMjBzYWxtb24lMjBsZW1vbnxlbnwxfDB8fHwxNzk4MjU0MjYzfDA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'bisteca-com-couve': {
    author: 'Romerito Pontes from São Carlos',
    license: 'CC BY 2.0',
    url: 'https://commons.wikimedia.org/wiki/File:(2014-11-22)_Braseiro_Santo_Ant%C3%B4nio_-_S%C3%A3o_Carlos_-_Porco_na_lata_com_batatonese_Romerito_Pontes_(15250325433).jpg',
  },
  'carne-moida-com-legumes': {
    author: 'Jacques Bopp (@jacquesbopp)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@jacquesbopp?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1573409157829-fc549dc70bc3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8Mnx8c2F1c2FnZSUyMHJpY2UlMjBiZWFucyUyMHBsYXRlfGVufDF8MHx8fDE3OTgyNTQ3NjV8MA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'salmao-grelhado': {
    author: 'Orkun Orcan (@orkunorcan)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@orkunorcan?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1676300185165-3f543c1fcb72?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8NHx8Z3JpbGxlZCUyMGZpc2glMjBmaWxsZXQlMjBwbGF0ZXxlbnwxfDB8fHwxNzk4MjU0MjYxfDA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'salmao-assado': {
    author: 'Jonathan Cooper (@theshuttervision)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@theshuttervision?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1617146629059-0814c2d61b41?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8MXx8YmFrZWQlMjBzYWxtb24lMjBsZW1vbnxlbnwxfDB8fHwxNzk4MjU0MjYzfDA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'frango-desfiado': {
    author: 'Alabama Extension',
    license: 'CC0',
    url: 'https://commons.wikimedia.org/wiki/File:Cooked,_Shredded_Chicken_in_Bowl.jpg',
  },
  'frango-ensopado': {
    author: 'Rangan Datta Wiki',
    license: 'CC BY-SA 4.0',
    url: 'https://commons.wikimedia.org/wiki/File:Chicken_stew_with_bread.jpg',
  },
  'prato-de-carne-moida': {
    author: 'Cary Bass',
    license: 'CC BY-SA 3.0',
    url: 'https://commons.wikimedia.org/wiki/File:Picadillo_and_rice.jpg',
  },
  'escondidinho-de-carne': {
    author: 'The Fry Family Food Co. (@fryfamilyfoodco)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@fryfamilyfoodco?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1696935257293-9ec4f03074a1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8MXx8c2hlcGhlcmRzJTIwcGllfGVufDF8MHx8fDE3OTgyNTQyMzN8MA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'estrogonofe-de-frango': {
    author: 'Yu Hosoi (@yu_grino)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@yu_grino?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1662114807772-e108b0c526fb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8Nnx8Y2hpY2tlbiUyMHN0cm9nYW5vZmYlMjBtdXNocm9vbXMlMjByaWNlfGVufDF8MHx8fDE3OTgyNTQyMzR8MA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'moqueca-de-peixe': {
    author: 'Lampos Aritonang (@lamposaritonang)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@lamposaritonang?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1626508035297-0cd27c397d67?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8NHx8ZmlzaCUyMHN0ZXclMjB0b21hdG98ZW58MXwwfHx8MTc5ODI1NDI1Nnww&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'feijoada-simples': {
    author: 'KQuhen',
    license: 'CC BY-SA 4.0',
    url: 'https://commons.wikimedia.org/wiki/File:JICA_Yokohama_Port_Terrace_Cafe_feijoada_02.jpg',
  },
  'frango-a-parmegiana': {
    author: 'Clark Douglas (@clark_douglas)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@clark_douglas?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1632778149955-e80f8ceca2e8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8MXx8Y2hpY2tlbiUyMHBhcm1lc2FufGVufDF8MHx8fDE3OTgyNTQyMzl8MA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'costela-assada': {
    author: 'Simply Meat Smoking (@simplymeatsmoking)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@simplymeatsmoking?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1629600928749-31db73b70a28?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8N3x8cm9hc3RlZCUyMGJlZWYlMjByaWJzfGVufDF8MHx8fDE3OTgyNTQyMjh8MA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'x-bacon': {
    author: 'Fidel Fernando (@fifernando)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@fifernando?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1575980726530-4e673bfa0ad8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8OHx8YmFjb24lMjBjaGVlc2VidXJnZXJ8ZW58MXwwfHx8MTc5ODI1NDMxMXww&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'batata-frita': {
    author: 'Pixzolo Photography (@pixzolo)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@pixzolo?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1518013431117-eb1465fa5752?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8Mnx8ZnJlbmNoJTIwZnJpZXN8ZW58MXwwfHx8MTc5ODI1NDIxNnww&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'batata-esmagada': {
    author: 'Alpha Perspective (@alphaperspective)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@alphaperspective?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1777229987480-d19f32acc68f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8Mnx8c21hc2hlZCUyMHBvdGF0b2VzJTIwcm9hc3RlZHxlbnwxfDB8fHwxNzk4MjU0MjE0fDA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'prato-de-linguica': {
    author: 'Emerson Pardo',
    license: 'CC BY 2.0',
    url: 'https://commons.wikimedia.org/wiki/File:Tutu_%C3%A0_Mineira_(7080706387).jpg',
  },
  'panqueca-sem-leite': {
    author: 'nikldn (@nikldn)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@nikldn?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1528207776546-365bb710ee93?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8MXx8cGFuY2FrZXMlMjBzdGFjayUyMGJlcnJpZXN8ZW58MXwwfHx8MTc5ODI1NDMxNHww&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'macarrao-com-carne-moida': {
    author: 'Zayed Ahmed Zadu (@zayed_ahmed_zadu)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@zayed_ahmed_zadu?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1761545832779-bc0b4290fc5e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8N3x8c3BhZ2hldHRpJTIwYm9sb2duZXNlfGVufDF8MHx8fDE3OTgyNTQyNDl8MA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'tilapia-no-papel': {
    author: 'stu_spivack',
    license: 'CC BY-SA 2.0',
    url: 'https://commons.wikimedia.org/wiki/File:Halibut_en_papillote.jpg',
  },
  'linguica-frita': {
    author: 'Rachel Clark (@rachedda)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@rachedda?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1551135020-39e4ca508d9b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8MXx8ZnJpZWQlMjBzYXVzYWdlcyUyMHBhbnxlbnwxfDB8fHwxNzk4MjUzNDAxfDA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'batata-chips': {
    author: 'Mayu Yamamura (@nhew)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@nhew?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1596270426098-f62225cb9dd0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8NXx8aG9tZW1hZGUlMjBwb3RhdG8lMjBjaGlwcyUyMGJvd2x8ZW58MXwwfHx8MTc5ODI1MzQwNHww&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'peixe-assado': {
    author: 'Hanxiao Xu (@hanxiaoyaaaaa)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@hanxiaoyaaaaa?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1598577103844-cdba3b2bf259?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8N3x8YmFrZWQlMjB3aGl0ZSUyMGZpc2glMjB2ZWdldGFibGVzfGVufDF8MHx8fDE3OTgyNTM0MDh8MA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'prato-de-bife': {
    author: "César O'neill (@cesaroneill)",
    license: 'Unsplash',
    url: 'https://unsplash.com/@cesaroneill?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1786052599586-344b949de861?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8MXx8c3RlYWslMjByaWNlJTIwYmVhbnMlMjBwbGF0ZXxlbnwxfDB8fHwxNzk4MjUzNDExfDA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'prato-de-frango': {
    author: 'joe boshra (@joestudios)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@joestudios?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1762631383628-77f92d18b184?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8NXx8Z3JpbGxlZCUyMGNoaWNrZW4lMjBicmVhc3QlMjByaWNlJTIwYmVhbnN8ZW58MXwwfHx8MTc5ODI1MzUwNXww&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'prato-de-carne-de-panela': {
    author: 'Jacques Bopp (@jacquesbopp)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@jacquesbopp?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1573403707391-3612fb5e1f38?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8MXx8YmVlZiUyMHN0ZXclMjB3aXRoJTIwcmljZXxlbnwxfDB8fHwxNzk4MjUzNDE2fDA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'prato-de-bisteca': {
    author: 'Hiang Kanjinna (@hiangg)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@hiangg?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1580288020976-854d44d4c54f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8M3x8cG9yayUyMGNob3AlMjBwbGF0ZXxlbnwxfDB8fHwxNzk4MjUzNDE4fDA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'prato-de-tilapia': {
    author: 'Andreas Conrad (FontRowSociety_net) (@frontrowsociety_net)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@frontrowsociety_net?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1798110478557-ac141f306e3a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8NXx8YmFrZWQlMjB3aGl0ZSUyMGZpc2glMjB2ZWdldGFibGVzfGVufDF8MHx8fDE3OTgyNTM0MDh8MA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'prato-de-salmao': {
    author: 'Camara Negra (@camaranegra)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@camaranegra?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1675209705883-7aec595f5aa8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8M3x8c2FsbW9uJTIwcmljZSUyMHZlZ2V0YWJsZXMlMjBwbGF0ZXxlbnwxfDB8fHwxNzk4MjUzNDI1fDA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'prato-de-omelete': {
    author: 'Gennady Zakharin (@gennady107)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@gennady107?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1742162813931-000a4fdb43d0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8NHx8b21lbGV0dGUlMjBzYWxhZCUyMHBsYXRlfGVufDF8MHx8fDE3OTgyNTM0Mjd8MA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'frango-com-pure': {
    author: 'Jacques Bopp (@jacquesbopp)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@jacquesbopp?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1573403707436-5b2b5fbe8cbf?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8Mnx8Y2hpY2tlbiUyMG1hc2hlZCUyMHBvdGF0b2VzJTIwY2Fycm90c3xlbnwxfDB8fHwxNzk4MjUzNDMyfDA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'salmao-com-abobora': {
    author: 'Ben Libby (@blibbs86)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@blibbs86?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1627856996702-3e5d9e5d1173?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8NXx8Y2hpY2tlbiUyMGJyb2Njb2xpJTIwc3dlZXQlMjBwb3RhdG8lMjBtZWFsJTIwcHJlcHxlbnwxfDB8fHwxNzk4MjUzNTAwfDA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'penne-com-frango-e-brocolis': {
    author: 'Nadiia Ganzhyi (@nadiiag)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@nadiiag?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1638890763825-e20495f6b819?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8MXx8cGVubmUlMjBjaGlja2VuJTIwYnJvY2NvbGl8ZW58MXwwfHx8MTc5ODI1MzQ0N3ww&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'lombo-com-abacaxi': {
    author: 'Josiah Nicklas (@josteve316)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@josteve316?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1717294978962-2042a2ece75e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8MXx8cm9hc3QlMjBwb3JrJTIwcGluZWFwcGxlfGVufDF8MHx8fDE3OTgyNTM0NTB8MA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'tapioca-com-queijo': {
    author: 'igor constantino (@igoorconstantino)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@igoorconstantino?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1676515231566-eb804ac487c1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8M3x8dGFwaW9jYSUyMGJyYXppbGlhbiUyMGZvb2R8ZW58MXwwfHx8MTc5ODI1MzUwOXww&ixlib=rb-4.1.0&q=80&w=1080',
  },
  'arroz-cremoso': {
    author: 'Luna Hu (@hyue)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@hyue?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1682428617976-f25633ed8469?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3wxMTc1MzQ4fDB8MXxzZWFyY2h8NXx8Y2hpY2tlbiUyMHJpc290dG8lMjBjcmVhbXl8ZW58MXwwfHx8MTc5ODI1MzU2NXww&ixlib=rb-4.1.0&q=80&w=1080',
  },
  canja: {
    author: 'Louis Hansel (@louishansel)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@louishansel?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1584972922016-912db9f3df22?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  },
  'salada-de-grao-de-bico-com-atum': {
    author: 'Imad 786 (@imad8321)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@imad8321?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1688923130941-889a41f4439c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  },
  'lentilha-com-linguica': {
    author: 'Allen Rad (@allenrad)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@allenrad?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1718471342800-a4dbed1b6a57?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  },
  'carne-moida-com-pure': {
    author: 'The Fry Family Food Co. (@fryfamilyfoodco)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@fryfamilyfoodco?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1696935257293-9ec4f03074a1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  },
  'frango-com-batata-doce': {
    author: 'MealPro (@mealpro)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@mealpro?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1700956026134-107cfb1cc7b1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  },
  'prato-de-frango-desfiado': {
    author: 'Gennady Zakharin (@gennady107)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@gennady107?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1733102964513-7e28f7cf213b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  },
  'tapioca-com-ovo': {
    author: 'igor constantino (@igoorconstantino)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@igoorconstantino?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1676515231566-eb804ac487c1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  },
  'frango-ao-molho-de-tomate': {
    author: 'rakhmat suwandi (@rakhmatsuwandi)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@rakhmatsuwandi?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1599354607448-8ad6e92b027a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  },
  'frango-ao-molho-de-mostarda': {
    author: 'Tommaso Ubezio (@tommasoubezio)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@tommasoubezio?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1750943082020-4969b2a63084?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  },
  'frango-acebolado': {
    author: 'Tomoyo S (@lifetofood)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@lifetofood?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1609183480237-ccbb2d7c5772?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  },
  'macarrao-rapido-com-carne-moida': {
    author: 'Sofia Ciravegna (@sociravegna)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@sociravegna?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1673442635965-34f1b36d8944?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  },
  'macarrao-com-atum': {
    author: 'Jas Rolyn (@jasrolyn)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@jasrolyn?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1695742434600-e0f59629d2bb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  },
  'macarrao-com-bacon': {
    author: 'Thomas Antonio (@thomasantonio_art)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@thomasantonio_art?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1669283709393-c0ed0521fa89?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  },
  'macarrao-com-frango-desfiado': {
    author: 'Gerard Richard (@gerardtrichard)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@gerardtrichard?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1651012833081-495a627c6ceb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  },
  'macarrao-com-peixe': {
    author: 'Markus Winkler (@markuswinkler)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@markuswinkler?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1751022910692-d0a1c3198d52?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  },
  'peixe-com-tomate': {
    author: 'David B Townsend (@dbtownsend)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@dbtownsend?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1785800930168-2aab343af264?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  },
  'wrap-de-frango': {
    author: 'Max Griss (@grissphoto)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@grissphoto?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  },
  'wrap-de-atum': {
    author: 'Wallace Fonseca (@waally)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@waally?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1720672284716-cb8670653660?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  },
  'linguica-com-vinagrete': {
    author: 'Mikey Frost (@frostyfilmsandphoto)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@frostyfilmsandphoto?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1662478839946-dd6029294a17?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  },
  'frango-ao-limao-com-couve': {
    author: 'James Frewin (@jamesfrewin)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@jamesfrewin?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1579619002916-88cd4c81a70c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  },
  'carne-moida-com-arroz-e-ovo': {
    author: 'Vicky Ng (@vickyng)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@vickyng?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1627308595186-e6bb36712645?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  },
  'frango-desfiado-com-arroz-e-cenoura': {
    author: 'Imad 786 (@imad8321)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@imad8321?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1742599361498-79824d24e355?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  },
  'arroz-com-atum': {
    author: 'Anna Jakutajc-Wojtalik (@annajakwoj)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@annajakwoj?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1710106687517-7645c88fe71a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  },
  'iscas-de-frango-com-brocolis': {
    author: 'mohanad karawanchy (@flash_studio)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@flash_studio?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1670165088604-5a39f5c1be51?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  },
  'arroz-mexido-com-frango': {
    author: 'krizphoto (@krizphoto)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@krizphoto?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1603133872878-684f208fb84b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  },
  'frango-grelhado-com-milho': {
    author: 'Bayu Syaits (@bayusyaits)',
    license: 'Unsplash',
    url: 'https://unsplash.com/@bayusyaits?utm_source=compras_da_semana&utm_medium=referral',
    photo:
      'https://images.unsplash.com/photo-1788227382148-cb8501f2591c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
  },
}
