# Soma para Android

O APK usa o Android System WebView atualizado e funciona a partir do Android 8. A primeira instalação inclui o conteúdo completo. O progresso fica no armazenamento local do WebView, separado dos navegadores. Limpar os dados ou desinstalar apaga esse histórico.

## Uso pessoal

O botão de duas setas no topo abre **Atualizações do Soma**. A opção automática começa ligada. Com o app em primeiro plano, use **Verificar agora** para dispensar a espera entre verificações. A conexão depende do GitHub, que pode servir uma versão anterior por alguns minutos.

Ao iniciar ou voltar ao app depois de pelo menos 15 minutos, o Android consulta o arquivo público `android/channel.soma` da branch `main`. Nenhuma resposta de treino é enviada. Não há serviço de atualização em segundo plano. O conteúdo só é trocado na página inicial ou na próxima inicialização, para preservar treinos em andamento.

A versão embutida funciona sem conexão. A versão recebida precisa de assinatura RSA válida e revisão maior para substituir a cópia local. **Restaurar original** volta ao conteúdo embutido e ignora aquela revisão nas buscas automáticas. Uma verificação manual permite reaplicá-la. O app não baixa APKs nem código Java. Para alterar a camada Android, gere um novo APK com o mesmo certificado e aumente o versionCode. O Android solicita confirmação de instalação.

## Distribuir uma revisão dos treinos

O arquivo do canal contém o cabeçalho SOMA-1, uma quebra de linha, a revisão em quatro bytes big-endian, o HTML compactado com gzip e uma assinatura RSA de 384 bytes sobre os dados anteriores. A chave pública fica em `updates.der`. Proteja as duas chaves privadas fora do repositório. Qualquer pessoa com a chave de conteúdo pode publicar código web aceito pelo app se também obtiver acesso de escrita ao canal.

A partir da raiz, com Python 3, cryptography e acesso às chaves originais, execute os testes do projeto e os comandos abaixo. Use SOMA_KEYS para apontar para a pasta privada.

```sh
python3 android/tools/channel.py --keys "$SOMA_KEYS"
python3 android/tools/channel.py --check
python3 tests/android.py
git add android/channel.soma
```

Envie o canal junto com os arquivos alterados. Para automatizar a assinatura na cópia de trabalho do mantenedor, instale `android/tools/pre-commit` como hook local de pré-commit em uma cópia confiável sem outro hook. Ele usa SOMA_KEYS ou a pasta irmã soma-keys. O hook não se propaga em clones. Edições diretas pelo GitHub sem o novo canal assinado não atualizam o celular.

## Compilar

Use JDK 17 ou 21, Android SDK Platform 35, Build Tools 35.0.0, Bash e zip. Configure ANDROID_HOME e SOMA_KEYS. O script também aceita ANDROID_JAR, BUILD_TOOLS e ECJ como caminhos alternativos.

```sh
bash android/build.sh
adb install -r android/build/Soma.apk
```

Para uma distribuição independente, em um clone próprio, gere novas chaves uma única vez com `python3 android/tools/keys.py /caminho/privado/novo`, configure SOMA_KEYS, substitua a chave pública, mova o canal anterior para fora do projeto, aponte CHANNEL para seu repositório e assine um novo canal. Uma chave diferente não atualiza instalações já existentes. Mantenha uma cópia privada protegida das chaves.

## Testar a assinatura sem dispositivo

```sh
mkdir -p android/build/test
javac --release 8 -d android/build/test android/src/Content.java tests/VerifyChannel.java
java -cp android/build/test io.github.albertbidjeke.soma.VerifyChannel android/channel.soma
```

## Android 4.0 beta

Instale o APK com versionCode 2 sobre o anterior. A assinatura precisa coincidir. Use **Explorar treinos → Backup** para salvar ou restaurar o JSON pelo seletor de arquivos do Android, sem pedir acesso amplo ao armazenamento. O arquivo contém o histórico em texto simples. Na versão antiga use a opção de texto.

Em **Explorar treinos → Lembretes**, escolha os dias, o horário local, o objetivo e toque em Ativar. Autorize as notificações quando solicitado. A notificação é local e usa alarme inexato. A economia de bateria pode atrasar o alerta. Reinícios e mudanças de fuso reagendam o alarme. Após forçar a parada do app, reative o lembrete. O navegador e o APK anterior exibem apenas avisos em primeiro plano.

## Android 4.1 beta

A versão 3 do pacote acrescenta a permissão de vibração. Os dois sinais são opcionais, desligados por padrão e configuráveis no item 19. A reprodução sonora usa Web Audio e a vibração usa o serviço local do Android. A versão anterior recebe os novos treinos pelo canal assinado. Para habilitar a vibração instale o APK 4.1 sobre o atual, sem apagar os dados.
