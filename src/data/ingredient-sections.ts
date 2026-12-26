export const SECTIONS = [
  { value: 'HORTIFRUTI', label: 'Hortifruti' },
  { value: 'CARNES', label: 'Carnes' },
  { value: 'PEIXES', label: 'Peixes' },
  { value: 'FRIOS', label: 'Frios e laticínios' },
  { value: 'MERCEARIA', label: 'Mercearia' },
  { value: 'BEBIDAS', label: 'Bebidas' },
  { value: 'CONGELADOS', label: 'Congelados' },
  { value: 'DOCES', label: 'Doces e salgadinhos' },
  { value: 'OUTROS', label: 'Outros' },
] as const

export type Section = (typeof SECTIONS)[number]['value']

const KEYS: Partial<Record<Section, string>> = {
  HORTIFRUTI:
    'tomate tomate-cereja cebola cebola-roxa alho cenoura batata batata-doce limao ' +
    'limao-siciliano ovo brocolis couve-flor repolho alface espinafre couve rucula ' +
    'acelga pepino abobrinha berinjela abobora pimentao-vermelho pimentao-verde ' +
    'pimentao-amarelo pimenta vagem beterraba rabanete aipo alho-poro aspargo ' +
    'couve-bruxelas quiabo mandioca inhame cogumelo gengibre salsa coentro cebolinha ' +
    'manjericao hortela alecrim tomilho banana maca laranja abacate manga abacaxi ' +
    'morango uva melancia pera pessego mirtilo framboesa coco ' +
    'chuchu maracuja mamao goiaba kiwi melao tangerina ameixa cereja ' +
    'caqui jilo maxixe mandioquinha agriao almeirao escarola nabo cara ' +
    'cheiro-verde ' +
    'ovo-codorna',
  CARNES:
    'frango sobrecoxa coxa frango-inteiro carne carne-moida bife costela porco ' +
    'costeleta-porco bacon linguica cordeiro ' +
    'picanha maminha fraldinha cupim musculo figado asa coracao peru ' +
    'hamburguer ' +
    'coxao-duro lagarto paleta carne-seca costelinha ' +
    'moela rabada pe-porco paio torresmo frango-passarinho ' +
    'mocoto bucho orelha-porco chuleta paleta-suina chester ' +
    'fiambre',
  PEIXES:
    'peixe tilapia salmao atum camarao lula polvo sardinha bacalhau merluza pescada cacao ' +
    'panga ' +
    'kani',
  FRIOS:
    'presunto leite manteiga mussarela parmesao queijo iogurte creme-de-leite requeijao ' +
    'queijo-minas ricota tofu ' +
    'salsicha mortadela peito-de-peru salame cream-cheese provolone margarina ' +
    'apresuntado leite-fermentado bebida-lactea iogurte-grego chantilly cheddar gorgonzola queijo-coalho ' +
    'brie gouda cottage coalhada petit-suisse sobremesa-lactea ' +
    'creme-vegetal ' +
    'nata gordura-vegetal',
  MERCEARIA:
    'milho ervilha pimenta-do-reino louro oregano arroz feijao feijao-preto macarrao ' +
    'penne grao-de-bico lentilha aveia farinha farinha-milho amido acucar acucar-mascavo ' +
    'sal azeite oleo vinagre mel pao pao-hamburguer pao-frances canela paprica cominho curcuma ' +
    'noz-moscada amendoa nozes castanha amendoim gergelim chia azeitona azeitona-verde ' +
    'extrato fermento shoyu maionese mostarda leite-de-coco arroz-integral molho-tomate ' +
    'farinha-rosca farinha-arroz farinha-mandioca tapioca milho-pipoca palmito macarrao-instantaneo ' +
    'cafe leite-condensado leite-em-po doce-de-leite achocolatado cacau chocolate-em-po ketchup polvilho biscoito ' +
    'torrada granola flocao feijao-branco feijao-fradinho soja gelatina geleia fermento-biologico ' +
    'caldo-galinha caldo-carne creme-cebola molho-ingles curry colorau passas quinoa linhaca ' +
    'tamara batata-palha farofa tortilha lasanha nhoque oleo-coco ' +
    'leite-vegetal pao-integral bisnaguinha bolo-pronto mistura-bolo cereal-matinal barra-cereal adocante cappuccino barbecue molho-pimenta caldo-legumes alcaparra canjica oleo-girassol oleo-milho dende sopa damasco feijao-vermelho pate mix-castanhas castanha-para ' +
    'ravioli capeletti talharim macarrao-integral pastel-massa pizza-massa ' +
    'arroz-parboilizado arroz-arboreo arroz-japones trigo-integral trigo-quibe semolina ' +
    'sagu canjiquinha farinha-lactea cereal-infantil papinha tempero-completo ' +
    'sazon lemon-pepper chimichurri ervas-finas alho-po cebola-po ' +
    'cravo erva-doce baunilha bicarbonato sal-grosso glutamato ' +
    'molho-branco molho-madeira pesto molho-salada molho-tare molho-yakissoba ' +
    'molho-alho balsamico oleo-gergelim oleo-canola tahine picles ' +
    'pepino-conserva chucrute tomate-seco frutas-calda ameixa-seca semente-girassol ' +
    'pasta-amendoim maisena rosquinha biscoito-polvilho ' +
    'banha cuscuz-marroquino polenta farelo-aveia farelo-trigo germen-trigo ' +
    'farinha-amendoas farinha-coco fecula-batata pure-batata curau pao-leite ' +
    'nori wasabi hondashi molho-teriyaki mostarda-mel amaciante-carne ' +
    'cebola-frita alho-frito pimenta-biquinho mini-milho anis-estrelado leite-po-composto ' +
    'whey barra-proteina musli frutas-cristalizadas xilitol acucar-coco ' +
    'melado biscoito-arroz cookies sequilho amendoim-japones',
  BEBIDAS:
    'agua refrigerante suco cerveja vinho cha ' +
    'agua-coco agua-tonica isotonico energetico refresco vodka gin ' +
    'erva-mate sidra espumante whisky rum cachaca ' +
    'licor ' +
    'vermute conhaque tequila saque campari coquetel ' +
    'ice chopp groselha nectar',
  CONGELADOS:
    'sorvete pizza-congelada pao-de-queijo nuggets ' +
    'steak pao-alho polpa acai batata-congelada seleta ' +
    'almondega quibe brocolis-congelado frutas-congeladas picole ' +
    'waffle yakissoba-congelado hot-pocket empadao anel-cebola guioza ' +
    'acerola amora',
  DOCES:
    'chocolate nutella salgadinho bolacha-recheada bala pipoca-microondas ' +
    'wafer goiabada bombom pudim ' +
    'casquinha cobertura granulado chocolate-branco pacoca pe-de-moleque ' +
    'cocada marshmallow chiclete pirulito panetone ' +
    'pao-mel torrone maria-mole suspiro bananada doce-abobora ' +
    'marmelada rapadura cereja-calda trufa alfajor ovo-pascoa',
}

export const SECTION_OF = new Map(
  Object.entries(KEYS).flatMap(([section, keys]) =>
    keys.split(' ').map((key): [string, Section] => [key, section as Section]),
  ),
)
