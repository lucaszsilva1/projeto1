# Entendendo o Projeto 1 — Do Zero ao Banco de Dados

> **Método de estudo:** Cada seção apresenta o conceito simples, depois aprofunda, depois te desafia com uma pergunta. Responda mentalmente antes de continuar — isso fixa o aprendizado.

---

## 1. O que esse projeto faz? (versão simples)

Imagine que você quer guardar fotos no computador de forma organizada: você cria **pastas** (álbuns), coloca **fotos** dentro, e cada pasta pertence a um **usuário**. Esse projeto faz exatamente isso — só que no banco de dados, e via código.

**Três coisas que o projeto sabe fazer com cada entidade:**
- Guardar (inserir)
- Encontrar (buscar)
- Apagar (deletar)

> 💡 **Pergunta de fixação:** Por que precisamos de um banco de dados em vez de só guardar em arquivos `.txt`? Pense por 10 segundos antes de continuar.

**Resposta:** Bancos de dados permitem buscar, filtrar e organizar dados com muito mais eficiência. Encontrar todas as fotos com a tag "SP" em um `.txt` com 10.000 fotos seria lento e trabalhoso.

---

## 2. O que é o MongoDB? (versão Feynman)

MongoDB é como uma **coleção de caixas**. Cada caixa é um documento (um objeto JavaScript). Você não precisa definir a forma da caixa antes — coloca o que quiser dentro.

```
Banco de dados: google_fotos
│
├── Coleção: usuarios
│   └── { nome: "Ana", email: "ana@email.com" }
│
├── Coleção: albuns
│   └── { nome: "Viagem SP", idUsuario: "..." }
│
└── Coleção: fotos
    └── { nome: "parque.jpg", tags: ["parque", "SP"] }
```

Isso é diferente do SQL (MySQL, Postgres), onde você precisa criar a tabela com colunas fixas antes de inserir qualquer dado.

> 💡 **Pergunta de fixação:** O que é uma "coleção" no MongoDB? Como ela se compara a uma tabela no SQL?

---

## 3. Por que o Docker? (versão Feynman)

Sem Docker, você instalaria o MongoDB na sua máquina. O problema: na máquina do professor, a versão pode ser diferente, o caminho de instalação pode ser outro, e o projeto quebra.

Com Docker, o banco roda dentro de uma **caixa isolada** (container). Essa caixa é idêntica em qualquer máquina. É como enviar o projeto com o banco de dados dentro de uma mala — o professor abre a mala e está tudo pronto.

```
Sua máquina (WSL Ubuntu)
└── Docker
    └── Container: mongodb
        └── MongoDB rodando na porta 27017
```

O arquivo `docker-compose.yml` descreve como montar essa mala. O comando `docker compose up -d` abre ela.

> 💡 **Pergunta de fixação:** O que acontece com os dados do banco quando o container é reiniciado? (Dica: olhe o campo `volumes` no docker-compose.yml)

**Resposta:** Os dados são preservados. O `volume` mapeia a pasta de dados do container para o sistema de arquivos do Docker Host — mesmo que o container reinicie, os dados ficam.

---

## 4. Como o Node.js conversa com o MongoDB?

Através do **driver oficial** (`npm install mongodb`). O driver é o "tradutor" entre o JavaScript e o banco.

Sem driver → o Node não sabe como falar com o MongoDB.
Com driver → você escreve JS normal e ele converte para comandos do banco.

```
Seu código JS
  → driver mongodb
    → MongoDB (container Docker)
      → retorna os dados
    ← driver converte para objeto JS
  ← você usa o resultado
```

### O arquivo `db.js` — entendendo cada parte

```js
let cliente = null  // guarda a conexão aberta
```
Por que isso? Abrir uma conexão com o banco tem custo. Guardamos o cliente para reutilizar a mesma conexão em vez de abrir uma nova a cada operação.

