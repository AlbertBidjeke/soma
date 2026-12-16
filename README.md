# Soma 3.2

Aplicativo de treino matemático em português com cálculo mental, soroban, memória, lógica e matemática. Cada treino diário distribui dez exercícios entre as cinco habilidades. O treino livre oferece cinco exercícios da mesma categoria.

## Android

Veja [instalação, atualizações assinadas e compilação](android/README.md). A sugestão pessoal considera até dez respostas recentes por habilidade fora das revisões.

## Tempo de prática

Toque em **Tempo de hoje** para ajustar a meta inicial de 15 minutos, ver os últimos sete dias e descobrir a habilidade menos praticada. O cronômetro registra questões, memorização, revisão e soroban livre. Menus, feedback e pausas ficam de fora. O tempo de questões interrompidas também entra no total diário. O app salva a cada cinco segundos e ao pausar ou sair da questão.

A medição pausa quando o WebView informa que a página ficou oculta. Toque em **Retomar** para continuar. Se deixar o celular com o exercício aberto em primeiro plano, use **Pausar**. A série de dias continua dependendo das respostas enviadas. No Android, a versão nativa continua 3.1.0 e recebe o conteúdo 3.2 pelo canal assinado.

## Escolha seu treino

- **Adaptativo** é o padrão. Cada habilidade começa no nível salvo na versão 2 ou no básico. A cada cinco respostas na habilidade, o app sobe um nível com quatro ou cinco acertos, mantém com três e desce com até dois. Há três níveis. Revisões e sessões de nível fixo não alteram essa contagem.
- **Montar meu treino** combina as habilidades escolhidas em rodízio, com 5, 10, 15 ou 20 questões. Escolha uma operação de cálculo ou uma modalidade de ábaco. O app guarda a última configuração e sugere inicialmente habilidades novas ou de menor precisão.
- **Soroban livre** permite explorar quatro ou seis colunas, ocultar o valor, desfazer movimentos e acompanhar o exemplo de 27 + 8. Mudar a quantidade de colunas zera o ábaco. Nos treinos pontuados, o nível avançado usa seis colunas.
- O painel **Plano de hoje** mostra a meta do treino diário e dá prioridade à revisão de erros. A prática livre não conta para essa meta.

## Executar localmente

Na raiz do projeto, com Python 3 instalado, execute

```sh
python -m http.server 3000 --bind 127.0.0.1
```

Abra http://127.0.0.1:3000 no navegador. Para instalar em um celular, hospede os arquivos estáticos em HTTPS e use o menu de instalação do navegador. Depois do primeiro carregamento completo, o aplicativo funciona offline.

## Dados

O histórico fica no localStorage do navegador, na chave somaV1. A troca de endereço, perfil ou dispositivo não transfere o histórico. Limpar os dados do site apaga o progresso. O gráfico semanal começa na versão 2. A média de velocidade usa o tempo ativo dos últimos 20 acertos por nível desde a versão 3.2. Os dados antigos de velocidade não entram nessa média. As revisões ficam fora da média de velocidade.

## Desenvolvimento

- index.html e style.css definem a estrutura e a apresentação.
- questions.js gera exercícios e explicações por nível.
- app.js controla navegação, correção, pontuação e progresso.
- training.js monta as sessões e ajusta a dificuldade.
- soroban.js implementa o instrumento, os desafios e a demonstração.
- sw.js armazena os arquivos para uso offline. Atualize a versão do cache ao publicar alterações.

## Testes

Em um ambiente virtual Python, na raiz do projeto, execute

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/browser.py
python tests/v3.py
python tests/time_tracking.py
```

O teste usa uma sessão temporária e verifica o treino em tela de 360 px, revisão de erro, contagem de acertos, persistência e recarga sem rede.

O segundo teste simula dados da versão 2, valida o ajuste de nível e o treino personalizado, verifica os controles do soroban e confere 300 exercícios de ábaco.

Para atualizar uma instalação da versão 2, use o mesmo endereço, abra o app com internet, feche todas as abas do Soma e abra novamente. O novo cache é ativado quando a versão anterior deixa de estar em uso.
