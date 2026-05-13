# Resultados — Projeto 1

> Execução validada em 2026-05-14 | Node.js v24.14.0 | Docker 29.1.3 | MongoDB (driver oficial v6)

---

## O que foi feito

O projeto implementa um sistema de armazenamento de fotos inspirado no Google Fotos, usando Node.js com o driver nativo do MongoDB e Docker para o banco de dados.

### Arquivos criados/organizados

```
projeto1/
├── models/
│   ├── Usuario.js   — CRUD de usuários
│   ├── Album.js     — CRUD de álbuns vinculados a usuários
│   └── Foto.js      — CRUD de fotos com tags, vinculadas a álbuns
├── docs/
│   ├── explicacao.md   — documentação conceitual do projeto
│   └── resultados.md   — este arquivo
├── db.js              — gerencia a conexão com o MongoDB
├── logger.js          — grava erros em errors.log (formato JSON)
├── index.js           — orquestra a execução completa
├── docker-compose.yml — define o container mongodb na porta 27017
└── package.json       — declara a dependência do driver mongodb
```

---

## Pré-requisitos verificados

| Ferramenta | Versão |
|-----------|--------|
| Docker    | 29.1.3 |
| Node.js   | v24.14.0 |
| npm       | 11.9.0 |

---

## Container Docker

```
docker compose up -d
docker ps
```

Saída:
```
CONTAINER ID   IMAGE          STATUS       PORTS                      NAMES
856ca2f2a87a   mongo:latest   Up 2 hours   0.0.0.0:27017->27017/tcp   mongodb
```

Container `mongodb` rodando e acessível na porta 27017.

---

## Saída do `node index.js`

```
✓ Banco de dados conectado
Usuário criado: new ObjectId('6a050c3fe855879812f15f14')
Álbum criado: new ObjectId('6a050c3fe855879812f15f15')
Fotos criadas
Fotos no álbum: 2
Fotos com tag SP: 2
Álbuns do usuário: 1
Erro capturado: nome, url e idAlbum são obrigatórios
✓ Conexão encerrada
```

A saída corresponde exatamente ao esperado no enunciado do projeto.

---

## Conteúdo do `errors.log`

```json
{"quando":"2026-05-13T23:41:51.803Z","onde":"Foto.criar","mensagem":"nome, url e idAlbum são obrigatórios"}
```

O arquivo foi gerado automaticamente ao chamar `Foto.criar('', '', null)` no bloco de teste. O `logger.js` capturou o erro de validação e gravou a entrada JSON com timestamp, localização (`Foto.criar`) e mensagem.

---

## O que cada parte do código faz

### `db.js`
Gerencia a conexão com o MongoDB. Mantém uma única instância do cliente (`let cliente = null`) para evitar abrir múltiplas conexões. Expõe `conectar()` e `fechar()`.

### `logger.js`
Grava erros em `errors.log` usando `fs.appendFileSync`. Cada entrada é um objeto JSON com `quando`, `onde` e `mensagem`. O arquivo cresce a cada execução sem apagar registros anteriores.

### `models/Usuario.js`
Valida que `nome` e `email` estão presentes antes de inserir. Tem funções `criar`, `buscar` (por email) e `deletar` (por id).

### `models/Album.js`
Valida que `nome` e `idUsuario` estão presentes. Usa `new ObjectId(idUsuario)` para armazenar a referência corretamente. Tem `criar`, `buscar` (todos os álbuns de um usuário) e `deletar`.

### `models/Foto.js`
Valida que `nome`, `url` e `idAlbum` estão presentes. Aceita um array de `tags`. Tem `criar`, `buscarPorAlbum`, `buscarPorTag` e `deletar`. A busca por tag usa o filtro `{ tags: tag }` que o MongoDB resolve diretamente em arrays.

### `index.js`
Orquestra a execução: cria um usuário → cria um álbum → cria duas fotos → faz buscas → testa a validação com dados inválidos → fecha a conexão.

---

## Checklist de validação

- [x] `docker ps` mostra o container `mongodb` rodando
- [x] `node index.js` executa sem travar
- [x] Saída do terminal bate com o esperado
- [x] `errors.log` foi criado com o erro de validação registrado
- [x] Estrutura de arquivos completa conforme o enunciado
