# Soma

Aplicativo de treino matemático em português com cálculo mental, soroban, memória, lógica e matemática. Cada treino diário distribui dez exercícios entre as cinco habilidades. O treino livre oferece cinco exercícios da mesma categoria.

## Executar localmente

Na raiz do projeto, com Python 3 instalado, execute

```sh
python -m http.server 3000 --bind 127.0.0.1
```

Abra http://127.0.0.1:3000 no navegador. Para instalar em um celular, hospede os arquivos estáticos em HTTPS e use o menu de instalação do navegador. Depois do primeiro carregamento completo, o aplicativo funciona offline.

## Dados

O histórico fica no localStorage do navegador, na chave somaV1. A troca de endereço, perfil ou dispositivo não transfere o histórico. Limpar os dados do site apaga o progresso. O gráfico semanal começa na versão 2. O tempo considera o intervalo entre mostrar a conta e enviar a resposta, incluindo pausas. As revisões ficam fora da média de velocidade.

## Desenvolvimento

- index.html e style.css definem a estrutura e a apresentação.
- questions.js gera exercícios e explicações por nível.
- app.js controla navegação, treino, soroban e progresso.
- sw.js armazena os arquivos para uso offline. Atualize a versão do cache ao publicar alterações.

## Testes

Em um ambiente virtual Python, na raiz do projeto, execute

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/browser.py
```

O teste usa uma sessão temporária e verifica o treino em tela de 360 px, revisão de erro, contagem de acertos, persistência e recarga sem rede.

## Próximas etapas propostas

1. Criar aulas guiadas e exemplos visuais para o soroban.
2. Adaptar a dificuldade por habilidade com base em acertos recentes.
3. Permitir exportar e restaurar o progresso entre dispositivos.
