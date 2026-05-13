const { fechar } = require('./db')
const Usuario = require('./models/Usuario')
const Album   = require('./models/Album')
const Foto    = require('./models/Foto')

async function main() {
  // --- Usuário ---
  const novoUsuario = await Usuario.criar('Ana', 'ana@email.com')
  const idUsuario   = novoUsuario.insertedId
  console.log('Usuário criado:', idUsuario)

  // --- Álbum ---
  const novoAlbum = await Album.criar('Viagem SP', idUsuario)
  const idAlbum   = novoAlbum.insertedId
  console.log('Álbum criado:', idAlbum)

  // --- Fotos ---
  await Foto.criar('parque.jpg',   '/fotos/parque.jpg',   idAlbum, ['parque', 'SP'])
  await Foto.criar('paulista.jpg', '/fotos/paulista.jpg', idAlbum, ['avenida', 'SP'])
  console.log('Fotos criadas')

  // --- Buscas ---
  const fotosDoAlbum = await Foto.buscarPorAlbum(idAlbum)
  console.log('Fotos no álbum:', fotosDoAlbum.length)

  const fotosComTag = await Foto.buscarPorTag('SP')
  console.log('Fotos com tag SP:', fotosComTag.length)

  const albunsDoUsuario = await Album.buscar(idUsuario)
  console.log('Álbuns do usuário:', albunsDoUsuario.length)

  // --- Teste de validação (deve gravar no errors.log) ---
  try {
    await Foto.criar('', '', null)
  } catch (erro) {
    console.log('Erro capturado:', erro.message)
  }

  await fechar()
}

main()