```js
if (!cliente) {
  cliente = new MongoClient(URL_BANCO)
  await cliente.connect()
}
return cliente.db(NOME_BANCO)
```
"Se já existe uma conexão aberta, use ela. Se não, cria uma nova."

> 💡 **Pergunta de fixação:** O que é `await` na linha `await cliente.connect()`? Por que ele é necessário?

**Resposta:** `await` pausa a execução até que a conexão seja estabelecida. Sem ele, o código continuaria antes do banco estar pronto, causando erros.

---

## 5. Tratamento de erros — por que isso importa?

Imagine que o banco está desligado e alguém tenta criar uma foto. Sem tratamento de erro, o programa trava e o usuário não sabe o que aconteceu. Com tratamento, o erro é registrado em arquivo e uma mensagem clara é exibida.

### O fluxo de erro no projeto

```
Foto.criar() tenta conectar
  └── db.conectar() falha (banco desligado)
      └── catch captura o erro
          └── registrarErro() grava no errors.log
          └── throw repassa o erro
      └── Foto.criar() recebe o erro
          └── registrarErro() grava novamente com contexto de Foto
          └── throw repassa para o index.js
      └── index.js exibe a mensagem
```

### O arquivo `logger.js` — linha por linha

```js
function registrarErro(onde, erro) {
  const entrada = JSON.stringify({
    quando: new Date().toISOString(),  // quando aconteceu
    onde,                              // em qual função
    mensagem: erro.message             // o que aconteceu
  })
  fs.appendFileSync('errors.log', entrada + '\n')
}
```

`appendFileSync` adiciona uma linha ao final do arquivo sem apagar o que já estava lá. Cada erro vira uma linha JSON no `errors.log`.

> 💡 **Pergunta de fixação:** Por que usamos `throw erro` depois de `registrarErro()`? Por que não apenas registrar e seguir em frente?

**Resposta:** Porque quem chamou a função precisa saber que algo deu errado para parar de executar. Se não "relançarmos" o erro, o código continua como se tivesse funcionado.

---

## 6. Os Models — a lógica de cada entidade

Cada arquivo em `models/` é responsável por uma coleção no banco. O padrão é sempre o mesmo:

```
1. Valida os campos obrigatórios
2. Conecta no banco
3. Executa a operação
4. Se der erro: registra e relança
```

### Por que separar em models?

Porque o `index.js` não precisa saber como uma foto é salva. Ele só chama `Foto.criar(...)` e recebe o resultado. Se amanhã você mudar o banco de MongoDB para outro, só muda o `model` — o resto do código não sabe nem que houve mudança.

Isso se chama **separação de responsabilidades** — cada arquivo tem um único trabalho.

> 💡 **Pergunta de fixação:** Explique com suas palavras: se um amigo te perguntar "o que faz o arquivo Album.js?", o que você diria?

---

## 7. Resumo do projeto em um parágrafo

O projeto cria uma biblioteca de funções para guardar e buscar fotos em álbuns. O banco de dados é o MongoDB, rodando dentro do Docker para funcionar igual em qualquer máquina. O Node.js conversa com o banco pelo driver oficial. Cada entidade (Usuário, Álbum, Foto) tem seu próprio arquivo com funções de criar, buscar e deletar. Todos os erros são capturados, gravados em arquivo de log e repassados para que o programa saiba que algo deu errado.

---

## 8. Checklist de entendimento

Antes de entregar, confirme que você consegue responder:

- [ ] O que faz o `docker compose up -d`?
- [ ] Por que guardamos `cliente` em uma variável fora da função `conectar()`?
- [ ] O que acontece se eu chamar `Foto.criar('', '', null)`?
- [ ] Onde o erro é gravado e em que formato?
- [ ] Por que temos 3 arquivos separados em `models/` em vez de tudo no `index.js`?
- [ ] O que é `new ObjectId(id)` e por que é necessário?

---

*Documentação gerada para o Projeto 1 — EC48B-C71 Programação Web Back-End*
